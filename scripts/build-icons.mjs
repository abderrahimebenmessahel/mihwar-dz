import fs from 'node:fs';
import sharp from 'sharp';
const publishedIds=new Set(JSON.parse(fs.readFileSync('content/apps.json','utf8')).map(app=>app.id));
// Frozen visual fixtures still reference their original product icons.
const fixtureIds=[...fs.readFileSync('design/fixtures/apps.fixture.ts','utf8').matchAll(/\bid:\s*['"]([^'"]+)['"]/g)].map(match=>match[1]);
for(const id of fixtureIds)publishedIds.add(id);
for(const file of fs.readdirSync('public/icons')){
 const match=file.match(/^(.+)-(64|128)\.webp$/);
 if(match&&!publishedIds.has(match[1]))fs.rmSync(`public/icons/${file}`);
}
// Exact mark from the design's MihwarLogoMark, on the canvas colour.
const mark=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect width="36" height="36" fill="#080416"/><defs><linearGradient id="mihwar-logo-grad" x1="6" y1="4" x2="30" y2="32" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#DDD6FE"/><stop offset="55%" stop-color="#8B5CF6"/><stop offset="100%" stop-color="#5B21B6"/></linearGradient></defs><polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill="url(#mihwar-logo-grad)" fill-opacity="0.22" stroke="url(#mihwar-logo-grad)" stroke-width="1.6"/><circle cx="18" cy="18" r="3" fill="#FFFFFF"/><path d="M18 18L11.5 12.5M18 18L24.5 12.5M18 18L18 26.5" stroke="#DDD6FE" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/><circle cx="11.5" cy="12.5" r="1.5" fill="#C4B5FD"/><circle cx="24.5" cy="12.5" r="1.5" fill="#C4B5FD"/><circle cx="18" cy="26.5" r="1.5" fill="#C4B5FD"/></svg>`;
fs.mkdirSync('public/icons',{recursive:true});fs.writeFileSync('public/favicon.svg',mark);
for(const size of [192,512])await sharp(Buffer.from(mark)).resize(size,size).png().toFile(`public/icons/icon-${size}.png`);
for(const lang of ['ar','fr'])fs.writeFileSync(`public/manifest${lang==='fr'?'-fr':''}.webmanifest`,JSON.stringify({id:'/',name:lang==='ar'?'مِحور — دليل المنتجات الرقمية':'Mihwar — Répertoire numérique',short_name:lang==='ar'?'مِحور':'Mihwar',lang,dir:lang==='ar'?'rtl':'ltr',start_url:lang==='ar'?'/':'/fr/',scope:'/',display:'standalone',background_color:'#080416',theme_color:'#080416',icons:[192,512].map(size=>({src:`/icons/icon-${size}.png`,sizes:`${size}x${size}`,type:'image/png',purpose:'any'}))},null,2));
