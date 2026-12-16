import { it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import { handleReport } from '../worker/report.mjs';
it('report Worker validates Turnstile, stores exactly six columns and returns 204', async () => {
  const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync('migrations/0001_reports.sql', 'utf8'));
  const DB = { prepare: (sql: string) => ({ run: async () => db.prepare(sql).run(), bind: (...values: any[]) => ({ run: async () => db.prepare(sql).run(...values) }) }) };
  const body = { service_id: 'cnas-assure', path: '/services/cnas-assure/', reason: 'link_broken', field: 'url' };
  const request = (value = body, token = 'test-only') => new Request('https://mihwar.example/api/report', { method: 'POST', headers: { Origin: 'https://mihwar.example', 'Content-Type': 'application/json', 'X-Turnstile-Token': token }, body: JSON.stringify(value) });
  const catalog = { serviceIds: ['cnas-assure'], routes: ['/services/cnas-assure/'] };
  const env = { DB, TURNSTILE_SECRET_KEY: 'test-only' };
  const verify = async () => Response.json({ success: true, hostname: 'mihwar.example', action: 'report' });
  expect((await handleReport(request(), env, catalog, verify)).status).toBe(204);
  const rows = db.prepare('SELECT * FROM reports').all(); expect(rows).toHaveLength(1); expect(Object.keys(rows[0]).sort()).toEqual(['created_at', 'field', 'id', 'path', 'reason', 'service_id']);
  expect((await handleReport(request({ ...body, note: 'rejected' } as any), env, catalog, verify)).status).toBe(400);
  expect((await handleReport(request(body, ''), env, catalog, verify)).status).toBe(400);
  expect((await handleReport(request(), env, catalog, async () => Response.json({ success: false }))).status).toBe(400);
  expect(db.prepare('SELECT count(*) AS n FROM reports').get()?.n).toBe(1); db.close();
});
