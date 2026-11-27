import { isBodyMethod } from "./utils.js";
import { makeUpstreamHeaders } from "./headers.js";
export function buildUpstreamRequest(request, account, env) {
  const init = { method: request.method, headers: makeUpstreamHeaders(request, account, env), redirect: "manual" };
  if (isBodyMethod(request.method)) init.body = request.body;
  return new Request("https://placeholder.invalid", init);
}
