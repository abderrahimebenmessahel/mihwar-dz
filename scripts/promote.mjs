import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {parse as yaml} from 'yaml';
import {normalise,hostOf,rejection,categoryFor,sectors} from './lib/discovery.mjs';
import {platformRequest} from './lib/platform-fetch.mjs';
import {generateEditorial,isBoilerplate} from './lib/platform-editorial.mjs';
export function readSplits(){return yaml(fs.readFileSync('data/platform-splits.yaml','utf8'));}
function routeKey(url){const params=new URLSearchParams(url.search);params.sort();return url.pathname+(params.size?'?'+params.toString():'');}
export function platformKey(raw,splits=readSplits()){
  const url=new URL(raw),host=hostOf(raw);
  const prefix=(splits[host]??[]).find(prefix=>{
    // Store listings with query-based IDs are exact route splits; query order is immaterial.
    if(prefix.includes('?'))return routeKey(url)===routeKey(new URL(prefix,'https://split.invalid'));
    return url.pathname===prefix||url.pathname.startsWith(prefix.replace(/\/$/,'')+'/');
  });
  return prefix?host+'/'+prefix.replace(/^\//,''):host;
}
export function noteUnverifiedCoverage(text,lang){
  const note=lang==='ar'?'؛ لم يُتحقق من التوفر الجغرافي، والتصنيف الوطني مخصص للفهرسة فقط':' ; la disponibilité géographique n’a pas été vérifiée et la mention nationale sert uniquement au classement';
  if(text.includes(note.trim()))return text;
  const ending=text.match(/[.!؟]\s*$/)?.[0]??'.';
  return `${text.slice(0,-ending.length)}${note}${ending}`;
}
export const allPages=discovery=>[...(discovery.legacy?.pages??[]),...discovery.pages];
export function entryStatus(receipt,key,splits=readSplits()){
  return receipt?.status===200&&receipt.document?.title&&!isBoilerplate(receipt.document)&&!receipt.error&&receipt.tls!=='invalid'&&platformKey(receipt.finalUrl,splits)===key?'live':'unknown';
}
export function platformsFrom(discovery,splits=readSplits()){
  const pages=allPages(discovery),directoryUrls=new Set((discovery.directories??[]).map(normalise));
  for(const url of discovery.startedFrom??[])directoryUrls.add(normalise(url));
  for(const page of pages)if(page.directory)directoryUrls.add(normalise(page.finalUrl??page.url));
  const links=[...(discovery.legacy?.links??[]),...discovery.links].sort((a,b)=>(a.discoveredAt??'').localeCompare(b.discoveredAt??'')||a.parent.localeCompare(b.parent)||a.url.localeCompare(b.url));
  const linksByParent=new Map();for(const link of links){const key=normalise(link.parent);if(!linksByParent.has(key))linksByParent.set(key,[]);linksByParent.get(key).push(link);}
  const proofPages=new Map(pages.filter(page=>page.status===200&&page.sha256).map(page=>[`${normalise(page.finalUrl)}\n${page.sha256}`,page]));
  const parentIsDirectory=parent=>directoryUrls.has(normalise(parent))||(linksByParent.get(normalise(parent))??[]).filter(link=>hostOf(link.url)!==hostOf(parent)).length>=15;
  const platforms=new Map();
  for(const link of links){
    if(rejection(link.url)||!parentIsDirectory(link.parent))continue;const key=platformKey(link.url,splits);
    if(hostOf(link.url)===hostOf(link.parent)&&key===hostOf(link.parent))continue;
    if(directoryUrls.has(normalise(link.url)))continue;
    if(['play.google.com','apps.apple.com'].includes(hostOf(link.url))&&key===hostOf(link.url))continue;
    const proof=proofPages.get(`${normalise(link.parent)}\n${link.parentSha256}`);
    if(!proof)continue;
     let p=platforms.get(key);if(!p){const directCategory=categoryFor(link.url);p={key,evidenceUrl:link.parent,evidenceSha256:link.parentSha256,discoveredUrl:link.url,discoveredAt:link.discoveredAt,anchor:link.anchor,category:directCategory==='uncategorised'?categoryFor(link.parent):directCategory,urls:[]};platforms.set(key,p);}
    if(!p.urls.includes(link.url))p.urls.push(link.url);
  }
  return [...platforms.values()].sort((a,b)=>a.key.localeCompare(b.key));
}
export function chooseEntry(platform,receipts,splits=readSplits()){
  const rows=Object.values(receipts).filter(r=>platformKey(r.requested,splits)===platform.key&&r.status===200&&r.document?.title&&!isBoilerplate(r.document)&&!r.error);
  rows.sort((a,b)=>{
    const root=r=>new URL(r.requested).pathname==='/'&&!new URL(r.requested).search;
    return Number(root(b))-Number(root(a))||new URL(a.requested).pathname.length-new URL(b.requested).pathname.length||a.requested.length-b.requested.length||a.requested.localeCompare(b.requested);
  });
  const receipt=rows[0]??receipts[normalise(platform.discoveredUrl)];
  let url=receipt?.requested??platform.discoveredUrl;
  if(url.startsWith('http:')&&receipt?.status===200&&!receipt.insecure&&receipt.finalUrl?.startsWith('https:')&&platformKey(receipt.finalUrl,splits)===platform.key)url=receipt.finalUrl;
  return {url,receipt};
}
function allowHosts(apps,receipts,discovery){
  const additions={service:new Set(),evidence:new Set()};
  const pages=[...(discovery.legacy?.pages??[]),...discovery.pages];
  for(const app of apps){const evidence=pages.find(page=>normalise(page.finalUrl??page.url??page.requested)===normalise(app.evidenceUrl)&&page.sha256===app.evidenceSha256);for(const url of [app.evidenceUrl,evidence?.requested,evidence?.finalUrl,...(evidence?.redirects??[])].filter(Boolean))additions.evidence.add(hostOf(url));for(const channel of app.channels){const receipt=receipts[normalise(channel.url)];for(const url of [channel.url,receipt?.finalUrl,...(receipt?.redirects??[])].filter(Boolean))additions.service.add(hostOf(url));}}
  let text=fs.readFileSync('data/urls.allowlist.txt','utf8');
  for(const [tier,hosts] of Object.entries(additions)){
    const pattern=new RegExp('\\['+tier+'\\]([\\s\\S]*?)(?=\\n\\[|$)'),existing=text.match(pattern)?.[1]??'';
    const known=new Set(existing.split(/\r?\n/).map(line=>line.trim()));text=text.replace(pattern,match=>match.trimEnd()+'\n'+[...hosts].filter(host=>!known.has(host)).sort().join('\n')+'\n');
  }
  fs.writeFileSync('data/urls.allowlist.txt',text);
}
export function coverage(platforms,apps,discovery){
  const rawLinks=[...(discovery.legacy?.links??[]),...discovery.links,...(discovery.rawUrls??[]).map(url=>({url}))];
  const rows=['# Platform discovery coverage','',`Observed: ${discovery.completedAt}. Unit: a platform key, never a URL. ${platforms.length} discovered / ${apps.length} published / ${apps.filter(a=>a.evidenceUrl).length} with evidenceUrl. No numerical publication target.`, '', '| sector | platforms discovered | published | with evidenceUrl | unknown link | missing sectors |','|---|---:|---:|---:|---:|---|'];
  const directoryFor={documents:'https://services.interieur.gov.dz',utilities:'https://www.arpce.dz',education:'https://www.mesrs.dz',social:'https://www.mtess.gov.dz',housing:'https://bawabatic.dz',health:'https://bawabatic.dz',transport:'https://bawabatic.dz',business:'https://bawabatic.dz',money:'https://bawabatic.dz',work:'https://www.mtess.gov.dz',uncategorised:'the five supplied directory seeds'};
  for(const sector of sectors){const found=platforms.filter(p=>p.category===sector),published=apps.filter(a=>a.category===sector);const missing=!found.length?`No matching platform link captured from ${directoryFor[sector]}.`:'—';rows.push(`| ${sector} | ${found.length} | ${published.length} | ${published.filter(a=>a.evidenceUrl).length} | ${published.filter(a=>a.linkStatus==='unknown').length} | ${missing} |`);}
  rows.push('',`TLS-tolerant records: ${apps.filter(a=>a.tls==='invalid').length}. HTTP-only records: ${apps.filter(a=>a.insecure).length}. Directories are harvested and excluded from products. Store listings are channels; explicit listing identities are declared in platform-splits.yaml, not inferred from titles.`, '',`Crawl: ${discovery.pages.length}/${discovery.limits.pages} requests, 300ms between starts, directory → root → service depth; at most five internal pages per host. The legacy crawl is retained only as provenance.`, '', '## Platforms','', '| platform | entry URL | evidenceUrl | link | editorial |','|---|---|---|---|---|');
  for(const app of apps)rows.push(`| ${app.platformKey} | ${app.channels.find(c=>c.primary).url.replaceAll('|','%7C')} | ${app.evidenceUrl.replaceAll('|','%7C')} | ${app.linkStatus} | ${app.editorialStatus} |`);
  rows.push('', '## Appendix — raw crawl, not products','', '| sector | raw distinct URLs |','|---|---:|');
  for(const sector of sectors)rows.push(`| ${sector} | ${new Set(rawLinks.filter(link=>categoryFor(link.url)===sector).map(link=>normalise(link.url))).size} |`);
   rows.push('', 'Raw URL counts include navigation, news and organisation pages. They are not platform counts. Descriptive translations are automatic and marked; official names are preserved. Store listings are separate platforms only when an exact path is declared in platform-splits.yaml and a qualifying directory links to that listing. Directory-declared platforms with failed verification or unavailable titles remain unknown. A successful public fetch does not verify authenticated functions, costs, interface language or local availability.');
  fs.writeFileSync('docs/COVERAGE.md',rows.join('\n')+'\n');
}
export async function promote({dryRun=false,refresh=false,publish=false}={}){
  const discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8')),splits=readSplits();
  const platforms=platformsFrom(discovery,splits),old=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
  const receipts=JSON.parse(fs.readFileSync('data/verification.json','utf8'));
   for(const [key,receipt] of Object.entries(receipts))if(receipt.url&&normalise(receipt.url)!==key){if(receipt.finalUrl&&normalise(receipt.finalUrl)===key)receipt.url=receipt.finalUrl;else delete receipts[key];}
   for(const page of allPages(discovery))if(page.requested){const key=normalise(page.requested);if(!receipts[key]||receipts[key].fetchedAt<page.fetchedAt)receipts[key]={...page,document:page.document??(page.title?{title:page.title,description:page.description,paragraphs:page.paragraphs,headings:page.headings,lang:page.lang}:undefined)};if(page.status===200&&page.sha256&&page.finalUrl&&normalise(page.finalUrl)!==key&&!receipts[normalise(page.finalUrl)])receipts[normalise(page.finalUrl)]={...receipts[key],url:page.finalUrl,requested:page.finalUrl};}
   for(const receipt of Object.values(receipts)){if(receipt.finalUrl?.startsWith('http:')||receipt.redirects?.some(url=>url.startsWith('http:')))receipt.insecure=true;else delete receipt.insecure;}
  // Never mutate content, receipts, editorial or coverage during a dry run.
  if(dryRun){const rows=platforms.map(p=>{const entry=chooseEntry(p,receipts,splits);return {platform:p.key,name:entry.receipt?.document?.title||p.anchor||p.key,entryUrl:entry.url,evidenceUrl:p.evidenceUrl,sector:p.category,linkStatus:entryStatus(entry.receipt,p.key,splits)};});const sectorsFound=Object.fromEntries(sectors.map(sector=>[sector,rows.filter(row=>row.sector===sector).length]).filter(([,count])=>count));console.log(JSON.stringify({mode:'dry-run',platformsDiscovered:rows.length,expectedPublished:rows.length,withEvidenceUrl:rows.filter(row=>row.evidenceUrl).length,unknownLinks:rows.filter(row=>row.linkStatus==='unknown').length,sectors:sectorsFound,platforms:rows},null,2));console.log('No files written.');return platforms;}
   let nextStart=0,position=0,dirty=0;
   const save=()=>{const temporary=`data/verification.json.${process.pid}.tmp`;fs.writeFileSync(temporary,JSON.stringify(receipts,null,2)+'\n');fs.renameSync(temporary,'data/verification.json');dirty=0;};
  await Promise.all(Array.from({length:6},async()=>{while(position<platforms.length){const p=platforms[position++],first=new URL(p.discoveredUrl),urls=[];
    if(p.key===hostOf(first.href)){first.pathname='/';first.search='';first.hash='';urls.push(first.href);}
     urls.push(p.discoveredUrl,...[...p.urls].sort((a,b)=>new URL(a).pathname.length-new URL(b).pathname.length||a.length-b.length||a.localeCompare(b)).slice(0,5));
     for(const url of [...new Set(urls)]){const key=normalise(url);if(receipts[key]&&!refresh)continue;const start=Math.max(Date.now(),nextStart);nextStart=start+300;await new Promise(resolve=>setTimeout(resolve,Math.max(0,start-Date.now())));const {bytes,document,...receipt}=await platformRequest(url);receipts[key]={...receipt,document:document?{...document,links:undefined}:undefined};if(receipt.status===200&&receipt.finalUrl&&normalise(receipt.finalUrl)!==key&&!receipts[normalise(receipt.finalUrl)])receipts[normalise(receipt.finalUrl)]={...receipts[key],requested:receipt.finalUrl};if(receipt.status===200&&document?.title&&p.key===hostOf(url)&&new URL(url).pathname==='/')break;}
     if(++dirty>=25)save();console.log('Verified platform',p.key);
  }}));
  const apps=[],taken=new Set(),icons=fs.existsSync('data/icons.json')?JSON.parse(fs.readFileSync('data/icons.json','utf8')):{};
  for(const p of platforms.sort((a,b)=>a.key.localeCompare(b.key))){
    const selected=chooseEntry(p,receipts,splits);let {url,receipt:r}=selected;
    if(!r||r.status!==200||!r.document?.title){const candidates=[...new Set([url,...p.urls].filter(candidate=>platformKey(candidate,splits)===p.key).sort((a,b)=>new URL(a).pathname.length-new URL(b).pathname.length||a.length-b.length||a.localeCompare(b)))];for(const candidate of candidates){const observed=receipts[normalise(candidate)];if(observed?.status===200&&observed.document?.title){url=candidate;r=observed;break;}}}
     r=receipts[normalise(url)]??r;
     const ownStatus=entryStatus(r,p.key,splits);
     const previous=old.find(app=>app.channels.some(c=>platformKey(c.url,splits)===p.key||p.urls.includes(c.url)));
     let id=previous?.id??p.key.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase();if(taken.has(id))id=`${id}-${createHash('sha1').update(p.key).digest('hex').slice(0,8)}`;taken.add(id);
     const editorial=await generateEditorial(p,r?.document),kind=hostOf(url)==='play.google.com'?'android':hostOf(url)==='apps.apple.com'?'ios':'web';
     const insecure=Boolean(url.startsWith('http:')||r?.insecure||r?.finalUrl?.startsWith('http:')||r?.redirects?.some(target=>target.startsWith('http:')));
     const channel={kind,url,primary:true,...(r?.tls==='invalid'?{tls:'invalid'}:{}),...(insecure?{insecure:true}:{})};
     const channels=[channel];
     if(r&&!receipts[normalise(url)])receipts[normalise(url)]={...r,requested:url};
     const icon=icons[id],observedAt=receipts[normalise(url)]?.fetchedAt??r?.fetchedAt;if(!observedAt)throw Error(`No verification observation for ${p.key}`);
     const whoAr=`تخاطب هذه الصفحة من يبحث عن معلومات حول «${editorial.nameAr}».`,whoFr=`Cette page s’adresse aux personnes qui recherchent des informations sur « ${editorial.nameFr} ».`;
     const howToStartAr='افتح الرابط الأساسي للاطلاع على الصفحة العامة؛ لم تُتحقق الوظائف التي تتطلب تسجيل الدخول.',howToStartFr='Ouvrez le lien principal pour consulter la page publique ; les fonctions après connexion ne sont pas vérifiées.';
      apps.push({id,...editorial,descriptionAr:noteUnverifiedCoverage(editorial.descriptionAr,'ar'),descriptionFr:noteUnverifiedCoverage(editorial.descriptionFr,'fr'),whoAr,whoFr,howToStartAr,howToStartFr,platformKey:p.key,evidenceUrl:p.evidenceUrl,evidenceSha256:p.evidenceSha256,discoveredUrl:p.discoveredUrl,category:p.category,owner:'unknown',ownerVerified:false,coverage:'national',coverageVerified:false,platforms:[...new Set(channels.map(c=>c.kind))],cost:'free',costScope:'public-entry-page',costVerified:false,arabicSupport:'partial',arabicSupportVerified:false,channels,icon:icon?{src:icon.src,credit:icon.credit,sourceUrl:icon.sourceUrl}:{src:`/icons/${id}-64.webp`,credit:'Mihwar DZ - monogram',sourceUrl:null},lastChecked:observedAt.slice(0,10),sources:[...new Set([p.evidenceUrl,...channels.map(c=>c.url)])],linkStatus:ownStatus,...(channels.some(c=>c.tls==='invalid')?{tls:'invalid'}:{}),...(channels.some(c=>c.insecure)?{insecure:true}:{})});
  }
  save();fs.writeFileSync('data/platforms.json',JSON.stringify(platforms,null,2)+'\n');
   if(publish){allowHosts(apps,receipts,discovery);fs.writeFileSync('content/apps.json',JSON.stringify(apps,null,2)+'\n');}
  coverage(platforms,apps,discovery);console.log(`${platforms.length} platforms discovered; ${apps.length} publishable; ${apps.filter(a=>a.evidenceUrl).length} with evidenceUrl. ${publish?'Published.':'Use --publish to write the catalogue.'}`);return apps;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await promote({dryRun:process.argv.includes('--dry-run'),publish:process.argv.includes('--publish'),refresh:process.argv.includes('--refresh')});
