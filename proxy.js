import { buildUpstreamUrl } from "./upstream-map.js";
import { getGatewayAccountToken } from "./auth-service.js";
import { makeUpstreamHeaders, corsHeaders } from "./headers.js";
import { passthroughResponse } from "./proxy-response.js";
import { GatewayError } from "./errors.js";
export async function proxyRequest(request, env, config) {
  const target = buildUpstreamUrl(request.url, env);
  if (!target) throw new GatewayError("No upstream host mapping for this path prefix", { status: 404, code: "upstream_route_not_mapped" });
  const token = await getGatewayAccountToken(env);
  if (!token.access_token) throw new GatewayError("No connected TIDAL account", { status: 503, code: "tidal_account_not_connected" });
  const retryableRequest = request.clone();
  const headers = makeUpstreamHeaders(request, token, env);
  const init = { method: request.method, headers, redirect: "manual" };
  if (! ["GET", "HEAD"].includes(request.method.toUpperCase())) init.body = request.body;
  let upstream = await fetch(target, init);
  if (upstream.status === 401) {
    // The coordinator returns a newer token if another request already refreshed;
    // otherwise it performs one serialized refresh for the rejected token.
    const retryToken = await getGatewayAccountToken(env, { rejectedToken: token.access_token });
    if (retryToken.access_token !== token.access_token) {
      const retryHeaders = makeUpstreamHeaders(retryableRequest, retryToken, env);
      const retryInit = { method: retryableRequest.method, headers: retryHeaders, redirect: "manual" };
      if (! ["GET", "HEAD"].includes(retryableRequest.method.toUpperCase())) retryInit.body = retryableRequest.body;
      upstream = await fetch(target, retryInit);
    }
  }
  return passthroughResponse(upstream, corsHeaders(request, config));
}
