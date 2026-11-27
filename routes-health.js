import { jsonResponse } from "./response.js";
import { readAccount } from "./auth-storage.js";
export async function handleHealth(env) {
  const account = await readAccount(env);
  return jsonResponse({ status: "ok", service: "tidal-worker-gateway", accountConnected: Boolean(account?.refresh_token), timestamp: new Date().toISOString() });
}
