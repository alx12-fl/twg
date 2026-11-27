import { jsonResponse } from "./response.js";
export function checkDeclaredBodySize(request, config) {
  const length = Number(request.headers.get("content-length") || 0);
  const max = Number(config.maxBodyBytes || 10 * 1024 * 1024);
  if (length > max) return jsonResponse({ error: "request_body_too_large", maxBytes: max }, 413);
  return null;
}
