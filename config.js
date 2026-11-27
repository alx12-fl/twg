import { safeJsonParse } from "./utils.js";
export const ACCOUNT_KEY = "account:primary";
export const DEVICE_PREFIX = "device:";
export const DEFAULT_SECURITY = {
  gatewayAuth: { enabled: true },
  userAgents: { enabled: false, allow: [] },
  ip: { allowlistEnabled: false, allow: [], block: [] },
  rateLimit: { enabled: true, requests: 120, windowSeconds: 60 },
  cors: { enabled: false, allowOrigins: [] },
  maxBodyBytes: 10 * 1024 * 1024
};
export async function loadSecurityConfig(env) {
  if (env.SECURITY_CONFIG_JSON) return { ...DEFAULT_SECURITY, ...safeJsonParse(env.SECURITY_CONFIG_JSON, {}) };
  const stored = await env.CONFIG_KV?.get("security", "json").catch(() => null);
  return { ...DEFAULT_SECURITY, ...(stored || {}) };
}
export function validateBindings(env) {
  const missing = [];
  for (const key of ["TIDAL_KV", "AUTH_COORDINATOR"]) if (!env[key]) missing.push(key);
  return missing;
}
