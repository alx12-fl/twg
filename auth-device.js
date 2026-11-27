import { authConfig, authHeaders } from "./auth-client.js";
import { randomId } from "./utils.js";
import { writeDeviceState } from "./auth-storage.js";
import { GatewayError } from "./errors.js";
export async function beginDeviceAuthorization(env) {
  const cfg = authConfig(env);
  const form = new URLSearchParams({ client_id: cfg.authClientId, scope: env.TIDAL_OAUTH_SCOPE || "r_usr+w_usr+w_sub" });
  const response = await fetch(`${cfg.authOrigin}/v1/oauth2/device_authorization`, { method: "POST", headers: authHeaders(cfg.authClientId, cfg.authClientSecret), body: form });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new GatewayError("TIDAL device authorization failed", { status: 502, code: "device_authorization_failed", details: { upstreamStatus: response.status, response: data } });
  const deviceCode = data.deviceCode || data.device_code;
  if (!deviceCode || !(data.verificationUriComplete || data.verification_uri_complete || data.verificationUri || data.verification_uri)) throw new GatewayError("Unexpected device authorization response", { status: 502, code: "invalid_device_response" });
  const state = randomId(24);
  const interval = Math.max(3, Number(data.interval) || 5);
  await writeDeviceState(env, state, { deviceCode, interval, expiresAt: Date.now() + (Number(data.expiresIn) || Number(data.expires_in) || 600) * 1000, createdAt: Date.now() });
  return { state, userCode: data.userCode || data.user_code || null, verificationUri: data.verificationUri || data.verification_uri || null, verificationUriComplete: data.verificationUriComplete || data.verification_uri_complete || null, interval };
}
