import fs from 'node:fs';
import {parse as parseYaml} from 'yaml';
import {tokenizeSearch} from '../src/lib/search-core.mjs';

const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const wilayas=parseYaml(fs.readFileSync('data/wilayas.yaml','utf8'));
const categorySource=fs.readFileSync('src/data/categories.ts','utf8');
const categories=Object.fromEntries([...categorySource.matchAll(/\{id:'([^']+)',labelAr:'([^']*)',labelFr:'([^']*)'/g)].map(match=>[match[1],{ar:match[2],fr:match[3]}]));
// Keep the search index separate from Astro's public `/search/` route.
const root='dist/search-index';
fs.rmSync(root,{recursive:true,force:true});fs.mkdirSync(root,{recursive:true});
const shards=new Map(),metadata={},documents=apps.map(app=>app.id),documentIndex=new Map(documents.map((id,index)=>[id,index]));
const FIELD_CODE={name:0,tagline:1,category:2,wilaya:3,description:4};
const initials=token=>Array.from(token)[0]??'';
const shardName=initial=>initial.codePointAt(0).toString(16).padStart(4,'0')+'.json';
const getShard=initial=>{
  let shard=shards.get(initial);if(!shard)shards.set(initial,shard={tokens:new Map()});return shard;
};
const addPosting=(token,docIndex,field)=>{
  const first=initials(token);if(!first)return;
  const shard=getShard(first),postings=shard.tokens.get(token)??new Map();
  postings.set(`${docIndex}:${FIELD_CODE[field]}`,[docIndex,FIELD_CODE[field]]);shard.tokens.set(token,postings);
};
const indexedTokens=new Set();
for(const wilaya of wilayas){
  const code=Number(wilaya.code);
  const values=[...tokenizeSearch(wilaya.name_ar),...tokenizeSearch(wilaya.name_fr),String(wilaya.code).padStart(2,'0'),String(code)];
  for(const token of new Set(values)){addPosting(token,-code,'wilaya');indexedTokens.add(token);}
}
for(const app of apps){
  const docIndex=documentIndex.get(app.id);
  const category=categories[app.category]??{ar:app.category,fr:app.category};
  const fields={
    name:[app.nameAr,app.nameFr],
    tagline:[app.taglineAr,app.taglineFr],
    category:[app.category,category.ar,category.fr],
    description:[app.descriptionAr,app.descriptionFr],
  };
  const baridi=/baridi|baridimob/i.test(`${app.id} ${app.nameFr} ${app.nameAr}`)||/baridi/i.test(app.channels?.[0]?.url??'');
  const cnas=/\bcnas\b/i.test(`${app.id} ${app.nameFr} ${app.nameAr}`)||/cnas/i.test(app.channels?.[0]?.url??'');
  if(baridi)fields.name.push('بريد','بريدي','barid');
  if(cnas)fields.name.push('سيانس');
  for(const [field,values] of Object.entries(fields))for(const token of new Set(values.flatMap(tokenizeSearch))){
    addPosting(token,docIndex,field);indexedTokens.add(token);
  }
  metadata[app.id]={nameAr:app.nameAr,nameFr:app.nameFr,category:app.category,costFree:app.cost==='free'&&app.costVerified!==false,arabicFull:app.arabicSupport==='full'&&app.arabicSupportVerified!==false,coverage:app.coverage==='national'?'national':app.coverage,live:app.linkStatus==='live'};
}
const vocabulary=[...indexedTokens];
for(const [initial,shard] of shards){
  const tokens=Object.fromEntries([...shard.tokens].sort(([a],[b])=>a.localeCompare(b)).map(([token,entries])=>[token,[...entries.values()].flat()]));
  fs.writeFileSync(`${root}/${shardName(initial)}`,JSON.stringify({tokens}));
}
const manifest={version:4,documents,vocabulary,shards:Object.fromEntries([...shards.keys()].sort().map(initial=>[initial,shardName(initial)])),records:metadata};
fs.writeFileSync(`${root}/manifest.json`,JSON.stringify(manifest));
const total=fs.readdirSync(root).reduce((sum,file)=>sum+fs.statSync(`${root}/${file}`).size,0);
console.log(`Search index: ${apps.length} records, ${shards.size} lazy token shards, ${total} bytes raw.`);
