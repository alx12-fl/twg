export class GatewayError extends Error {
  constructor(message, { status = 500, code = "gateway_error", details } = {}) {
    super(message);
    this.name = "GatewayError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
export function toErrorResponse(error) {
  const status = Number.isInteger(error?.status) ? error.status : 500;
  return new Response(JSON.stringify({ error: error?.code || "internal_error", message: error?.message || "Unexpected error" }), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}
