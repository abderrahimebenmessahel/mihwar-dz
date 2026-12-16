import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const run = (file, args) => execFileSync(file, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const report = JSON.parse(fs.readFileSync('artifacts/link-check.json', 'utf8'));
if (!report.weekly) throw new Error('Only weekly observations may be published');
run('git', ['config', 'user.name', 'github-actions[bot]']);
run('git', ['config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com']);
run('git', ['add', 'data/link-history.json', 'content/services', 'docs/LINK-REPORT.md']);
if (run('git', ['diff', '--cached', '--name-only']).trim()) {
  run('git', ['commit', '-m', 'chore: record weekly link availability observations']);
  run('git', ['pull', '--rebase', 'origin', 'main']);
  run('git', ['push', 'origin', 'HEAD:main']);
}
const failures = report.results.filter(r => ['unknown', 'broken'].includes(r.status));
const title = 'Weekly link observations needing review';
const existing = JSON.parse(run('gh', ['issue', 'list', '--state', 'open', '--search', `${title} in:title`, '--json', 'number,title'])).find(i => i.title === title);
if (failures.length) {
  // This file contains public service URLs and fixed status labels, never citizen input.
  const body = `Observed ${report.checked_at}. Unknown is not proof of failure; only two consecutive weekly 404/410 observations establish broken.\n\n| Tier | URL | Status | HTTP / reason |\n| --- | --- | --- | --- |\n${failures.map(r => `| ${r.tier} | ${r.url} | ${r.status} | ${r.http ?? r.reason} |`).join('\n')}\n\nEvidence levels and publication eligibility remain unchanged. See docs/LINK-REPORT.md for the full run.\n`;
  fs.writeFileSync('artifacts/link-issue.md', body);
  if (existing) run('gh', ['issue', 'edit', String(existing.number), '--body-file', 'artifacts/link-issue.md']);
  else run('gh', ['issue', 'create', '--title', title, '--body-file', 'artifacts/link-issue.md']);
}
