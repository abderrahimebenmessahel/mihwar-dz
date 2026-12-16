import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const shipped = fs.existsSync('artifacts/client-modules.json') ? JSON.parse(fs.readFileSync('artifacts/client-modules.json', 'utf8')).packages : [];
const permissive = /^(MIT|Apache-2\.0|ISC|OFL-1\.1|BSD-2-Clause|BSD-3-Clause|0BSD|CC0-1\.0|MPL-2\.0)$/;
// Generated code belongs to this MIT project. Font and generated search/worker assets
// retain their upstream licence and a served licence notice.
for (const name of ['@fontsource/noto-sans', '@fontsource/noto-sans-arabic']) { const p = require(`${name}/package.json`); shipped.push({ name, version: p.version, license: p.license }); }
const noticeFiles = [];
for (const p of shipped) {
  const root = p.root || path.dirname(require.resolve(`${p.name}/package.json`));
  const name = fs.readdirSync(root).find(f => /^LICEN[CS]E/i.test(f));
  if (!name && p.name === '@react-three/fiber' && p.version === '9.8.2') {
    // npm omitted LICENSE; retained verbatim from upstream tag v9.8.2/LICENSE.
    noticeFiles.push(['vendor/licences/react-three-fiber-9.8.2.txt', '@react-three-fiber.txt']);
    continue;
  }
  if (!name) throw new Error(`Client licence notice missing: ${p.name}`);
  noticeFiles.push([path.join(root, name), `${p.name.replaceAll('/', '-')}.txt`]);
}
if (fs.existsSync('dist/pagefind')) {
  const root = 'node_modules/pagefind'; const p = JSON.parse(fs.readFileSync(`${root}/package.json`, 'utf8'));
  shipped.push({ name: p.name, version: p.version, license: p.license });
  const file = fs.readdirSync(root).find(f => /^LICEN[CS]E/i.test(f));
  if (!file) throw new Error('Pagefind licence missing');
  noticeFiles.push([`${root}/${file}`, 'pagefind.txt']);
}
if (fs.existsSync('dist/sw.js')) {
  const workboxRequire = createRequire(require.resolve('workbox-build/package.json'));
  // These packages generate the runtime routes, precache and expiry logic used above.
  for (const name of ['workbox-core', 'workbox-precaching', 'workbox-routing', 'workbox-strategies', 'workbox-cacheable-response', 'workbox-expiration']) {
    const file = workboxRequire.resolve(`${name}/package.json`); const p = JSON.parse(fs.readFileSync(file, 'utf8'));
    shipped.push({ name, version: p.version, license: p.license });
    noticeFiles.push([path.join(path.dirname(file), 'LICENSE'), `${name}.txt`]);
  }
  const expirationRequire = createRequire(workboxRequire.resolve('workbox-expiration/package.json'));
  let dir = path.dirname(expirationRequire.resolve('idb'));
  while (!fs.existsSync(path.join(dir, 'package.json'))) { const parent = path.dirname(dir); if (parent === dir) throw new Error('idb manifest missing'); dir = parent; }
  const file = path.join(dir, 'package.json'); const p = JSON.parse(fs.readFileSync(file, 'utf8'));
  shipped.push({ name: p.name, version: p.version, license: p.license });
  noticeFiles.push([path.join(path.dirname(file), 'LICENSE'), 'idb.txt']);
}
const command = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const data = JSON.parse(execFileSync(command, ['licenses', 'list', '--json'], { encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 20 * 1024 * 1024 }));
const rows = Object.entries(data).flatMap(([license, packages]) => packages.map(p => ({ name: p.name, version: p.versions.join(', '), license, shipped: shipped.some(s => s.name === p.name) })));
for (const p of shipped) if (!rows.some(r => r.name === p.name)) rows.push({ ...p, shipped: true });
const denied = shipped.filter(p => !permissive.test(p.license));
if (denied.length) throw new Error(`Non-permissive browser dependency: ${denied.map(p => `${p.name}: ${p.license}`).join(', ')}`);
const table = rows.sort((a, b) => a.name.localeCompare(b.name)).map(p => `| ${p.name} | ${p.version} | ${p.license} | ${p.shipped} | ${p.shipped ? 'Browser asset / client import; licence retained' : 'Build, test or tooling only; absent from client import graph'} |`).join('\n');
fs.writeFileSync('docs/LICENCES.md', '# Distribution licence audit\n\nScope: files served from dist/ and packages imported into browser code; build/test/tooling dependencies are exempt under Amendment 2.\n\nClient imports are collected from Vite chunk module IDs; local fonts, Pagefind and Workbox output are additionally included. Project HTML, CSS, SVG and scripts are MIT; original editorial text is CC BY 4.0; geodata is ODbL.\n\n| Package | Version | Licence | Shipped? | Rationale |\n| --- | --- | --- | --- | --- |\n' + table + '\n');
fs.mkdirSync('dist/licences', { recursive: true });
fs.copyFileSync('LICENSE', 'dist/licences/MIT.txt');
for (const [source, name] of noticeFiles) {
  if (fs.statSync(source).isDirectory()) fs.cpSync(source, `dist/licences/${name.replace(/\.txt$/, '')}`, { recursive: true });
  else fs.copyFileSync(source, `dist/licences/${name}`);
}
for (const name of ['noto-sans', 'noto-sans-arabic']) {
  const root = `node_modules/@fontsource/${name}`;
  const file = fs.readdirSync(root).find(f => /^LICENSE/i.test(f));
  if (!file) throw new Error(`Font licence missing: ${name}`);
  fs.copyFileSync(`${root}/${file}`, `dist/licences/${name}.txt`);
}
console.log(`Browser distribution licence audit passed (${shipped.length} shipped package entries).`);
