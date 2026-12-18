import fs from 'node:fs';
import {hostOf,officialHosts,seedChannels,normalise,rejection,request,documentInfo,titleSimilarity} from './lib/discovery.mjs';
import {coverage} from './candidates.mjs';
import {renderedSource,closeSourceBrowser} from './lib/browser-source.mjs';
const candidates=JSON.parse(fs.readFileSync('data/candidates.json','utf8'));
const discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8'));
const seeds=JSON.parse(fs.readFileSync('data/seed-editorial.json','utf8'));
const editorial=fs.existsSync('data/editorial.json')?JSON.parse(fs.readFileSync('data/editorial.json','utf8')):{};
const publish=process.argv.includes('--publish');
const receiptFile='data/verification.json';
const receipts=fs.existsSync(receiptFile)?JSON.parse(fs.readFileSync(receiptFile,'utf8')):{};
fs.mkdirSync('artifacts/discovery/targets',{recursive:true});
let nextStart=0,position=0;
if(!publish)await Promise.all(Array.from({length:6},async()=>{while(position<candidates.length){
  const c=candidates[position++];if(receipts[c.key]&&!process.argv.includes('--refresh'))continue;
  const start=Math.max(Date.now(),nextStart);nextStart=start+300;await new Promise(r=>setTimeout(r,Math.max(0,start-Date.now())));
  let response=await request(c.url,{accept:u=>!rejection(u)});
  if(response.error&&officialHosts.has(hostOf(c.url))){const browser=await renderedSource(c.url);if(browser.status===200)response=browser;}
  const {bytes,...r}=response;
  if(bytes&&r.status===200&&/html/.test(r.contentType)){r.document=documentInfo(bytes.toString('utf8'),r.finalUrl);delete r.document.links;await fs.promises.writeFile(`artifacts/discovery/targets/${r.sha256}.html`,bytes);}
  receipts[c.key]=r;
  if(position%25===0){fs.writeFileSync(receiptFile,JSON.stringify(receipts,null,2)+'\n');console.log(`Verified ${position}/${candidates.length}`);}
}}));
fs.writeFileSync(receiptFile,JSON.stringify(receipts,null,2)+'\n');
await closeSourceBrowser();
const accepted=[],seenTitles=new Map();
for(const c of candidates){
  const evidence=discovery.links.find(l=>l.url===c.url&&l.parent===c.parent&&l.parentSha256===c.parentSha256);
  const parent=discovery.pages.find(p=>p.finalUrl===c.parent&&p.sha256===c.parentSha256&&p.status===200);
  const r=receipts[c.key];c.reason=null;c.published=false;
  if(!seedChannels.has(c.url)&&(!evidence||!parent||!officialHosts.has(hostOf(c.parent))))c.reason='missing-official-provenance';
  else if(rejection(c.url))c.reason=rejection(c.url);
  else if(!c.url.startsWith('https:'))c.reason='insecure-url';
  else if(!r)c.reason='pending-verification';
  else if(r.error)c.reason=r.error;
  else if(r.status!==200)c.reason=`http-${r.status}`;
  else if(!r.document?.title)c.reason='no-html-title';
  else if(rejection(r.finalUrl))c.reason='redirect-outside-scope';
  else if(![r.finalUrl,...r.redirects].every(url=>url.startsWith('https:')))c.reason='insecure-redirect';
  if(c.reason)continue;
  c.title=r.document.title;c.verifiedUrl=r.finalUrl;c.verifiedAt=r.fetchedAt;
  // A store title and a ministry news title are not interchangeable products.
  const sibling=(seenTitles.get(hostOf(r.finalUrl))??[]).find(other=>titleSimilarity(other.title,c.title)>.9);
  if(sibling){c.reason='duplicate-title';c.duplicateOf=sibling.key;continue;}
  seenTitles.set(hostOf(r.finalUrl),[...(seenTitles.get(hostOf(r.finalUrl))??[]),c]);accepted.push(c);
}
const apps=[],used=new Set();
for(const seed of seeds){
  const channels=[];
  for(const ch of seed.channels){const c=accepted.find(c=>c.key===normalise(ch.url)||normalise(c.verifiedUrl)===normalise(ch.url));if(c){channels.push({...ch,url:c.url,primary:false});used.add(c.key);}}
  if(seed.id==='baridimob')for(const c of accepted.filter(c=>seedChannels.get(c.url)===seed.id)){if(!channels.some(ch=>normalise(ch.url)===normalise(c.url))){channels.push({kind:hostOf(c.url)==='play.google.com'?'android':'ios',url:c.url,primary:false});used.add(c.key);}}
  if(!channels.length)continue;
  channels.sort((a,b)=>['android','ios','web','ussd','office'].indexOf(a.kind)-['android','ios','web','ussd','office'].indexOf(b.kind));channels[0].primary=true;
  const observations=channels.map(ch=>receipts[normalise(ch.url)]).filter(Boolean);
  const clean=text=>text?.split(/(?<=[.!؟])\s+/).filter(s=>!/sans paiement|دون دفع|لم يُفحص|n’a pas été examiné/i.test(s)).join(' ');
  apps.push({...seed,channels,platforms:[...new Set(channels.map(c=>c.kind))],category:seed.category==='market'?'business':['safety','reference'].includes(seed.category)?'uncategorised':seed.category,descriptionAr:clean(seed.descriptionAr),descriptionFr:clean(seed.descriptionFr),lastChecked:observations.map(r=>r.fetchedAt.slice(0,10)).sort().at(-1),sources:channels.map(c=>c.url),linkStatus:'live',costVerified:false,arabicSupportVerified:false,editorialStatus:'auto'});
}
const groups=new Map();
for(const c of accepted){if(used.has(c.key))continue;
  const e=editorial[c.key];
  if(!e){c.reason='bilingual-editorial-pending';continue;}
  if(e.reject){c.reason=e.reject;continue;}
  const group=groups.get(e.mergeId??e.id)??{editorial:e,candidates:[]};group.candidates.push(c);groups.set(e.mergeId??e.id,group);
}
for(const {editorial:e,candidates:groupCandidates} of groups.values()){
  const id=e.id;if(!/^[a-z0-9-]+$/.test(id)||apps.some(a=>a.id===id))throw Error('Duplicate/invalid product ID '+id);
  const channels=[];for(const c of groupCandidates){const kind=e.platforms?.[0]??(['play.google.com','apps.apple.com'].includes(hostOf(c.url))?(hostOf(c.url)==='play.google.com'?'android':'ios'):'web');if(!channels.some(ch=>normalise(ch.url)===normalise(c.url)))channels.push({kind,url:c.url,primary:false});used.add(c.key);}
  channels.sort((a,b)=>['android','ios','web','ussd','office'].indexOf(a.kind)-['android','ios','web','ussd','office'].indexOf(b.kind));channels[0].primary=true;
  const observations=groupCandidates.map(c=>receipts[c.key]).filter(Boolean);
  apps.push({id,nameAr:e.nameAr,nameFr:e.nameFr,taglineAr:e.taglineAr,taglineFr:e.taglineFr,descriptionAr:e.descriptionAr,descriptionFr:e.descriptionFr,whoAr:e.whoAr,whoFr:e.whoFr,howToStartAr:e.howToStartAr,howToStartFr:e.howToStartFr,category:e.category,owner:e.owner,coverage:'national',coverageVerified:false,platforms:[...new Set(channels.map(c=>c.kind))],cost:'free',costScope:'public-entry-page',costVerified:false,arabicSupport:'partial',arabicSupportVerified:false,channels,editorialStatus:'reviewed',icon:{src:`/icons/${id}-64.webp`,credit:'Mihwar DZ — monogram',sourceUrl:null},lastChecked:observations.map(r=>r.fetchedAt.slice(0,10)).sort().at(-1),sources:channels.map(c=>c.url),linkStatus:'live'});
}
for(const c of accepted)if(used.has(c.key)){c.reason=null;c.published=true;}else c.published=false;
for(const a of apps)if(a.related)a.related=a.related.filter(id=>apps.some(p=>p.id===id));
fs.writeFileSync('data/candidates.json',JSON.stringify(candidates,null,2)+'\n');
if(publish){
  // Hosts enter the service tier only through successful, provenance-backed GETs.
  const additions=new Set(apps.flatMap(a=>a.channels.flatMap(ch=>[hostOf(ch.url),...receipts[normalise(ch.url)].redirects.map(hostOf)])));
  let allow=fs.readFileSync('data/urls.allowlist.txt','utf8');const lines=new Set(allow.split(/\r?\n/));allow=allow.replace('[service]','[service]\n'+[...additions].filter(h=>!lines.has(h)).sort().join('\n'));fs.writeFileSync('data/urls.allowlist.txt',allow);
  const oldIcons=fs.existsSync('data/icons.json')?JSON.parse(fs.readFileSync('data/icons.json','utf8')):{};
  for(const a of apps)if(oldIcons[a.id])a.icon={src:oldIcons[a.id].src,credit:oldIcons[a.id].credit,sourceUrl:oldIcons[a.id].sourceUrl};
  fs.writeFileSync('content/apps.json',JSON.stringify(apps,null,2)+'\n');
}
coverage(candidates,apps);console.log(`${apps.length} publishable products; ${accepted.length} verified distinct targets; ${candidates.length} candidates. ${publish?'Catalogue written.':'Use --publish after editorial fill.'}`);
