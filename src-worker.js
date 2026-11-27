import { loadSecurityConfig, validateBindings } from "./config.js";
import { enforceSecurity } from "./security.js";
import { dispatch } from "./router.js";
import { toErrorResponse } from "./errors.js";
import { corsHeaders } from "./headers.js";
export { AuthCoordinator } from "./auth-coordinator.js";
export default {
  async fetch(request, env, ctx) {
    try {
      const missing = validateBindings(env);
      if (missing.length) return Response.json({ error: "worker_binding_missing", bindings: missing }, { status: 500 });
      const config = await loadSecurityConfig(env);
      if (request.method === "OPTIONS") {
        const cors = corsHeaders(request, config);
        return new Response(null, { status: 204, headers: { ...cors, "access-control-allow-methods": "GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS", "access-control-allow-headers": "authorization,content-type", "access-control-max-age": "86400" } });
      }
      const url = new URL(request.url);
      const isSetupRoute = url.pathname === "/login" || url.pathname === "/login/status";
      const denied = await enforceSecurity(request, env, config, { skipGatewayAuth: isSetupRoute });
      if (denied) return denied;
      return await dispatch(request, env, config);
    } catch (error) { return toErrorResponse(error); }
  }
};
