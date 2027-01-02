import type { ElevationPoint } from "../types";

// Minutes per horizontal km as a polynomial of the slope in tenths (1 = 10 %).
// Official formula behind the times on Swiss hiking signs, as used by
// swisstopo's map viewer.
const PACE = [
  14.271, 3.6991, 2.5922, -1.4384, 0.32105, 0.81542, -0.090261, -0.20757, 0.010192, 0.028588, -0.00057466, -0.0021842,
  1.5176e-5, 8.6894e-5, -1.3584e-7, -1.4026e-6,
];

// ORS elevations are noisy from point to point, which would count as steep
// climbs. Over 100 m sections, times match swisstopo's elevations within ~5 %.
const SECTION_M = 100;

function minutesPerKm(slope: number): number {
  const s = slope * 10;
  // The polynomial only holds up to 40 % slope.
  if (s >= 4) return 17 * s;
  if (s <= -4) return -9 * s;
  return PACE.reduceRight((sum, c) => sum * s + c, 0);
}

/** Walking time without breaks, the way Swiss hiking signs give it. */
export function estimateHikingMinutes(profile: ElevationPoint[]): number {
  if (profile.length < 2) return 0;
  const totalM = profile[profile.length - 1].distanceM;
  if (totalM <= 0) return 0;

  const sections = Math.max(1, Math.round(totalM / SECTION_M));
  const lengthM = totalM / sections;
  let minutes = 0;
  let previousM = profile[0].elevationM;
  let i = 1;
  for (let k = 1; k <= sections; k++) {
    const distanceM = k * lengthM;
    while (i < profile.length - 1 && profile[i].distanceM < distanceM) i++;
    const a = profile[i - 1];
    const b = profile[i];
    const t = b.distanceM > a.distanceM ? (distanceM - a.distanceM) / (b.distanceM - a.distanceM) : 1;
    const elevationM = a.elevationM + t * (b.elevationM - a.elevationM);
    minutes += (lengthM / 1000) * minutesPerKm((elevationM - previousM) / lengthM);
    previousM = elevationM;
  }
  return Math.round(minutes);
}
