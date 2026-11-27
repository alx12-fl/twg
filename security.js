import { checkGatewayAuth } from "./security-auth.js";
import { checkIp } from "./security-ip.js";
import { checkUserAgent } from "./security-useragent.js";
import { checkDeclaredBodySize } from "./security-body.js";
import { checkRateLimit } from "./security-rate-limit.js";
export async function enforceSecurity(request, env, config, { skipGatewayAuth = false } = {}) {
  const checks = [() => checkIp(request, config), () => checkUserAgent(request, config), () => checkDeclaredBodySize(request, config)];
  if (!skipGatewayAuth) checks.push(() => checkGatewayAuth(request, env, config));
  checks.push(() => checkRateLimit(request, env, config));
  for (const check of checks) { const response = await check(); if (response) return response; }
  return null;
}
