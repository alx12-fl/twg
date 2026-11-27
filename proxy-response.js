import { makeResponseHeaders } from "./headers.js";
export function passthroughResponse(upstream, cors = {}) {
  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: makeResponseHeaders(upstream, cors) });
}
