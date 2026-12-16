import fs from 'node:fs';
import { createIndex, close } from 'pagefind';
import { loadContent } from '../src/lib/content.mjs';
const { published } = loadContent();
const { index } = await createIndex();
if (!index) throw new Error('Pagefind index unavailable');
// One record includes both translations so both languages work on either interface.
for (const s of published) {
  const content = Object.values(s.i18n).flatMap(t => [t.title, t.summary, t.who, ...t.requirements, ...t.steps]).join('\n');
  const { errors } = await index.addCustomRecord({ url: `/services/${s.id}/`, content, language: 'ar', meta: { id: s.id, title: s.i18n.ar.title } });
  if (errors.length) throw new Error(errors.join('\n'));
}
const result = await index.writeFiles({ outputPath: 'dist/pagefind' });
if (result.errors.length) throw new Error(result.errors.join('\n'));
await close();
const routes = [];
function walk(dir) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = `${dir}/${e.name}`; if (e.isDirectory()) walk(p); else if (e.name === 'index.html') routes.push(p.replace(/^dist/, '').replace(/index\.html$/, '')); } }
walk('dist');
// Cloudflare Pages selects the nearest 404.html for an unknown nested route.
fs.copyFileSync('dist/fr/404/index.html', 'dist/fr/404.html');
fs.mkdirSync('dist/data', { recursive: true });
fs.copyFileSync('data/wilayas-69.geojson', 'dist/data/wilayas-69.geojson');
fs.mkdirSync('worker', { recursive: true });
fs.writeFileSync('worker/catalog.json', JSON.stringify({ serviceIds: published.map(s => s.id), routes }, null, 2) + '\n');
console.log(`Pagefind: ${published.length} bilingual records; report catalog: ${routes.length} routes.`);
