import { requireSetupId } from "./security-setup.js";
import { beginDeviceAuthorization } from "./auth-device.js";
import { exchangeDeviceCode } from "./auth-token.js";
import { accountFromToken } from "./auth-account.js";
import { readDeviceState, deleteDeviceState } from "./auth-storage.js";
import { jsonResponse, noStoreHeaders } from "./response.js";
import { GatewayError } from "./errors.js";
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }
export async function handleLogin(request, env, url) {
  const denied = requireSetupId(url, env); if (denied) return denied;
  const device = await beginDeviceAuthorization(env);
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TIDAL account setup</title><style>body{font:16px system-ui;max-width:680px;margin:48px auto;padding:0 20px;background:#111;color:#eee}a{color:white;background:#e50050;padding:12px 18px;border-radius:8px;display:inline-block}code{display:block;padding:12px;background:#292929;word-break:break-all}small{color:#aaa}</style></head><body><h1>Connect TIDAL</h1><p>Authorize the TIDAL account that this single-account Worker should use.</p><p><a href="${escapeHtml(device.verificationUriComplete || device.verificationUri)}" target="_blank" rel="noopener">Open TIDAL device login</a></p><p>Enter this code if requested:</p><code>${escapeHtml(device.userCode || "See verification page")}</code><p id="status">Waiting for authorization…</p><small>Successful authorization replaces the existing account record.</small><script>const id=${JSON.stringify(url.searchParams.get("id"))};const state=${JSON.stringify(device.state)};const status=document.getElementById('status');async function poll(){try{const r=await fetch('/login/status?id='+encodeURIComponent(id)+'&state='+encodeURIComponent(state));const d=await r.json();if(d.status==='authorized'){status.textContent='Account connected. You may close this page.';return}if(d.status==='expired'||d.status==='denied'){status.textContent='Authorization '+d.status+'. Start again at /login.';return}if(d.status==='error'){status.textContent='Authorization error: '+d.message;return}}catch(e){status.textContent='Temporary connection issue; retrying.'}setTimeout(poll,5000)}poll();</script></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", ...noStoreHeaders() } });
}
export async function handleLoginStatus(request, env, url) {
  const denied = requireSetupId(url, env); if (denied) return denied;
  const state = url.searchParams.get("state") || "";
  if (!/^[a-f0-9]{48}$/.test(state)) return jsonResponse({ status: "error", message: "Invalid login state" }, 400);
  const record = await readDeviceState(env, state);
  if (!record) return jsonResponse({ status: "expired" });
  if (Date.now() >= record.expiresAt) { await deleteDeviceState(env, state); return jsonResponse({ status: "expired" }); }
  const result = await exchangeDeviceCode(env, record.deviceCode);
  if (result.pending) return jsonResponse({ status: "pending" });
  if (result.terminal) { await deleteDeviceState(env, state); return jsonResponse({ status: result.terminal === "expired_token" ? "expired" : "denied" }); }
  await accountFromToken(env, result.token);
  await deleteDeviceState(env, state);
  return jsonResponse({ status: "authorized", user_id: result.token.user?.userId ?? result.token.user_id ?? null });
}
