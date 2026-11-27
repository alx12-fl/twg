import { authConfig, authHeaders } from "./auth-client.js";
import { GatewayError } from "./errors.js";
export async function exchangeDeviceCode(env, deviceCode) {
  const cfg = authConfig(env);
  const form = new URLSearchParams({ client_id: cfg.authClientId, device_code: deviceCode, grant_type: "urn:ietf:params:oauth:grant-type:device_code" });
  const response = await fetch(`${cfg.authOrigin}/v1/oauth2/token`, { method: "POST", headers: authHeaders(cfg.authClientId, cfg.authClientSecret), body: form });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = data.error || data.error_description || "authorization_pending";
    if (["authorization_pending", "slow_down", "temporarily_unavailable"].includes(error)) return { pending: true, interval: error === "slow_down" ? 7 : undefined };
    if (["expired_token", "access_denied"].includes(error)) return { terminal: error };
    if (response.status === 400 && !data.error) return { pending: true };
    throw new GatewayError("TIDAL token exchange failed", { status: 502, code: "token_exchange_failed", details: { upstreamStatus: response.status, error } });
  }
  if (!data.access_token || !data.refresh_token) throw new GatewayError("TIDAL token response is missing required tokens", { status: 502, code: "invalid_token_response" });
  return { token: data };
}
export async function refreshTokens(env, account) {
  const cfg = authConfig(env);
  const form = new URLSearchParams({ client_id: cfg.authClientId, refresh_token: account.refresh_token, grant_type: "refresh_token" });
  const response = await fetch(`${cfg.authOrigin}/v1/oauth2/token`, { method: "POST", headers: authHeaders(cfg.authClientId, cfg.authClientSecret), body: form });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) throw new GatewayError("TIDAL refresh failed", { status: 502, code: "token_refresh_failed", details: { upstreamStatus: response.status, error: data.error || data.error_description } });
  return { ...account, access_token: data.access_token, refresh_token: data.refresh_token || account.refresh_token, token_type: data.token_type || account.token_type || "Bearer", expires_at: Date.now() + (Number(data.expires_in) || 86400) * 1000, updated_at: new Date().toISOString() };
}
