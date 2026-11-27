import { writeAccount } from "./auth-storage.js";
export async function accountFromToken(env, token) {
  const account = {
    access_token: token.access_token,
    refresh_token: token.refresh_token,
    token_type: token.token_type || "Bearer",
    expires_at: Date.now() + (Number(token.expires_in) || 86400) * 1000,
    scope: token.scope || null,
    user_id: token.user?.userId ?? token.user_id ?? null,
    request_client_id: env.TIDAL_REQUEST_CLIENT_ID,
    request_client_secret: env.TIDAL_REQUEST_CLIENT_SECRET,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  await writeAccount(env, account);
  return account;
}
