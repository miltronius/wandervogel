# wandervogel

Schweizer Wandervogel — Schweizer Hike Planner (React 19 + Vite + TypeScript + Tailwind v4).

## Setup

```sh
npm install
npm run dev
```

## Route planner (OpenRouteService)

The "Planen" tab snaps user-drawn waypoints to real hiking trails via
[OpenRouteService](https://openrouteservice.org/)'s `foot-hiking` profile.
This requires a free API key:

1. Sign up at [openrouteservice.org/dev/#/signup](https://openrouteservice.org/dev/#/signup) and create a token.
2. Copy `.env.example` to `.env.local` and paste the key:

   ```sh
   ORS_API_KEY=your-key-here
   ```

3. Restart `npm run dev`.

The key is deliberately **not** prefixed with `VITE_`, so Vite never inlines
it into the browser bundle. The browser only ever talks to this app's own
`/api/route` endpoint:

- In production (Vercel), `api/route.ts` is a serverless function that reads
  `ORS_API_KEY` from Vercel's environment variables (Project → Settings →
  Environment Variables — same key, same name) and forwards the request to
  ORS server-side.
- In local dev, a Vite middleware (`vite.config.ts`) does the same thing so
  `npm run dev` works without the Vercel CLI.

Both share the same logic (`api/_lib/orsProxy.ts`), so there's one place to
change if the routing engine or profile ever changes.

#### Abuse protection

The proxy only forwards validated input: 2–50 waypoints in or near
Switzerland and one of two profiles. In production, `api/_lib/guard.ts` also
rejects cross-origin requests and allows 30 requests per minute and IP.

That counter is kept per serverless instance and the `Origin` header can be
forged outside a browser, so for a hard limit add a rate-limit rule for
`/api/route` in Vercel (Project → Firewall).

### Routes of the curated hikes

`src/data/hikes.ts` holds the texts and the published duration, distance and
ascent of each hike, with a link to the source. Route lines and elevation
profiles are generated from the waypoints in `scripts/hike-waypoints.json`:

```sh
node scripts/build-hike-routes.mjs            # build and write all hikes
node scripts/build-hike-routes.mjs gantrisch  # only check one hike
```

Trails come from OpenStreetMap, elevations from swisstopo; no API key is
needed. The script compares each route with the published distance and highest
point and writes nothing if one of them is clearly off.

`scripts/enrich-hikes.mjs` and `scripts/merge-enrichment.mjs` are the previous
OpenRouteService workflow and no longer match the data files.
