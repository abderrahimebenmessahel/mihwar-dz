import { validateReport } from '../src/lib/report.mjs';
const respond = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
export async function handleReport(request, env, catalog, fetcher = fetch) {
  if (request.method !== 'POST') return respond(405);
  const url = new URL(request.url);
  if (request.headers.get('Origin') !== url.origin || request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return respond(400);
  let data;
  try {
    const reader = request.body?.getReader(); if (!reader) return respond(400);
    const chunks = []; let size = 0;
    while (true) { const { value, done } = await reader.read(); if (done) break; size += value.byteLength; if (size > 2048) { await reader.cancel(); return respond(400); } chunks.push(value); }
    const bytes = new Uint8Array(size); let offset = 0; for (const c of chunks) { bytes.set(c, offset); offset += c.byteLength; }
    data = JSON.parse(new TextDecoder().decode(bytes));
  } catch { return respond(400); }
  if (!validateReport(data, catalog.serviceIds, catalog.routes)) return respond(400);
  const token = request.headers.get('X-Turnstile-Token');
  if (!token || token.length > 2048) return respond(400);
  if (!env.DB || !env.TURNSTILE_SECRET_KEY) return respond(503);
  try {
    const verification = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }), signal: AbortSignal.timeout(8000) });
    if (!verification.ok) return respond(503);
    const result = await verification.json();
    if (result.success !== true || result.hostname !== url.hostname || result.action !== 'report') return respond(400);
    // One indexed retention delete and one insert; no identity-based tracking.
    await env.DB.prepare("DELETE FROM reports WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 days')").run();
    await env.DB.prepare('INSERT INTO reports (id, service_id, path, reason, field, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), data.service_id, data.path, data.reason, data.field, new Date().toISOString()).run();
    return respond(204);
  } catch { return respond(503); }
}
