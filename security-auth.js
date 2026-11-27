import { constantTimeEqual } from "./utils.js";
import { jsonResponse } from "./response.js";
export function checkGatewayAuth(request, env, config) {
  if (!config.gatewayAuth?.enabled) return null;
  if (!env.GATEWAY_API_TOKEN) return jsonResponse({ error: "gateway_auth_not_configured" }, 503);
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!constantTimeEqual(token, env.GATEWAY_API_TOKEN)) return jsonResponse({ error: "unauthorized" }, 401);
  return null;
}
