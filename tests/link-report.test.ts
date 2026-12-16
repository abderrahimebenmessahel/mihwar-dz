import { it, expect } from 'vitest';
import { classifyCheck, checkUrl } from '../scripts/check-links.mjs';
import { validateReport } from '../src/lib/report.mjs';
it('datacenter failures never mean broken', () => {
  for (const code of [403, 405, 429, 500, 503, null]) expect(classifyCheck(code, false, null, '2026-12-16', true)).toBe('unknown');
});
it('only consecutive weekly 404/410 establish broken', () => {
  const previous = { http: 404, checked_at: '2026-12-09', weekly: true };
  expect(classifyCheck(410, false, previous, '2026-12-16', true)).toBe('broken');
  expect(classifyCheck(410, false, previous, '2026-12-16', false)).toBe('unknown');
  expect(classifyCheck(410, false, previous, '2026-12-10', true)).toBe('unknown');
  expect(classifyCheck(200, true, previous, '2026-12-16', true)).toBe('redirect');
});
it('does not fetch an out-of-tier redirect', async () => {
  let calls = 0;
  const result = await checkUrl('https://poste.dz', 'service', { service: new Set(['poste.dz']) }, async () => { calls++; return new Response(null, { status: 302, headers: { location: 'https://example.org/' } }); });
  expect(calls).toBe(1); expect(result.reason).toBe('Redirect outside tier');
});
it('reports accept enums, reject free text and extra fields', () => {
  const body = { service_id: 'cnas-assure', path: '/services/cnas-assure/', reason: 'link_broken', field: 'url' };
  const valid = (value: unknown) => validateReport(value, ['cnas-assure'], ['/services/cnas-assure/']);
  expect(valid(body)).toBe(true);
  for (const bad of [{ ...body, note: 'anything' }, { ...body, email: 'x' }, { ...body, reason: 'invented' }, { ...body, path: '/not-built/' }, { ...body, service_id: 'missing' }]) expect(valid(bad)).toBe(false);
});
