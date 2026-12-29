/**
 * Shared OpenRouteService proxy logic, used by both the Vercel serverless
 * function (api/route.ts, production) and the Vite dev-server middleware
 * (vite.config.ts, local `npm run dev`) so the ORS key never reaches the
 * browser in either environment.
 */
const ORS_BASE_URL = "https://api.heigit.org/openrouteservice/v2/directions";
const ORS_TIMEOUT_MS = 10_000;

// Allowlist: prevents the client-supplied `profile` field from being used to
// hit arbitrary ORS endpoints through this proxy.
const ALLOWED_PROFILES = new Set(["foot-hiking", "foot-walking"]);
const DEFAULT_PROFILE = "foot-hiking";

// ORS itself accepts at most 50 waypoints per directions request.
const MAX_WAYPOINTS = 50;

// Switzerland plus a margin, slightly wider than the map's maxBounds
// (src/components/MapView.tsx), so the proxy is useless for routing elsewhere.
const BOUNDS = { minLng: 5.3, maxLng: 11.2, minLat: 45.3, maxLat: 48.2 };

export interface ProxyResult {
  status: number;
  body: unknown;
}

type Coordinate = [lng: number, lat: number];

export function errorResult(status: number, message: string): ProxyResult {
  return { status, body: { error: { message } } };
}

function isCoordinate(value: unknown): value is Coordinate {
  if (!Array.isArray(value) || value.length !== 2) return false;
  return value.every((n) => typeof n === "number" && Number.isFinite(n));
}

function isInBounds([lng, lat]: Coordinate): boolean {
  return lng >= BOUNDS.minLng && lng <= BOUNDS.maxLng && lat >= BOUNDS.minLat && lat <= BOUNDS.maxLat;
}

export async function proxyOrsRequest(apiKey: string | undefined, requestBody: unknown): Promise<ProxyResult> {
  if (!apiKey) {
    return errorResult(500, "ORS_API_KEY ist auf dem Server nicht konfiguriert.");
  }

  const { profile, coordinates } = (requestBody ?? {}) as Record<string, unknown>;
  if (!Array.isArray(coordinates) || !coordinates.every(isCoordinate)) {
    return errorResult(400, "Ungültige Wegpunkte.");
  }
  if (coordinates.length < 2 || coordinates.length > MAX_WAYPOINTS) {
    return errorResult(400, `Eine Route braucht 2 bis ${MAX_WAYPOINTS} Wegpunkte.`);
  }
  if (!coordinates.every(isInBounds)) {
    return errorResult(400, "Routen sind nur in der Schweiz und im grenznahen Gebiet möglich.");
  }
  const resolvedProfile = typeof profile === "string" && ALLOWED_PROFILES.has(profile) ? profile : DEFAULT_PROFILE;

  // Failures are logged by status/name only: a fetch error message can contain
  // the Authorization header value.
  let res: Response | undefined;
  let body: unknown;
  try {
    res = await fetch(`${ORS_BASE_URL}/${resolvedProfile}/geojson`, {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
      },
      // Built from validated fields only: other client-supplied ORS options
      // are never forwarded.
      body: JSON.stringify({ coordinates, elevation: true }),
      signal: AbortSignal.timeout(ORS_TIMEOUT_MS),
    });
    body = await res.json();
  } catch (err) {
    console.error(
      res
        ? `ORS sent an unreadable response (HTTP ${res.status})`
        : `ORS request failed (${err instanceof Error ? err.name : "unknown"})`,
    );
    if (err instanceof Error && err.name === "TimeoutError") {
      return errorResult(504, "OpenRouteService antwortet nicht. Bitte später erneut versuchen.");
    }
    return errorResult(502, "Ungültige oder keine Antwort von OpenRouteService.");
  }

  // Key/quota problems are ours, not the visitor's: don't leak ORS's wording.
  if (res.status === 401 || res.status === 403) {
    console.error(`ORS rejected the API key or its quota (HTTP ${res.status})`);
    return errorResult(502, "OpenRouteService hat die Anfrage abgelehnt.");
  }
  return { status: res.status, body };
}
