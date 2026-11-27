import { readAccount } from "./auth-storage.js";
export async function getGatewayAccountToken(env, { rejectedToken = null } = {}) {
  const id = env.AUTH_COORDINATOR.idFromName("tidal-single-account");
  const stub = env.AUTH_COORDINATOR.get(id);
  const response = rejectedToken
    ? await stub.fetch("https://auth-coordinator/account", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ rejected_token: rejectedToken }) })
    : await stub.fetch("https://auth-coordinator/account");
  if (!response.ok) throw new Error(`Auth coordinator returned ${response.status}`);
  return await response.json();
}
export async function getStoredAccount(env) { return await readAccount(env); }
