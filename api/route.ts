import type { IncomingMessage, ServerResponse } from "node:http";
import { isSameOrigin, rateLimitRetryAfter } from "./_lib/guard.js";
import { errorResult, proxyOrsRequest, type ProxyResult } from "./_lib/orsProxy.js";

// The parts of Vercel's Node.js request/response helpers used here, typed
// locally so the @vercel/node package (and its dependency tree) isn't needed.
type VercelRequest = IncomingMessage & { readonly body: unknown };
type VercelResponse = ServerResponse & {
  status(code: number): VercelResponse;
  json(body: unknown): VercelResponse;
};

function send(res: VercelResponse, result: ProxyResult) {
  res.status(result.status).json(result.body);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, errorResult(405, "Method not allowed"));
  }

  if (!isSameOrigin(req.headers.origin, req.headers.host)) {
    return send(res, errorResult(403, "Anfrage nicht erlaubt."));
  }

  // Set by Vercel's edge; a client-supplied value is overwritten.
  const clientIp = String(req.headers["x-real-ip"] ?? "unknown");
  const retryAfter = rateLimitRetryAfter(clientIp);
  if (retryAfter > 0) {
    res.setHeader("Retry-After", String(retryAfter));
    return send(res, errorResult(429, "Zu viele Anfragen. Bitte kurz warten."));
  }

  let body: unknown;
  try {
    body = req.body; // lazy getter: throws on malformed JSON
  } catch {
    return send(res, errorResult(400, "Ungültige Anfrage."));
  }

  send(res, await proxyOrsRequest(process.env.ORS_API_KEY, body));
}
