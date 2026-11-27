import { jsonResponse } from "./response.js";
export function checkUserAgent(request, config) {
  const policy = config.userAgents || {};
  if (!policy.enabled) return null;
  const value = request.headers.get("user-agent") || "";
  if (!(policy.allow || []).includes(value)) return jsonResponse({ error: "user_agent_not_allowed" }, 403);
  return null;
}
