export function jsonResponse(value, status = 200, headers = {}) {
  return new Response(JSON.stringify(value), { status, headers: { "content-type": "application/json; charset=utf-8", ...headers } });
}
export function noStoreHeaders() { return { "cache-control": "no-store, max-age=0", pragma: "no-cache" }; }
