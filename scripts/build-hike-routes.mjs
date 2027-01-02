#!/usr/bin/env node
/**
 * Builds the route line (src/data/hikeRoutes.generated.ts) and elevation
 * profile (src/data/hikeElevation.generated.ts) of every curated hike, from
 * the waypoints in hike-waypoints.json.
 *
 * Trails come from OpenStreetMap (Overpass API), elevations from swisstopo's
 * terrain model. Both are public, no API key needed. The report compares each
 * route with the published distance, ascent and highest point, so a misplaced
 * waypoint is noticed before the result is committed.
 *
 * Usage: node scripts/build-hike-routes.mjs [hikeId ...]   (ids: report only)
 * Trail data is cached in the temp directory; delete it to fetch fresh data.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const here = dirname(fileURLToPath(import.meta.url));
const DATA = join(here, "../src/data");
const CACHE = join(tmpdir(), "wandervogel-osm");
// Public servers are often busy, so failed requests move on to the next one.
const OVERPASS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
const WALKABLE =
  /^(path|footway|track|steps|pedestrian|living_street|residential|unclassified|service|tertiary|secondary|cycleway|bridleway)$/;
const PROFILE = "https://api3.geo.admin.ch/rest/services/profile.json";

const MAX_SNAP_M = 200;
const PROFILE_STEP_M = 50;
// Ignores terrain-model noise when summing up ascent and descent.
const CLIMB_THRESHOLD_M = 5;

const all = JSON.parse(readFileSync(join(here, "hike-waypoints.json"), "utf-8"));
const only = process.argv.slice(2);
const ids = Object.keys(all).filter((id) => !only.length || only.includes(id));

const rad = (d) => (d * Math.PI) / 180;
function distM(a, b) {
  const x = rad(b[1] - a[1]) * Math.cos(rad((a[0] + b[0]) / 2));
  return 6371000 * Math.hypot(x, rad(b[0] - a[0]));
}

/** WGS84 -> LV95, swisstopo's approximation (~1 m). */
function toLv95([lat, lng]) {
  const p = (lat * 3600 - 169028.66) / 10000;
  const l = (lng * 3600 - 26782.5) / 10000;
  return [
    2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l ** 3,
    1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p ** 3,
  ];
}

async function post(urls, params, what) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(urls[(attempt - 1) % urls.length], {
      method: "POST",
      // swisstopo answers 415 if the content type carries fetch's default charset
      headers: { "User-Agent": "hike-route-builder/1.0", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(params).toString(),
      signal: AbortSignal.timeout(30_000),
    }).catch((err) => ({ ok: false, status: err.name }));
    if (res.ok) return res.json();
    if (attempt === 6) throw new Error(`${what}: ${res.status}`);
    await new Promise((r) => setTimeout(r, attempt * 1500));
  }
}

async function loadWays(id, via) {
  mkdirSync(CACHE, { recursive: true });
  const lats = via.map((w) => w[1]);
  const lngs = via.map((w) => w[2]);
  const bbox = [
    Math.min(...lats) - 0.012,
    Math.min(...lngs) - 0.018,
    Math.max(...lats) + 0.012,
    Math.max(...lngs) + 0.018,
  ].map((n) => n.toFixed(3));
  const file = join(CACHE, `${id}_${bbox.join("_")}.json`);
  if (!existsSync(file)) {
    const query = `[out:json][timeout:25];way["highway"](${bbox});out body geom;`;
    const json = await post(OVERPASS, { data: query }, `Overpass ${id}`);
    writeFileSync(file, JSON.stringify(json.elements.filter((w) => WALKABLE.test(w.tags.highway))));
  }
  return JSON.parse(readFileSync(file, "utf-8"));
}

// OSM sac_scale values in order: index 0 = T1 ... 5 = T6
const SAC = [
  "hiking",
  "mountain_hiking",
  "demanding_mountain_hiking",
  "alpine_hiking",
  "demanding_alpine_hiking",
  "difficult_alpine_hiking",
];

/** Prefers signed hiking trails over roads; null = not walkable for our purposes. */
function costFactor(t) {
  if (t.foot === "no") return null;
  if (["no", "private"].includes(t.access) && !["yes", "designated", "permissive"].includes(t.foot)) return null;
  if (t["via_ferrata_scale"] || /^(demanding|difficult)_alpine/.test(t.sac_scale ?? "")) return null;
  // T4 only where there is no other way through
  if (t.sac_scale === "alpine_hiking") return 6;
  if (["path", "footway", "steps"].includes(t.highway)) return t.sac_scale || t.trail_visibility ? 1 : 1.15;
  if (t.highway === "track") return 1.2;
  return t.highway === "secondary" ? 3 : 1.5;
}

function buildGraph(ways) {
  const nodes = new Map(); // id -> { at: [lat, lng], edges: [[id, cost, grade]] }
  for (const way of ways) {
    const factor = costFactor(way.tags ?? {});
    if (factor === null) continue;
    const grade = SAC.indexOf(way.tags.sac_scale) + 1;
    way.nodes.forEach((n, i) => {
      if (!nodes.has(n)) nodes.set(n, { at: [way.geometry[i].lat, way.geometry[i].lon], edges: [] });
      if (i === 0) return;
      const prev = way.nodes[i - 1];
      const cost = distM(nodes.get(prev).at, nodes.get(n).at) * factor;
      nodes.get(prev).edges.push([n, cost, grade]);
      nodes.get(n).edges.push([prev, cost, grade]);
    });
  }
  return nodes;
}

/** Drops disconnected fragments, so waypoints never snap to an unreachable path. */
function largestComponent(nodes) {
  const seen = new Set();
  let best = [];
  for (const start of nodes.keys()) {
    if (seen.has(start)) continue;
    const part = [start];
    seen.add(start);
    for (let i = 0; i < part.length; i++) {
      for (const [n] of nodes.get(part[i]).edges) {
        if (seen.has(n)) continue;
        seen.add(n);
        part.push(n);
      }
    }
    if (part.length > best.length) best = part;
  }
  return best;
}

function shortestPath(nodes, from, to) {
  const cost = new Map([[from, 0]]);
  const prev = new Map();
  const heap = [[0, from]];
  while (heap.length) {
    const [c, n] = heap[0];
    const last = heap.pop();
    if (heap.length) {
      let i = 0;
      heap[0] = last;
      for (;;) {
        let s = i;
        for (const k of [2 * i + 1, 2 * i + 2]) if (k < heap.length && heap[k][0] < heap[s][0]) s = k;
        if (s === i) break;
        [heap[i], heap[s]] = [heap[s], heap[i]];
        i = s;
      }
    }
    if (n === to) break;
    if (c > cost.get(n)) continue;
    for (const [m, w] of nodes.get(n).edges) {
      const next = c + w;
      if (next >= (cost.get(m) ?? Infinity)) continue;
      cost.set(m, next);
      prev.set(m, n);
      let i = heap.push([next, m]) - 1;
      while (i > 0 && heap[(i - 1) >> 1][0] > heap[i][0]) {
        const p = (i - 1) >> 1;
        [heap[i], heap[p]] = [heap[p], heap[i]];
        i = p;
      }
    }
  }
  const path = [to];
  while (path[0] !== from) path.unshift(prev.get(path[0]));
  return path;
}

/** Douglas-Peucker: drops points that are less than `tolerance` metres off the line. */
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points[points.length - 1]].map(toLv95);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let max = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const p = toLv95(points[i]);
    const d = len
      ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / len
      : Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (d > max) [max, index] = [d, i];
  }
  if (max <= tolerance) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

/** Evenly spaced points along the route, including both ends. */
function resample(route, stepM) {
  const cum = [0];
  for (let i = 1; i < route.length; i++) cum.push(cum[i - 1] + distM(route[i - 1], route[i]));
  const total = cum[cum.length - 1];
  const count = Math.max(2, Math.round(total / stepM) + 1);
  const out = [];
  for (let k = 0, i = 1; k < count; k++) {
    const d = (total * k) / (count - 1);
    while (i < route.length - 1 && cum[i] < d) i++;
    const t = cum[i] === cum[i - 1] ? 0 : (d - cum[i - 1]) / (cum[i] - cum[i - 1]);
    const at = [0, 1].map((c) => route[i - 1][c] + t * (route[i][c] - route[i - 1][c]));
    out.push({ distanceM: d, lat: at[0], lng: at[1] });
  }
  return out;
}

async function elevations(points, what) {
  const coordinates = points.map((p) => toLv95([p.lat, p.lng]).map((n) => Math.round(n * 10) / 10));
  const geom = JSON.stringify({ type: "LineString", coordinates });
  const profile = await post(
    [PROFILE],
    { geom, sr: "2056", nb_points: String(points.length), distinct_points: "true" },
    `Profile ${what}`,
  );
  // distinct_points keeps our points but may add others: match by position
  return coordinates.map(([e, n]) => {
    let best = profile[0];
    let bestD = Infinity;
    for (const q of profile) {
      const d = (q.easting - e) ** 2 + (q.northing - n) ** 2;
      if (d < bestD) [best, bestD] = [q, d];
    }
    return best.alts.COMB;
  });
}

function climb(ele) {
  let [up, down, ref] = [0, 0, ele[0]];
  for (const h of ele) {
    if (Math.abs(h - ref) < CLIMB_THRESHOLD_M) continue;
    if (h > ref) up += h - ref;
    else down += ref - h;
    ref = h;
  }
  return [Math.round(up), Math.round(down)];
}

const built = {};
let failed = false;
for (const id of ids) {
  const { via, published } = all[id];
  const nodes = buildGraph(await loadWays(id, via));
  const reachable = largestComponent(nodes);
  const snapped = via.map(([name, lat, lng]) => {
    let [best, bestD] = [null, Infinity];
    for (const n of reachable) {
      const d = distM([lat, lng], nodes.get(n).at);
      if (d < bestD) [best, bestD] = [n, d];
    }
    return { name, node: best, off: Math.round(bestD) };
  });

  const path = [];
  const legs = [];
  const gradeKm = {};
  for (let i = 1; i < snapped.length; i++) {
    const legNodes = shortestPath(nodes, snapped[i - 1].node, snapped[i].node);
    const leg = legNodes.map((n) => nodes.get(n).at);
    for (let k = 1; k < leg.length; k++) {
      const grade = nodes.get(legNodes[k - 1]).edges.find(([n]) => n === legNodes[k])[2];
      if (grade > 1) gradeKm[grade] = (gradeKm[grade] ?? 0) + distM(leg[k - 1], leg[k]) / 1000;
    }
    legs.push(leg.slice(1).reduce((sum, p, k) => sum + distM(leg[k], p), 0));
    path.push(...(i === 1 ? leg : leg.slice(1)));
  }

  const points = resample(path, PROFILE_STEP_M);
  const ele = await elevations(points, id);
  const [up, down] = climb(ele);
  const km = points[points.length - 1].distanceM / 1000;
  const max = Math.round(Math.max(...ele));
  built[id] = {
    route: simplify(path, 3),
    elevation: points.map((p, i) => ({ ...p, elevationM: ele[i] })),
  };

  const offKm = Math.abs(km - published.distKm) / published.distKm;
  const offMax = Math.abs(max - published.maxM);
  const far = snapped.filter((s) => s.off > MAX_SNAP_M);
  const ok = offKm <= 0.15 && offMax <= 60 && far.length === 0;
  failed ||= !ok;
  console.log(
    `${ok ? "ok   " : "CHECK"} ${id}: ${km.toFixed(1)} km (published ${published.distKm}), ` +
      `up ${up} m (${published.ascentM ?? "-"}), down ${down} m, max ${max} m (${published.maxM}), ` +
      `start ${Math.round(ele[0])} m, end ${Math.round(ele[ele.length - 1])} m, ` +
      (Object.entries(gradeKm).map(([g, d]) => `T${g} ${d.toFixed(1)} km`).join(" ") || "no graded trail"),
  );
  console.log(
    "      " +
      snapped
        .map((s, i) => s.name + (s.off > 30 ? ` [${s.off} m off]` : "") + (legs[i] ? ` -${(legs[i] / 1000).toFixed(1)}->` : ""))
        .join(" "),
  );
}

if (only.length) {
  console.log("\nReport only, nothing written (run without arguments to write all hikes).");
} else if (failed) {
  console.error("\nNothing written: fix the waypoints marked CHECK first.");
  process.exit(1);
} else {
  const note = (what) =>
    `/** Generated by scripts/build-hike-routes.mjs: ${what}. Do not hand-edit. */`;
  const routes = ids.map(
    (id) => `  ${id}: [${built[id].route.map((p) => `[${p[0].toFixed(5)}, ${p[1].toFixed(5)}]`).join(", ")}],`,
  );
  const profiles = ids.map((id) => {
    const points = built[id].elevation.map(
      (p) =>
        `    { distanceM: ${p.distanceM.toFixed(0)}, elevationM: ${p.elevationM.toFixed(0)}, ` +
        `lat: ${p.lat.toFixed(5)}, lng: ${p.lng.toFixed(5)} },`,
    );
    return `  ${id}: [\n${points.join("\n")}\n  ],`;
  });
  writeFileSync(
    join(DATA, "hikeRoutes.generated.ts"),
    `${note("trails © OpenStreetMap contributors (ODbL)")}
export const HIKE_ROUTES: Record<string, [number, number][]> = {
${routes.join("\n")}
};
`,
  );
  writeFileSync(
    join(DATA, "hikeElevation.generated.ts"),
    `import type { ElevationPoint } from "../types";

${note("elevations © swisstopo")}
export const HIKE_ELEVATION: Record<string, ElevationPoint[]> = {
${profiles.join("\n")}
};
`,
  );
  console.log("\nWrote src/data/hikeRoutes.generated.ts and src/data/hikeElevation.generated.ts");
}
