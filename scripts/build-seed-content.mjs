import fs from 'node:fs';
import {seeds,receiptKey,seedCoverage} from './lib/seed-catalogue.mjs';
import {orderedChannels} from '../src/lib/product-order.mjs';

const [header,...editorialLines]=fs.readFileSync('data/seed-editorial.tsv','utf8').trim().split(/\r?\n/);
const columns=header.split('\t');
const editorial=new Map(editorialLines.map(line=>{const values=line.split('\t');if(values.length!==columns.length)throw Error(`Invalid editorial row: ${values[0]}`);const row=Object.fromEntries(columns.map((column,index)=>[column,values[index]]));return [row.id,row];}));
const receipts=JSON.parse(fs.readFileSync('data/seed-receipts.json','utf8'));
const resolution=JSON.parse(fs.readFileSync('data/seed-channel-resolution.json','utf8'));
const icons=fs.existsSync('data/icons.json')?JSON.parse(fs.readFileSync('data/icons.json','utf8')):{};
const rows=seeds(),byId=new Map(Object.entries(resolution.resolved??{}));
const receiptFor=url=>receipts[receiptKey(url)];
const dateFor=urls=>urls.map(url=>receiptFor(url)?.fetchedAt).filter(Boolean).sort().at(-1)?.slice(0,10)??'';
const unique=values=>[...new Set(values.filter(Boolean))];
const icon=id=>{const saved=icons[id];return {src:`/icons/${id}-64.webp`,credit:saved?.credit??'Mihwar DZ — monogram',sourceUrl:saved?.sourceUrl??null};};
const published=[],failures=[];
for(const [editorialRank,seed] of rows.entries()){
  const resolved=byId.get(seed.id);if(!resolved)throw Error(`Missing resolution ${seed.id}`);
  const appOnly=seed.url.startsWith('play:');
  if(appOnly&&resolved.failures.length){failures.push({id:seed.id,failures:resolved.failures});continue;}
  let channels=resolved.channels.map(channel=>channel.kind==='ussd'?{kind:'ussd',code:channel.code,primary:false}:{kind:channel.kind,url:channel.url,primary:false});
  const entryUrl=resolved.entryUrl??channels.find(channel=>channel.kind!=='ussd')?.url;
  if(!entryUrl)throw Error(`No entry URL ${seed.id}`);
  if(!channels.length&&/^https:\/\//.test(entryUrl))channels.push({kind:'web',url:entryUrl,primary:false});
  channels=orderedChannels(channels);
  const first=channels[0];
  const sourceUrls=unique([...( /^https:\/\//.test(seed.url)?[seed.url]:[]),entryUrl,...channels.map(channel=>channel.url)]);
  const copy=editorial.get(seed.id);if(!copy)throw Error(`Missing bilingual editorial ${seed.id}`);
  const checked=dateFor(sourceUrls);if(!checked)throw Error(`No observed date ${seed.id}`);
  const titleAr=seed.nameAr,titleFr=seed.nameFr;
  published.push({
    id:seed.id,nameAr:titleAr,nameFr:titleFr,editorialRank,
    taglineAr:copy.topicAr,taglineFr:copy.topicFr,
    descriptionAr:`${copy.actionAr}. راجع القناة الرسمية للاطلاع على التفاصيل التي يعرضها الناشر.`,
    descriptionFr:`${copy.actionFr}. Consultez le canal officiel pour les détails présentés par l’éditeur.`,
    whoAr:`تخاطب هذه الصفحة ${copy.audienceAr}.`,whoFr:`Cette page s’adresse ${copy.audienceFr.replace(/^les /,'aux ').replace(/ et les /g,' et aux ')}.`,
    howToStartAr:seed.id==='arkami'?'أدخل الرمز *254# في لوحة الاتصال بهاتفك واتبع التعليمات المعروضة.':seed.id==='idjraati'?'افتح موقع الوزارة المدرج للاطلاع على معلومات التطبيق؛ لم يُحسم رابط متجر مطابق.':`افتح ${first.kind==='web'?'الموقع الرسمي':'صفحة التطبيق في المتجر'} من الرابط المدرج واتبع التعليمات التي يعرضها الناشر.`,
    howToStartFr:seed.id==='arkami'?'Saisissez le code *254# sur le clavier d’appel de votre téléphone et suivez les indications affichées.':seed.id==='idjraati'?'Ouvrez le site du ministère indiqué pour rechercher les informations sur l’application ; aucune fiche exacte en boutique n’a été résolue.':`Ouvrez ${first.kind==='web'?'le site officiel':'la fiche de l’application en boutique'} par le lien indiqué et suivez les indications de l’éditeur.`,
    category:seed.category,owner:seed.owner,scope:seed.scope,coverage:seedCoverage(seed.scope),platforms:seed.platforms,cost:'free',costScope:'public-entry-page',costVerified:false,arabicSupport:'partial',arabicSupportVerified:false,
    channels,icon:icon(seed.id),editorialStatus:'reviewed',editorialBasis:'seed-owner',lastChecked:checked,sources:[`seed:${seed.id}`,...sourceUrls],linkStatus:receiptFor(entryUrl)?.status>=200&&receiptFor(entryUrl)?.status<300?'live':'unknown',
    seedUrl:seed.url,entryUrl,seedOwner:seed.owner,seedScope:seed.scope,coverageVerified:true,ownerVerified:true,
  });
}
fs.writeFileSync('content/apps.json',JSON.stringify(published,null,2)+'\n');
fs.writeFileSync('data/seed-publish-report.json',JSON.stringify({seedRows:rows.length,published:published.length,appOnlyFailures:resolution.appOnlyFailures??[],nonAppFailures:[...(resolution.nonAppFailures??[]),...failures],failures},null,2)+'\n');
console.log(JSON.stringify({seedRows:rows.length,published:published.length,appOnlyFailures:resolution.appOnlyFailures?.length??0,nonAppFailures:(resolution.nonAppFailures?.length??0)+failures.length},null,2));
