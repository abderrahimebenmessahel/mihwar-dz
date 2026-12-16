import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parse, stringify } from 'yaml';
import { loadContent } from '../src/lib/content.mjs';
import { allowed } from '../src/lib/allowlist.mjs';
export function classifyCheck(http, redirected, previous, date, weekly) {
  if (http === 200) return redirected ? 'redirect' : 'live';
  const elapsed = previous ? new Date(date).valueOf() - new Date(previous.checked_at).valueOf() : 0;
  if ([404, 410].includes(http) && weekly && previous?.weekly && [404, 410].includes(previous.http) && elapsed >= 6 * 86400000 && elapsed <= 9 * 86400000) return 'broken';
  return 'unknown';
}
export async function checkUrl(url, tier, tiers, fetcher = fetch) {
  let current = url; const hops = []; const signal = AbortSignal.timeout(10000);
  try {
    for (let hop = 0; hop <= 5; hop++) {
      if (!allowed(current, tier, tiers)) return { http: null, hops, reason: 'Redirect outside tier' };
      const r = await fetcher(current, { method: 'GET', redirect: 'manual', signal, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36' } });
      await r.body?.cancel(); hops.push({ url: current, http: r.status });
      if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.has('location')) { current = new URL(r.headers.get('location'), current).href; continue; }
      return { http: r.status, hops, final: current };
    }
    return { http: null, hops, reason: 'More than five redirects' };
  } catch (e) { return { http: null, hops, reason: e.name }; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { services, tiers } = loadContent();
  const checked_at = new Date().toISOString(); const weekly = process.argv.includes('--weekly');
  const stateFile = 'data/link-history.json';
  const history = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : {};
  const tasks = new Map(); const add = (url, tier) => tasks.set(`${tier}:${url}`, { url, tier });
  for (const [tier, hosts] of Object.entries(tiers)) for (const h of hosts) add(`https://${h}`, tier);
  for (const s of services) { add(s.official_url, 'service'); s.alternatives.forEach(u => add(u, 'service')); s.evidence.forEach(e => add(e.url, 'evidence')); }
  const results = []; const queue = [...tasks];
  await Promise.all(Array.from({ length: 10 }, async () => {
    while (queue.length) {
      const [key, task] = queue.shift(); const result = await checkUrl(task.url, task.tier, tiers);
      const status = classifyCheck(result.http, result.hops.length > 1, history[key], checked_at, weekly);
      results.push({ ...task, ...result, status });
      if (weekly) history[key] = { http: result.http, checked_at, weekly };
    }
  }));
  results.sort((a, b) => a.tier.localeCompare(b.tier) || a.url.localeCompare(b.url));
  fs.mkdirSync('artifacts', { recursive: true });
  fs.writeFileSync('artifacts/link-check.json', JSON.stringify({ checked_at, weekly, results }, null, 2));
  if (weekly) fs.writeFileSync(stateFile, JSON.stringify(history, null, 2) + '\n');
  for (const file of fs.readdirSync('content/services').filter(f => f.endsWith('.yaml'))) {
    const path = `content/services/${file}`; const s = parse(fs.readFileSync(path, 'utf8'));
    const result = results.find(r => r.tier === 'service' && r.url === s.official_url);
    if (!result) continue;
    if (result.status !== 'unknown' || s.link_status !== 'broken') s.link_status = result.status;
    if (['live', 'redirect'].includes(result.status)) s.link_checked_at = checked_at.slice(0, 10);
    // Amendment 2 explicitly requires unknown if any supplied 12S citation cannot be fetched.
    if (s.id === 'acte-naissance-12s' && s.link_status !== 'broken' && s.evidence.some(e => !['live', 'redirect'].includes(results.find(r => r.tier === 'evidence' && r.url === e.url)?.status))) s.link_status = 'unknown';
    fs.writeFileSync(path, stringify(s));
  }
  const counts = Object.keys(tiers).map(tier => `| ${tier} | ${['live', 'redirect', 'unknown', 'broken'].map(status => results.filter(r => r.tier === tier && r.status === status).length).join(' | ')} |`).join('\n');
  fs.writeFileSync('docs/LINK-REPORT.md', `# Link report\n\nObserved: ${checked_at}. Weekly: ${weekly}. GET, 10-second total deadline, five in-tier redirects maximum. Availability is not editorial verification.\n\n| Tier | Live | Redirect | Unknown | Broken |\n| --- | --- | --- | --- | --- |\n${counts}\n\n| Tier | URL | Status | HTTP / reason |\n| --- | --- | --- | --- |\n${results.map(r => `| ${r.tier} | ${r.url} | ${r.status} | ${r.http ?? r.reason} |`).join('\n')}\n\nOnly 404/410 in successive weekly observations 6–9 days apart establishes broken. Other failures are unknown. Evidence levels never change.\n`);
  console.log(`${results.length} GET checks: ${['live', 'redirect', 'unknown', 'broken'].map(s => `${s}=${results.filter(r => r.status === s).length}`).join(', ')}.`);
}
