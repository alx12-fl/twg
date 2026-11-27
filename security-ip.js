import { jsonResponse } from "./response.js";
export function clientIp(request) { return request.headers.get("CF-Connecting-IP") || "unknown"; }
export function checkIp(request, config) {
  const ip = clientIp(request), policy = config.ip || {};
  if ((policy.block || []).includes(ip)) return jsonResponse({ error: "ip_blocked" }, 403);
  if (policy.allowlistEnabled && !(policy.allow || []).includes(ip)) return jsonResponse({ error: "ip_not_allowlisted" }, 403);
  return null;
}
