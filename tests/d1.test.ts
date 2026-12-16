import { it, expect } from 'vitest';
import { Miniflare } from 'miniflare';
import fs from 'node:fs';
it('report handler persists in the local Workers D1 runtime with only the six permitted columns', async () => {
  const validator = fs.readFileSync('src/lib/report.mjs', 'utf8');
  const handler = fs.readFileSync('worker/report.mjs', 'utf8').replace(/^import[^\n]+\n/, '');
  const script = `${validator}\n${handler}\nexport default { fetch(request, env) { return handleReport(request, env, {serviceIds:['cnas-assure'],routes:['/services/cnas-assure/']}, async () => Response.json({success:true,hostname:'mihwar.test',action:'report'})); } };`;
  const mf = new Miniflare({ modules: true, script, compatibilityDate: '2026-07-01', d1Databases: ['DB'], bindings: { TURNSTILE_SECRET_KEY: 'test-only' } });
  try {
    const db = await mf.getD1Database('DB');
    const statements = fs.readFileSync('migrations/0001_reports.sql', 'utf8').split(';').map(s => s.trim()).filter(Boolean);
    await db.batch(statements.map(s => db.prepare(s)));
    const response = await mf.dispatchFetch('https://mihwar.test/api/report', { method: 'POST', headers: { Origin: 'https://mihwar.test', 'Content-Type': 'application/json', 'X-Turnstile-Token': 'test-only' }, body: JSON.stringify({ service_id: 'cnas-assure', path: '/services/cnas-assure/', reason: 'info_outdated', field: null }) });
    expect(response.status).toBe(204);
    const result = await db.prepare('SELECT * FROM reports').all();
    expect(result.results).toHaveLength(1);
    expect(Object.keys(result.results[0]).sort()).toEqual(['created_at', 'field', 'id', 'path', 'reason', 'service_id']);
  } finally { await mf.dispose(); }
}, 30000);
