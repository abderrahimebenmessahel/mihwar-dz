import fs from 'node:fs';
import { parse, stringify } from 'yaml';
const report = JSON.parse(fs.readFileSync('artifacts/link-check.json', 'utf8'));
const failures = new Set(report.results.filter(r => !r.ok).map(r => r.url));
const affected = [];
for (const file of fs.readdirSync('content/services').filter(f => f.endsWith('.yaml'))) {
  const path = `content/services/${file}`;
  const s = parse(fs.readFileSync(path, 'utf8'));
  if (!failures.has(s.official_url)) continue;
  s.confidence = 'medium';
  s.notes += ` HEAD check failed on ${report.checked_at}; medium confidence follows brief section 6.4 and does not verify editorial claims. Status remains draft.`;
  fs.writeFileSync(path, stringify(s));
  affected.push(s.id);
}
fs.appendFileSync('docs/CHANGELOG.md', `\n## ${report.checked_at} — HEAD audit\n\n${report.results.length} bounded HEAD checks; ${failures.size} failed or redirected outside the exact allowlist. No seed was removed. A failed HEAD is not proof that a service does not exist.\n\nKept as drafts and set confidence to medium as requested: ${affected.join(', ')}.\n\n` + report.results.filter(r => !r.ok).map(r => `- ${r.url}: ${r.status || r.reason}${r.redirect ? `; redirect ${r.redirect}` : ''}`).join('\n') + '\n');
console.log(`Recorded ${affected.length} affected seed records without promoting any draft.`);
