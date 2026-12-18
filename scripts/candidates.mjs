import fs from 'node:fs';
import {normalise,categoryFor,sectors} from './lib/discovery.mjs';
const discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8'));
const previous=fs.existsSync('data/candidates.json')?JSON.parse(fs.readFileSync('data/candidates.json','utf8')):[];
const byKey=new Map(previous.map(c=>[c.key,c])),unique=new Map();
for(const link of discovery.links){const key=normalise(link.url);if(unique.has(key)){const c=unique.get(key);if(!c.parents.includes(link.parent))c.parents.push(link.parent);continue;}
  unique.set(key,{...byKey.get(key),...link,key,parents:[link.parent],category:categoryFor(link.url)});
}
const candidates=[...unique.values()];
// Titles here belong to the referring page, not the target. Title deduplication
// is applied only after GET supplies the target's own title (promote.mjs).
if(process.argv[1]?.endsWith('candidates.mjs'))fs.writeFileSync('data/candidates.json',JSON.stringify(candidates,null,2)+'\n');
export function coverage(rows,apps){
  const reasons={};for(const c of rows)if(c.reason)reasons[c.reason]=(reasons[c.reason]??0)+1;
  const published=new Set(apps.flatMap(a=>a.channels.map(c=>normalise(c.url))));
  const lines=['# Discovery coverage','',`Observed: ${discovery.completedAt}. ${apps.length} products published from ${rows.length} candidate URLs. Target: 250 products. URLs and products are distinct counts.`, '', '| Sector | Discovered URLs | Published products | Unpublished URLs |','|---|---:|---:|---:|'];
  for(const s of sectors){const all=rows.filter(c=>c.category===s),count=apps.filter(a=>a.category===s).length;lines.push(`| ${s} | ${all.length} | ${count} | ${all.filter(c=>!published.has(c.key)).length} |`);}
  lines.push('','## Blocking reasons','',...Object.entries(reasons).sort((a,b)=>b[1]-a[1]).map(([r,n])=>`- ${r}: ${n}`),'',`Crawler: ${discovery.pages.length}/400 pages, depth 2; ${discovery.pending} frontier entries remain. Failed or excluded pages are not evidence of missing services. Discovery is bounded by the ten owner-specified hosts; candidate GETs verify outbound targets without crawling them.`, '', 'Successful GETs establish public entry points only. Authenticated features, costs, interface languages and local availability are not established.');
  for(const s of sectors){lines.push('',`## ${s}: first 20 unpublished URLs`,'','| URL | Reason | Discovered on |','|---|---|---|');for(const c of rows.filter(c=>c.category===s&&!published.has(c.key)).slice(0,20))lines.push(`| ${c.url.replaceAll('|','%7C')} | ${c.reason??'pending-verification'} | ${c.parent.replaceAll('|','%7C')} |`);}
  fs.writeFileSync('docs/COVERAGE.md',lines.join('\n')+'\n');
}
if(process.argv[1]?.endsWith('candidates.mjs')){coverage(candidates,fs.existsSync('content/apps.json')?JSON.parse(fs.readFileSync('content/apps.json','utf8')).filter(a=>a.channels):[]);console.log(`${candidates.length} unique discovered URLs.`);}
