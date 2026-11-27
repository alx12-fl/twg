import { clientIp } from "./security-ip.js";
import { jsonResponse } from "./response.js";
export async function checkRateLimit(request, env, config) {
  const p = config.rateLimit || {};
  if (!p.enabled) return null;
  if (!env.CONFIG_KV) return jsonResponse({ error: "rate_limit_store_unavailable" }, 503);
  const windowSeconds = Math.max(1, Number(p.windowSeconds) || 60);
  const limit = Math.max(1, Number(p.requests) || 120);
  const bucket = Math.floor(Date.now() / (windowSeconds * 1000));
  const key = `rl:${clientIp(request)}:${bucket}`;
  const current = Number(await env.CONFIG_KV.get(key)) || 0;
  if (current >= limit) return jsonResponse({ error: "rate_limit_exceeded" }, 429, { "retry-after": String(windowSeconds - Math.floor((Date.now()/1000) % windowSeconds)) });
  // KV increment is best-effort only; use Cloudflare edge rules or a DO for strict atomic enforcement.
  await env.CONFIG_KV.put(key, String(current + 1), { expirationTtl: windowSeconds + 3 });
  return null;
}
