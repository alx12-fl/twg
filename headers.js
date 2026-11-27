const HOP_BY_HOP = new Set(["connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailer", "transfer-encoding", "upgrade", "host", "content-length"]);
export function makeUpstreamHeaders(incoming, account, env) {
  const headers = new Headers(incoming.headers);
  for (const name of HOP_BY_HOP) headers.delete(name);
  headers.delete("authorization");
  headers.delete("cookie");
  headers.set("authorization", `${account.token_type || "Bearer"} ${account.access_token}`);
  if (env.TIDAL_REQUEST_CLIENT_ID) headers.set("x-tidal-client-id", env.TIDAL_REQUEST_CLIENT_ID);
  return headers;
}
export function makeResponseHeaders(upstream, corsHeaders = {}) {
  const headers = new Headers();
  for (const [name, value] of upstream.headers) {
    if (!HOP_BY_HOP.has(name.toLowerCase())) headers.set(name, value);
  }
  for (const [name, value] of Object.entries(corsHeaders)) headers.set(name, value);
  return headers;
}
export function corsHeaders(request, config) {
  if (!config?.cors?.enabled) return {};
  const origin = request.headers.get("origin");
  const allowed = config.cors.allowOrigins || [];
  if (!origin || !allowed.includes(origin)) return {};
  return { "access-control-allow-origin": origin, "vary": "Origin", "access-control-allow-credentials": "true" };
}
