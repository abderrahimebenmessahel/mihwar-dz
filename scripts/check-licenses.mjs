import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const allowed = new Set(['MIT', 'Apache-2.0', 'ISC', 'OFL-1.1']);
// pnpm's structured audit covers transitive packages, not just declared dependencies.
const command = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const result = execFileSync(command, ['licenses', 'list', '--json'], { encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 20 * 1024 * 1024 });
const data = JSON.parse(result);
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/dependency-licenses.json', JSON.stringify(data, null, 2));
const rejected = Object.keys(data).filter(license => !allowed.has(license));
console.log(`Dependency licence groups outside the exact brief: ${rejected.join(', ') || 'none'}`);
if (rejected.length) process.exitCode = 1;
