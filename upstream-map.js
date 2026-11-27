import { stripTrailingSlash } from "./utils.js";
const DEFAULTS = [
  { prefix: "/v1/", env: "TIDAL_V1_ORIGIN", fallback: "https://api.tidal.com" },
  { prefix: "/v2/", env: "TIDAL_V2_ORIGIN", fallback: "https://openapi.tidal.com" }
];
export function resolveUpstream(pathname, env = {}) {
  const match = DEFAULTS.find(entry => pathname.startsWith(entry.prefix));
  if (!match) return null;
  const origin = stripTrailingSlash(env[match.env] || match.fallback);
  return { origin, path: pathname, versionPrefix: match.prefix };
}
export function buildUpstreamUrl(requestUrl, env = {}) {
  const incoming = new URL(requestUrl);
  const target = resolveUpstream(incoming.pathname, env);
  if (!target) return null;
  return `${target.origin}${incoming.pathname}${incoming.search}`;
}
export const supportedPrefixes = DEFAULTS.map(x => x.prefix);
