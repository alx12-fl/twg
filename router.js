import { handleLogin, handleLoginStatus } from "./routes-auth.js";
import { handleHealth } from "./routes-health.js";
import { handleProxy } from "./routes-proxy.js";
import { GatewayError } from "./errors.js";
export async function dispatch(request, env, config) {
  const url = new URL(request.url);
  if (url.pathname === "/login" && request.method === "GET") return await handleLogin(request, env, url);
  if (url.pathname === "/login/status" && request.method === "GET") return await handleLoginStatus(request, env, url);
  if (url.pathname === "/health" && request.method === "GET") return await handleHealth(env);
  if (url.pathname === "/" && request.method === "GET") return Response.json({ service: "tidal-worker-gateway", message: "Pass-through gateway", health: "/health" });
  if (["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"].includes(request.method)) return await handleProxy(request, env, config);
  throw new GatewayError("HTTP method not supported", { status: 405, code: "method_not_allowed" });
}
