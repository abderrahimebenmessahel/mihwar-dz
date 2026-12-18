import fs from 'node:fs';
import {z} from 'zod';
import {allowed,readTiers} from '../src/lib/allowlist.mjs';
import {normalise,rejection} from './lib/discovery.mjs';
import {platformKey,readSplits,entryStatus} from './promote.mjs';
import {isBoilerplate} from './lib/platform-editorial.mjs';
const copy=z.string().trim().min(2),kinds=z.enum(['web','android','ios','ussd','office']);
export const Product=z.object({
 id:z.string().regex(/^[a-z0-9-]+$/),category:z.enum(['documents','social','work','money','housing','utilities','education','health','business','transport','uncategorised']),
 owner:z.enum(['government','public_enterprise','private','ngo','unknown']),coverage:z.union([z.literal('national'),z.array(z.number().int().min(1).max(69)).min(1)]),platforms:z.array(kinds).min(1),cost:z.enum(['free','freemium','paid']),arabicSupport:z.enum(['full','partial','none']),
  nameAr:copy,nameFr:copy,taglineAr:copy,taglineFr:copy,descriptionAr:copy,descriptionFr:copy,whoAr:copy,whoFr:copy,howToStartAr:copy,howToStartFr:copy,
 channels:z.array(z.object({kind:kinds,url:z.string().url(),label:z.object({ar:copy,fr:copy}).optional(),primary:z.boolean(),tls:z.literal('invalid').optional(),insecure:z.boolean().optional()}).strict()).min(1),
 icon:z.object({src:z.string().regex(/^\/icons\/[a-z0-9-]+-64\.webp$/),credit:copy,sourceUrl:z.string().url().nullable()}).strict(),editorialStatus:z.enum(['auto','reviewed']),related:z.array(z.string()).optional(),
 lastChecked:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),sources:z.array(z.string().url()).min(1),costScope:z.literal('public-entry-page'),coverageVerified:z.boolean(),linkStatus:z.enum(['live','unknown','broken']),costVerified:z.boolean(),arabicSupportVerified:z.boolean(),
 platformKey:z.string().min(3),evidenceUrl:z.string().url(),evidenceSha256:z.string().regex(/^[a-f0-9]{64}$/),discoveredUrl:z.string().url(),ownerVerified:z.boolean(),translation:z.object({status:z.enum(['auto','failed','none']),fields:z.array(z.string()),nameTranslated:z.literal(false)}).strict(),editorialBasis:z.enum(['source-paragraph','directory-declaration']),tls:z.literal('invalid').optional(),insecure:z.boolean().optional(),
}).strict();
const tiers=readTiers(),splits=readSplits(),receipts=JSON.parse(fs.readFileSync('data/verification.json','utf8')),discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8'));
const evidencePages=[...(discovery.legacy?.pages??[]),...discovery.pages],links=[...(discovery.legacy?.links??[]),...discovery.links];
const evidenceLinks=new Set(links.map(link=>`${normalise(link.parent)}\n${link.parentSha256}\n${normalise(link.url)}`));
const evidenceReceipts=new Map(evidencePages.filter(page=>page.status===200&&page.sha256).map(page=>[`${normalise(page.finalUrl??page.url??page.requested)}\n${page.sha256}`,page]));
export function validate(records){
 const ids=new Set();
 for(const raw of records){const app=Product.parse(raw);if(ids.has(app.id))throw Error('Duplicate product '+app.id);ids.add(app.id);
  if(app.channels.filter(c=>c.primary).length!==1)throw Error('Exactly one primary channel required');
  if(new Set(app.channels.map(c=>c.kind+c.url)).size!==app.channels.length)throw Error('Duplicate channel');
    if(!app.whoAr||!app.whoFr||!app.howToStartAr||!app.howToStartFr)throw Error('Required editorial must be bilingual');
    if(!app.coverageVerified&&(!app.descriptionAr.includes('لم يُتحقق من التوفر الجغرافي')||!app.descriptionFr.includes('disponibilité géographique n’a pas été vérifiée')))throw Error('Unverified national coverage must be stated in both descriptions '+app.id);
   const evidence=evidenceLinks.has(`${normalise(app.evidenceUrl)}\n${app.evidenceSha256}\n${normalise(app.discoveredUrl)}`);
    if(!evidence)throw Error('No exact directory evidence '+app.id+' '+app.evidenceUrl);
   if(!allowed(app.evidenceUrl,'evidence',tiers))throw Error('Unallowlisted evidence '+app.evidenceUrl);
   const evidenceReceipt=evidenceReceipts.get(`${normalise(app.evidenceUrl)}\n${app.evidenceSha256}`);
   if(!evidenceReceipt)throw Error('Invalid evidence receipt '+app.id);
   const evidenceRedirects=[app.evidenceUrl,evidenceReceipt.finalUrl,...(evidenceReceipt.requested===app.evidenceUrl?[evidenceReceipt.requested,...(evidenceReceipt.redirects??[])]:[])].filter(Boolean);
   if(!evidenceRedirects.every(url=>url.startsWith('https:')&&allowed(url,'evidence',tiers)))throw Error('Evidence redirect outside evidence tier '+app.id);
  for(const channel of app.channels){
   const r=receipts[normalise(channel.url)];
   if(!allowed(channel.url,'service',tiers,channel.insecure))throw Error('Forbidden channel '+channel.url);
   if(!r||r.redirects.length>3||(!r.error&&rejection(r.finalUrl))||r.error&&app.linkStatus!=='unknown')throw Error('Invalid channel receipt '+channel.url);
   if(platformKey(channel.url,splits)!==app.platformKey&&!links.some(l=>normalise(l.url)===normalise(channel.url)))throw Error('Channel has no platform discovery '+channel.url);
   if(![channel.url,r.finalUrl,...r.redirects].every(url=>(url.startsWith('https:')||channel.insecure&&url.startsWith('http:'))&&allowed(url,'service',tiers,channel.insecure)))throw Error('Redirect outside service tier');
   const insecure=Boolean(channel.url.startsWith('http:')||r.insecure||r.finalUrl.startsWith('http:')||r.redirects.some(url=>url.startsWith('http:')));
   if(!!channel.insecure!==insecure||channel.tls!==r.tls)throw Error('Transport status mismatch '+channel.url);
  }
   if(!app.sources.every(url=>app.channels.some(c=>c.url===url)||url===app.evidenceUrl))throw Error('Unverified source');
   const primary=app.channels.find(c=>c.primary),primaryReceipt=receipts[normalise(primary.url)],expectedStatus=entryStatus(primaryReceipt,app.platformKey,splits);
    if(app.linkStatus!==expectedStatus)throw Error('Inaccurate platform status '+app.id);
    if(isBoilerplate(primaryReceipt.document)&&app.editorialBasis!=='directory-declaration')throw Error('Server boilerplate used as product editorial '+app.id);
  if(app.lastChecked!==app.channels.map(c=>receipts[normalise(c.url)].fetchedAt.slice(0,10)).sort().at(-1)||app.lastChecked>new Date().toISOString().slice(0,10))throw Error('Invalid observation date');
  if(app.related?.some(id=>id===app.id||!records.some(a=>a.id===id)))throw Error('Invalid related product');
 }return records;
}
if(process.argv[1]?.endsWith('validate-content.mjs'))console.log(`Validated ${validate(JSON.parse(fs.readFileSync('content/apps.json','utf8'))).length} bilingual platform records with directory evidence and recorded link status.`);
