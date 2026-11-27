import { ACCOUNT_KEY, DEVICE_PREFIX } from "./config.js";
export async function readAccount(env) { return await env.TIDAL_KV.get(ACCOUNT_KEY, "json"); }
export async function writeAccount(env, account) { await env.TIDAL_KV.put(ACCOUNT_KEY, JSON.stringify(account)); }
export async function deleteAccount(env) { await env.TIDAL_KV.delete(ACCOUNT_KEY); }
export async function writeDeviceState(env, state, record) { await env.TIDAL_KV.put(`${DEVICE_PREFIX}${state}`, JSON.stringify(record), { expirationTtl: 900 }); }
export async function readDeviceState(env, state) { return await env.TIDAL_KV.get(`${DEVICE_PREFIX}${state}`, "json"); }
export async function deleteDeviceState(env, state) { await env.TIDAL_KV.delete(`${DEVICE_PREFIX}${state}`); }
