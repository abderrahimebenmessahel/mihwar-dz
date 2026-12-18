import fs from 'node:fs';
import path from 'node:path';
import { files } from './check-allowlist.mjs';
import sharp from 'sharp';
const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
fs.rmSync('dist/_redirects',{force:true});
if(apps.some(app=>app.id==='baridimob'))fs.writeFileSync('dist/_redirects','/app/baridiweb /app/baridimob/ 301\n/app/baridiweb/ /app/baridimob/ 301\n/fr/app/baridiweb /fr/app/baridimob/ 301\n/fr/app/baridiweb/ /fr/app/baridimob/ 301\n');
// Cloudflare Pages recognizes this file as the static error document.
fs.copyFileSync('dist/404/index.html','dist/404.html');
fs.copyFileSync('dist/fr/404/index.html','dist/fr/404.html');
const origin=process.env.SITE_URL||'https://mihwar-dz.pages.dev';
const routes=files('dist').filter(file=>file.endsWith('index.html')).map(file=>'/'+path.relative('dist',file).replaceAll(path.sep,'/').replace(/index.html$/,'')).filter(route=>!/(404|offline|__fixture)\//.test(route));
const xml=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(route=>`<url><loc>${xml(new URL(route,origin).href)}</loc></url>`).join('')+'</urlset>');
fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nDisallow: /__fixture/\nSitemap: ${new URL('/sitemap.xml',origin)}\n`);
fs.mkdirSync('dist/og',{recursive:true});
const labels={directory:['مِحور','Mihwar DZ'],documents:['الوثائق','Documents'],social:['الضمان الاجتماعي','Protection sociale'],work:['العمل','Emploi'],money:['المالية والبريد','Finances & Poste'],housing:['السكن','Habitat'],utilities:['الماء والاتصالات','Eau & Télécommunications'],education:['التعليم','Éducation'],safety:['الحماية','Protection'],reference:['المراجع','Références'],market:['التجارة','Commerce'],transport:['النقل','Transport']};
Object.assign(labels,{health:['الصحة','Santé'],business:['الأعمال','Entreprises'],uncategorised:['غير مصنف','Non classé']});
for(const [id,[ar,fr]] of Object.entries(labels)){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g"><stop stop-color="#4c1d95"/><stop offset="1" stop-color="#080416"/></radialGradient></defs><rect width="1200" height="630" fill="url(#g)"/><text x="600" y="210" text-anchor="middle" font-family="sans-serif" font-size="42" fill="#C4B5FD">Mihwar DZ · مِحور</text><text x="600" y="325" text-anchor="middle" font-family="sans-serif" font-size="68" fill="white">${xml(ar)}</text><text x="600" y="425" text-anchor="middle" font-family="sans-serif" font-size="48" fill="#E9D5FF">${xml(fr)}</text></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(`dist/og/${id}.png`);
}
console.log(`Metadata: ${routes.length} sitemap routes; ${apps.length} records.`);
