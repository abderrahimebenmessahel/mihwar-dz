import fs from 'node:fs';
import { loadContent } from '../src/lib/content.mjs';
import { isAllowedUrl } from '../src/lib/schema.mjs';
const { services, hosts } = loadContent();
const urls = [...new Set([...hosts].map(h => `https://${h}`).concat(services.flatMap(s => [s.official_url, ...s.alternatives, ...s.sources])))];
const results = [];
for (let i = 0; i < urls.length; i += 6) {
  await Promise.all(urls.slice(i, i + 6).map(async url => {
    try {
      let current = url;
      for (let hop = 0; hop < 6; hop++) {
        const r = await fetch(current, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(10000) });
        if (r.status >= 300 && r.status < 400 && r.headers.has('location')) {
          const next = new URL(r.headers.get('location'), current).href;
          if (!isAllowedUrl(next, hosts)) { results.push({ url, status: r.status, ok: false, reason: 'Redirect leaves the exact-host allowlist', redirect: next }); return; }
          current = next; continue;
        }
        results.push({ url, final: current, status: r.status, ok: r.ok }); return;
      }
      results.push({ url, ok: false, reason: 'Redirect limit' });
    } catch (e) { results.push({ url, ok: false, reason: e.name }); }
  }));
}
results.sort((a, b) => a.url.localeCompare(b.url));
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/link-check.json', JSON.stringify({ checked_at: new Date().toISOString(), results }, null, 2));
const failed = results.filter(r => !r.ok);
console.log(`${results.length} HEAD checks; ${failed.length} failures. HTTP success does not verify a government claim.`);
for (const r of failed) console.log(`${r.url}: ${r.status || r.reason}${r.redirect ? ` -> ${r.redirect}` : ''}`);
if (failed.length) process.exitCode = 1;
