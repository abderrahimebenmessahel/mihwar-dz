import fs from 'node:fs';
import {z} from 'zod';
import {allowed,readTiers} from '../src/lib/allowlist.mjs';
import {normalise,hostOf,officialHosts,seedChannels,rejection} from './lib/discovery.mjs';
const copy=z.string().trim().min(2),kinds=z.enum(['web','android','ios','ussd','office']);
export const Product=z.object({
 id:z.string().regex(/^[a-z0-9-]+$/),category:z.enum(['documents','social','work','money','housing','utilities','education','health','business','transport','uncategorised']),
 owner:z.enum(['government','public_enterprise','private','ngo']),coverage:z.union([z.literal('national'),z.array(z.number().int().min(1).max(69)).min(1)]),platforms:z.array(kinds).min(1),cost:z.enum(['free','freemium','paid']),arabicSupport:z.enum(['full','partial','none']),
 nameAr:copy,nameFr:copy,taglineAr:copy,taglineFr:copy,descriptionAr:copy,descriptionFr:copy,whoAr:copy.optional(),whoFr:copy.optional(),howToStartAr:copy.optional(),howToStartFr:copy.optional(),
 channels:z.array(z.object({kind:kinds,url:z.string().url(),label:z.object({ar:copy,fr:copy}).optional(),primary:z.boolean()}).strict()).min(1),
 icon:z.object({src:z.string().regex(/^\/icons\/[a-z0-9-]+-64\.webp$/),credit:copy,sourceUrl:z.string().url().nullable()}).strict(),editorialStatus:z.enum(['auto','reviewed']),related:z.array(z.string()).optional(),
 lastChecked:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),sources:z.array(z.string().url()).min(1),costScope:z.literal('public-entry-page'),coverageVerified:z.boolean(),linkStatus:z.enum(['live','unknown','broken']),costVerified:z.boolean(),arabicSupportVerified:z.boolean(),
}).strict();
export function validate(records){
  const tiers=readTiers(),ids=new Set(),receipts=JSON.parse(fs.readFileSync('data/verification.json','utf8')),discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8'));
 for(const raw of records){const app=Product.parse(raw);if(ids.has(app.id))throw Error('Duplicate product '+app.id);ids.add(app.id);
  if(app.channels.filter(c=>c.primary).length!==1)throw Error('Exactly one primary channel required');
  if(new Set(app.channels.map(c=>c.kind+c.url)).size!==app.channels.length)throw Error('Duplicate channel');
  if(!!app.whoAr!==!!app.whoFr||!!app.howToStartAr!==!!app.howToStartFr)throw Error('Optional editorial must be bilingual');
  for(const channel of app.channels){
    const r=receipts[normalise(channel.url)];
    if(!allowed(channel.url,'service',tiers))throw Error('Forbidden channel '+channel.url);
    if(!r||r.status!==200||!r.document?.title||r.error||r.redirects.length>3||rejection(r.finalUrl))throw Error('No successful HTML verification '+channel.url);
    if(!discovery.links.some(l=>l.url===channel.url&&officialHosts.has(hostOf(l.parent))&&discovery.pages.some(p=>p.status===200&&p.finalUrl===l.parent&&p.sha256===l.parentSha256))&&seedChannels.get(channel.url)!==app.id)throw Error('No official discovery '+channel.url);
    if(![channel.url,r.finalUrl,...r.redirects].every(url=>url.startsWith('https:')&&allowed(url,'service',tiers)))throw Error('Redirect outside HTTPS service tier');
  }
  if(!app.sources.every(url=>app.channels.some(c=>c.url===url)))throw Error('Unverified source');
  if(app.lastChecked!==app.channels.map(c=>receipts[normalise(c.url)].fetchedAt.slice(0,10)).sort().at(-1)||app.lastChecked>new Date().toISOString().slice(0,10))throw Error('Invalid observation date');
  if(app.related?.some(id=>id===app.id||!records.some(a=>a.id===id)))throw Error('Invalid related product');
 }return records;
}
if(process.argv[1]?.endsWith('validate-content.mjs'))console.log(`Validated ${validate(JSON.parse(fs.readFileSync('content/apps.json','utf8'))).length} bilingual channel records with discovery and GET evidence.`);
