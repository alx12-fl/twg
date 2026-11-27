import { readAccount, writeAccount } from "./auth-storage.js";
import { refreshTokens } from "./auth-token.js";

// One named Durable Object instance coordinates the single configured account.
// Requests share a promise while a refresh is in flight; every refresh re-reads KV first.
export class AuthCoordinator {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.refreshPromise = null; }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== "/account") return new Response("Not found", { status: 404 });
    if (!["GET", "POST"].includes(request.method)) return new Response("Method not allowed", { status: 405 });
    let rejectedToken = null;
    if (request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      rejectedToken = typeof body.rejected_token === "string" ? body.rejected_token : null;
    }
    try {
      const account = await this.getUsableAccount(rejectedToken);
      if (!account) return Response.json({ error: "tidal_account_not_connected" }, { status: 503 });
      return Response.json({ access_token: account.access_token, token_type: account.token_type || "Bearer", expires_at: account.expires_at });
    } catch (error) {
      return Response.json({ error: "token_refresh_failed", message: error.message }, { status: 502 });
    }
  }
  async getUsableAccount(rejectedToken = null) {
    const account = await readAccount(this.env);
    if (!account?.refresh_token) return null;
    const expired = !account.access_token || Number(account.expires_at) <= Date.now() + 90000;
    const rejected = Boolean(rejectedToken && account.access_token === rejectedToken);
    if (!expired && !rejected) return account;
    if (!this.refreshPromise) {
      this.refreshPromise = this.refreshUnderLock(rejectedToken).finally(() => { this.refreshPromise = null; });
    }
    return await this.refreshPromise;
  }
  async refreshUnderLock(rejectedToken = null) {
    // Re-read after joining the serialized refresh operation: a preceding caller may have refreshed KV.
    const latest = await readAccount(this.env);
    if (!latest?.refresh_token) return null;
    const expired = !latest.access_token || Number(latest.expires_at) <= Date.now() + 90000;
    const rejected = Boolean(rejectedToken && latest.access_token === rejectedToken);
    if (!expired && !rejected) return latest;
    const updated = await refreshTokens(this.env, latest);
    await writeAccount(this.env, updated);
    return updated;
  }
}
