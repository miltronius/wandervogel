/**
 * Abuse protection for the public /api/route endpoint (production only).
 *
 * Both checks are a first line of defence: a non-browser client can forge the
 * Origin header, and the counter lives in the memory of a single serverless
 * instance. A hard global limit needs a Vercel Firewall rule (see README).
 */
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;

let windowStart = 0;
const requestCounts = new Map<string, number>();

/** Browsers always send Origin on POST, so a missing header is rejected too. */
export function isSameOrigin(origin: string | undefined, host: string | undefined): boolean {
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Counts the request; returns seconds to wait if the client is over the limit, else 0. */
export function rateLimitRetryAfter(clientIp: string, now = Date.now()): number {
  if (now - windowStart >= WINDOW_MS) {
    windowStart = now;
    requestCounts.clear();
  }
  const count = (requestCounts.get(clientIp) ?? 0) + 1;
  requestCounts.set(clientIp, count);
  return count > MAX_REQUESTS_PER_WINDOW ? Math.ceil((windowStart + WINDOW_MS - now) / 1000) : 0;
}
