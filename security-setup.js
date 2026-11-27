import { constantTimeEqual } from "./utils.js";
import { jsonResponse } from "./response.js";
export function validateSetupId(url, env) {
  return Boolean(env.SETUP_ID && constantTimeEqual(url.searchParams.get("id") || "", env.SETUP_ID));
}
export function requireSetupId(url, env) {
  if (!validateSetupId(url, env)) return jsonResponse({ error: "invalid_setup_id" }, 403);
  return null;
}
