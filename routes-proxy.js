import { proxyRequest } from "./proxy.js";
import { GatewayError } from "./errors.js";
export async function handleProxy(request, env, config) { return await proxyRequest(request, env, config); }
