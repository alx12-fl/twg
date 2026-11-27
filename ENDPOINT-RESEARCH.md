# Endpoint research ledger

This ledger separates host-family mapping from endpoint discovery. A broad `/v1/*` or `/v2/*` pass-through does not prove every undocumented TIDAL endpoint has been discovered.

| Path family | Current mapping | Evidence status | Notes |
|---|---|---|---|
| `/v1/*` | `TIDAL_V1_ORIGIN` (default `https://api.tidal.com`) | Host mapping configured | Path forwarded verbatim; individual paths/methods not exhaustively verified in this archive. |
| `/v2/*` | `TIDAL_V2_ORIGIN` (default `https://openapi.tidal.com`) | Host mapping configured | Path forwarded verbatim; individual paths/methods not exhaustively verified in this archive. |
| OAuth device authorization | `TIDAL_AUTH_ORIGIN` + `/v1/oauth2/device_authorization` | Implemented from reference flow discussed | Requires operator-provided authorized OAuth client pair. |
| OAuth token exchange/refresh | `TIDAL_AUTH_ORIGIN` + `/v1/oauth2/token` | Implemented from reference flow discussed | Requires operator-provided authorized OAuth client pair. |

## Adding another upstream host family
1. Verify host and route prefix from a maintained, authorized client implementation.
2. Add an explicit prefix mapping in `upstream-map.js`.
3. Add a row here with source URL, revision, verification date, methods, and confidence.
4. Add a unit test asserting path and query are unchanged.
5. Do not infer a host solely from a route name.

No endpoint should be labelled verified until supported by source evidence or a successful authorized integration test.
