import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {normalise,hostOf} from './lib/discovery.mjs';
import {platformKey,readSplits} from './promote.mjs';

export const PATH_SECTIONS=[
  'actualites?','news','agenda','evenements?','galerie','photos?','presse','communiques?',
  'mot-du','organigramme','activites?','annonces?','recrutement','concours','resultats?',
  'publications?','statistiques?','legislation','textes?','formations?','bibliotheques?',
  'laboratoires?','departements?','facultes?','instituts?',
];
export const ARABIC_REJECTIONS=['النشاطات','الأنشطة','آخر الأخبار','إعلان','مناقصة','كلمة','الهيكل التنظيمي','مكتب','اتصال','معرض الصور','نتائج','تشريع','دليل','نشاط'];
export const SECTION_LABELS=['accueil','home','présentation','contact','activités','actualités','organigramme','secrétariat','cabinet','inspection','structures','presse','publications','galerie','الرئيسية','اتصل بنا'];
export const PRODUCT_TERMS=['portail','plateforme','espace','service en ligne','services en ligne','téléservice','téléservices','application','applications','منصة','بوابة','فضاء','خدمة إلكترونية','تطبيق','تطبيقات'];
const HTML=/^(text\/html|application\/xhtml\+xml)(?:\s*;|$)/i;
const FILE=/\.(?:pdf|docx?|xlsx?|zip)(?:$|[?#])/i;
const MULTI_LABEL_SUFFIXES=['com.dz','org.dz','edu.dz','gov.dz','net.dz','asso.dz','police.dz','pro.dz'];
const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g,'').toLowerCase().replace(/[أإآٱ]/g,'ا').replace(/ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
const decode=value=>{try{return decodeURIComponent(value);}catch{return value;}};
const pathname=url=>decode(new URL(url).pathname).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const hasTerm=(value,term)=>norm(value).includes(norm(term));
const hasProductTerm=(value,term)=>{
  const text=` ${norm(value)} `,word=norm(term);
  return text.includes(` ${word} `)||(word==='تطبيق'&&text.includes(' تطبيقات '));
};
const pathSection=url=>{
  const path=pathname(url);
  for(const term of PATH_SECTIONS){
    const re=new RegExp(`(?:^|/)(?:${term})`,'iu');
    if(re.test(path))return term;
  }
  return null;
};
const arabicPathOrTitle=(url,title)=>ARABIC_REJECTIONS.find(term=>hasTerm(pathname(url),term)||hasTerm(title,term))??null;
const sectionTitle=title=>SECTION_LABELS.find(term=>norm(title)===norm(term))??null;
const storeHost=host=>['play.google.com','apps.apple.com'].includes(host);
const storeListing=url=>{const u=new URL(url);return u.hostname==='play.google.com'&&u.pathname==='/store/apps/details'||u.hostname==='apps.apple.com'&&/^\/[^/]+\/app\//.test(u.pathname);};
const serviceSubdomain=host=>{
  if(storeHost(host))return false;
  const label=host.replace(/^www\./,'').split('.')[0];
  return /^(?:eservices|espace|portail|app|my|paiement|services|plateforme|guichet|teleservice|demat|e-.+)$/.test(label);
};
export function institutionRoot(host){
  const clean=host.toLowerCase().replace(/^www\./,'');
  if(storeHost(clean))return clean;
  const suffix=MULTI_LABEL_SUFFIXES.find(value=>clean.endsWith('.'+value));
  const labels=clean.split('.'),take=suffix?suffix.split('.').length+1:2;
  return labels.slice(-take).join('.');
}
const hasDeclaredSplit=(url,splits)=>{
  const u=new URL(url),prefixes=splits[hostOf(url)]??[];
  return prefixes.some(prefix=>{
    if(prefix.includes('?')){const a=new URLSearchParams(u.search),b=new URLSearchParams(prefix.split('?')[1]);a.sort();b.sort();return u.pathname===prefix.split('?')[0]&&a.toString()===b.toString();}
    return u.pathname===prefix||u.pathname.startsWith(prefix.replace(/\/$/,'')+'/');
  });
};
function sourceSignals(app,{receipt,links,splits}){
  const url=app.entryUrl??app.channels?.find(channel=>channel.primary)?.url??app.channels?.[0]?.url;
  if(!url)return {url:null,host:'',doc:{}};
  const host=hostOf(url),doc=receipt?.document??{};
  const pageLinks=[...(doc.links??[]),...(links instanceof Map?links.get(normalise(url))??[]:links.filter(link=>link.parent&&normalise(link.parent)===normalise(url)))];
  const linkedStore=pageLinks.find(link=>storeListing(link.url));
  // Use the document title and its first h1, not later carousel/news headings.
  // The remaining h1 elements often describe unrelated articles on institution homepages.
  const title=[doc.title,doc.h1?.[0]].filter(Boolean).join(' ');
  return {
    url,host,doc,title,
    isStore:storeListing(url),
    serviceSubdomain:serviceSubdomain(host),
    productTitle:PRODUCT_TERMS.find(term=>hasProductTerm(title,term))??null,
    passwordForm:doc.passwordForm===true,
    storeLink:linkedStore?.url??null,
    split:hasDeclaredSplit(url,splits)||platformKey(url,splits)!==host,
  };
}
export function classifyCandidate(app,{receipt,links=[],splits={}}={}){
  const info=sourceSignals(app,{receipt,links,splits});
  if(!info.url)return {decision:'demoted',rule:'missing-entry-url',info};
  const pathRule=pathSection(info.url);
  if(pathRule)return {decision:'demoted',rule:'disallowed-path:'+pathRule,info};
  const arabicRule=arabicPathOrTitle(info.url,info.title);
  if(arabicRule)return {decision:'demoted',rule:'arabic-section-term:'+arabicRule,info};
  const section=sectionTitle(info.doc.title)||sectionTitle(info.doc.h1?.[0]);
  if(section)return {decision:'demoted',rule:'section-title:'+section,info};
  if(FILE.test(info.url)||receipt?.contentType&&!HTML.test(receipt.contentType))return {decision:'demoted',rule:'non-html-content',info};
  if(receipt?.status!==200||receipt?.error||!info.doc.title)return {decision:'demoted',rule:'entry-not-opened',info};
  if(!app.evidenceUrl||!app.evidenceSha256)return {decision:'demoted',rule:'missing-directory-evidence',info};
  if(info.isStore)return {decision:'kept',rule:'qualifies:store-listing',info};
  if(info.serviceSubdomain)return {decision:'kept',rule:'qualifies:service-subdomain',info};
  if(info.productTitle)return {decision:'kept',rule:'qualifies:title:'+info.productTitle,info};
  if(info.passwordForm)return {decision:'kept',rule:'qualifies:password-form',info};
  if(info.storeLink)return {decision:'kept',rule:'qualifies:store-referral',info};
  return {decision:'demoted',rule:'no-product-signal',info};
}
export function auditCatalogue(apps,{receipts,links=[],splits=readSplits()}={}){
  const linksByParent=new Map();
  if(links instanceof Map){for(const [key,value] of links)linksByParent.set(key,value);}
  else for(const link of links){if(!link.parent)continue;const key=normalise(link.parent);if(!linksByParent.has(key))linksByParent.set(key,[]);linksByParent.get(key).push(link);}
  const rows=apps.map(app=>{
    const entry=app.channels?.find(channel=>channel.primary)?.url??app.channels?.[0]?.url;
    const receipt=entry?receipts[normalise(entry)]:undefined;
    const result=classifyCandidate({...app,entryUrl:entry},{receipt,links:linksByParent,splits});
    return {id:app.id,host:result.info.host??'',url:result.info.url??'',title:result.info.doc?.title??'',entryOpened:receipt?.status===200&&!receipt?.error&&Boolean(receipt?.document?.title),decision:result.decision,rule:result.rule,app,receipt,info:result.info};
  });
  const kept=rows.filter(row=>row.decision==='kept').sort((a,b)=>a.host.split('.').length-b.host.split('.').length||new URL(a.url).pathname.length-new URL(b.url).pathname.length||a.id.localeCompare(b.id));
  const seenHosts=new Set(),seenInstitutions=new Set();
  for(const row of kept){
    const root=institutionRoot(row.host);
    if(!row.info.split&&!row.info.isStore&&seenHosts.has(row.host)){row.decision='demoted';row.rule='duplicate-host-subpage';}
    else if(!row.info.split&&!row.info.serviceSubdomain&&!row.info.isStore&&seenInstitutions.has(root)){row.decision='demoted';row.rule='institution-subdomain-collapse';}
    else{if(!row.info.isStore)seenHosts.add(row.host);if(!row.info.split&&!row.info.serviceSubdomain&&!row.info.isStore)seenInstitutions.add(root);}
  }
  return rows;
}
export function qualificationSummary(rows){
  const counts={kept:0,demoted:0,byRule:{}};
  for(const row of rows){counts[row.decision]++;counts.byRule[row.rule]=(counts.byRule[row.rule]??0)+1;}
  return counts;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const candidatePath='data/curation-candidates.json';
  if(!fs.existsSync(candidatePath))fs.copyFileSync('content/apps.json',candidatePath);
  const apps=JSON.parse(fs.readFileSync(candidatePath,'utf8'));
  const receipts={...JSON.parse(fs.readFileSync('data/verification.json','utf8')),...JSON.parse(fs.readFileSync('data/curation-entry-receipts.json','utf8'))};
  const discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8'));
  const rows=auditCatalogue(apps,{receipts,links:[...(discovery.legacy?.links??[]),...discovery.links]});
  const report={summary:qualificationSummary(rows),records:rows.map(({app,receipt,info,...row})=>row)};
  const output=process.argv.includes('--out')?process.argv[process.argv.indexOf('--out')+1]:'artifacts/qualification.json';
  if(output)fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report.summary,null,2));
}
