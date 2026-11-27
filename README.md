# TIDAL Cloudflare Worker Gateway

A single-account Cloudflare Worker gateway. It forwards upstream API paths, methods, query strings, request bodies, status codes, and response bodies without response-schema normalization. It is deliberately split into small root-level modules so failures can be localized by file.

## Important scope and verification

This is a substantial gateway foundation and a pass-through route map, **not a claim that every undocumented TIDAL endpoint has been discovered**. The versioned host map is explicit in `route-map.json`; individual route paths are intentionally not fabricated. Use authorized TIDAL API access and the permitted reference implementation(s) to verify additional upstream host families before adding them to `upstream-map.js`.

The reference project discussed during planning is `https://github.com/binimum/hifi-api`. OAuth client IDs/secrets are not embedded in this archive. Supply the authorized credential pairs through Worker secrets. This avoids distributing credentials in source control or a ZIP and allows the operator to rotate them.

Playback-related API requests are passed through like other authorized API requests. This project does not decrypt media, extract license keys, defeat DRM, or bypass upstream authorization/license checks.

## Root-level module map

- `src-worker.js`: Worker entry point and dispatch.
- `router.js`, `routes-auth.js`, `routes-health.js`, `routes-proxy.js`: HTTP route dispatch.
- `upstream-map.js`, `route-map.json`: version-prefix host selection; original path is preserved.
- `proxy-*`: request construction, header filtering, response passthrough.
- `auth-*`: device login, token polling, refresh, KV persistence, Durable Object coordination.
- `security-*`: setup gate, gateway bearer token, IP/UA/CORS/body/rate-limit policy.
- `errors.js`, `response.js`, `utils.js`: shared primitives.
- `tests/*.test.js`: unit tests for routing, path preservation, and security helpers.

## Required Worker bindings

Create two KV namespaces:

1. `TIDAL_KV` — one account credential record and pending device-login state.
2. `CONFIG_KV` — optional JSON security configuration at key `security`.

Create the Durable Object binding `AUTH_COORDINATOR` using the included Wrangler configuration. It serializes refresh attempts for the single account. KV remains the persistent credential store.

## Required secrets

Set these with `wrangler secret put NAME`:

- `SETUP_ID`: owner-controlled setup secret used by `/login?id=...`.
- `TIDAL_AUTH_CLIENT_ID` and `TIDAL_AUTH_CLIENT_SECRET`: device authorization/token client pair.
- `TIDAL_REQUEST_CLIENT_ID` and `TIDAL_REQUEST_CLIENT_SECRET`: request-side client pair used by the selected TIDAL client implementation where required.
- `GATEWAY_API_TOKEN`: optional but strongly recommended. If set, normal gateway routes require `Authorization: Bearer <GATEWAY_API_TOKEN>`.

Use only client credentials you are authorized to use. The two pairs are separate configuration values because the reference implementation distinguishes their roles. Do not assume a client secret is returned by device authorization; OAuth device flows ordinarily return account tokens, while client credentials belong to the OAuth client configuration.

For local development, copy `.dev.vars.example` to `.dev.vars` and fill values locally. Never commit `.dev.vars`.

## Install and deploy

```sh
npm install
# Edit wrangler.toml with the IDs of the two KV namespaces.
npx wrangler secret put SETUP_ID
npx wrangler secret put TIDAL_AUTH_CLIENT_ID
npx wrangler secret put TIDAL_AUTH_CLIENT_SECRET
npx wrangler secret put TIDAL_REQUEST_CLIENT_ID
npx wrangler secret put TIDAL_REQUEST_CLIENT_SECRET
npx wrangler secret put GATEWAY_API_TOKEN
npm test
npm run deploy
```

## Device login

Open `https://YOUR-WORKER.workers.dev/login?id=YOUR_SETUP_ID`. The Worker validates the setup ID, requests a TIDAL device code, and displays the verification URL and user code. The page polls `/login/status?id=...&state=...`; the Worker polls the upstream token endpoint. Once authorized, the account record is replaced in `TIDAL_KV`. `/login` remains available for account replacement.

The setup ID is a bearer secret. Query parameters can leak into logs and browser history; keep it private, avoid logging query strings, and use a high-entropy value. For a hardened public deployment, place an additional edge access policy in front of the setup endpoint.

## Pass-through behavior

Examples of path shapes (illustrative only; upstream must confirm exact path and trailing slash):

- `/v1/...` → configured TIDAL v1 origin + exact path + exact query.
- `/v2/...` → configured TIDAL v2 origin + exact path + exact query.

The gateway does not rename `/tracks` to another route, strip path segments, or transform JSON. It removes hop-by-hop headers and replaces client-supplied authorization/cookie headers with the gateway's upstream bearer token. Upstream response bodies and status codes are streamed back unchanged. Some transport-only headers are necessarily omitted/recomputed by the platform.

## Refresh concurrency

Every request asks the single `AuthCoordinator` Durable Object for a usable account token. The DO serializes refresh work for the account and re-reads KV after acquiring the in-isolate refresh promise, so requests that arrive together share the same refresh result. It writes the refreshed token pair to KV before returning it. A Durable Object is used because a per-isolate promise map alone cannot coordinate separate Worker isolates.

KV is eventually consistent. The DO serializes refreshes within its own instance; the KV record is the durable credential store. If strict transactional storage/atomicity becomes a requirement, move the canonical account record into DO SQLite storage and mirror to KV, or use a storage system with transactional consistency. This project keeps KV as requested.

## Security configuration

Upload `security.default.json` to `CONFIG_KV` key `security`:

```sh
npx wrangler kv key put --binding=CONFIG_KV security --path=security.default.json
```

Rate-limit KV counters are best-effort and eventually consistent; they are not a globally atomic limiter. For hard limits, use Cloudflare Rate Limiting rules or a Durable Object-based limiter. The included code is a coarse application-level guard, not a replacement for edge-level DDoS protection.

## Tests

```sh
npm test
```

The test suite does not contact TIDAL. A live integration test requires valid authorized client credentials and a deployed Worker/KV/DO setup.
