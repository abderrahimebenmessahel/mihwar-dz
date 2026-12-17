import fs from 'node:fs';
export function readTiers() {
 const tiers={service:new Set(),attribution:new Set(),evidence:new Set(),feedback:new Set()};let tier;
 for(const line of fs.readFileSync('data/urls.allowlist.txt','utf8').split(/\r?\n/).map(s=>s.trim())) {
  if(line.startsWith('[')) tier=line.slice(1,-1);
  else if(line&&!line.startsWith('#')) tiers[tier].add(line.toLowerCase().replace(/^www\./,''));
 }return tiers;
}
export function allowed(raw,tier,tiers=readTiers()) {
 try {const url=new URL(raw);return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&!!tiers[tier]?.has(url.hostname.toLowerCase().replace(/^www\./,''))&&(tier!=='feedback'||url.pathname==='/abderrahimebenmessahel/mihwar-dz/issues/new');}catch{return false;}
}
