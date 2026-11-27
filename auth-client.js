export function authConfig(env) {
  const missing = ["TIDAL_AUTH_CLIENT_ID", "TIDAL_AUTH_CLIENT_SECRET", "TIDAL_REQUEST_CLIENT_ID", "TIDAL_REQUEST_CLIENT_SECRET"].filter(k => !env[k]);
  if (missing.length) throw new Error(`Missing Worker secrets: ${missing.join(", ")}`);
  return {
    authClientId: env.TIDAL_AUTH_CLIENT_ID,
    authClientSecret: env.TIDAL_AUTH_CLIENT_SECRET,
    requestClientId: env.TIDAL_REQUEST_CLIENT_ID,
    requestClientSecret: env.TIDAL_REQUEST_CLIENT_SECRET,
    authOrigin: (env.TIDAL_AUTH_ORIGIN || "https://auth.tidal.com").replace(/\/$/, "")
  };
}
export function authHeaders(clientId, clientSecret) {
  return { authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`, "content-type": "application/x-www-form-urlencoded", accept: "application/json" };
}
