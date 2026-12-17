import fs from 'node:fs';
import { z } from 'zod';
import { allowed,readTiers } from '../src/lib/allowlist.mjs';
const copy=z.string().trim().min(3);
export const Product=z.object({
 id:z.string().regex(/^[a-z0-9-]+$/),category:z.enum(['documents','social','work','money','housing','utilities','education','safety','reference','market','transport']),
 owner:z.enum(['government','public_enterprise','private']),coverage:z.union([z.literal('national'),z.array(z.number().int().min(1).max(69)).min(1)]),
 platforms:z.array(z.enum(['web','android','ios','ussd'])).min(1),cost:z.enum(['free','freemium','paid']),arabicSupport:z.enum(['full','partial','none']),
 nameAr:copy,nameFr:copy,taglineAr:copy,taglineFr:copy,descriptionAr:copy,descriptionFr:copy,whoAr:copy,whoFr:copy,howToStartAr:copy,howToStartFr:copy,
 webUrl:z.string().url().optional(),androidUrl:z.string().url().optional(),iosUrl:z.string().url().optional(),
 lastChecked:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),sources:z.array(z.string().url()).min(1),costScope:z.literal('public-entry-page'),coverageVerified:z.boolean(),
 linkStatus:z.enum(['live','unknown','broken']),costVerified:z.boolean(),arabicSupportVerified:z.boolean(),
}).strict();
export function validate(records){
 const tiers=readTiers();const ids=new Set();const seeds=new Set([...fs.readFileSync('docs/SEED-SERVICES.md','utf8').matchAll(/^\| ([a-z0-9-]+) \|/gm)].map(m=>m[1]));
 const checks=JSON.parse(fs.readFileSync('docs/SOURCE-CHECKS.json','utf8'));
 for(const raw of records){const app=Product.parse(raw);if(ids.has(app.id)||!seeds.has(app.id))throw Error('Invalid seed '+app.id);ids.add(app.id);
  for(const url of [app.webUrl,app.androidUrl,app.iosUrl].filter(Boolean))if(!allowed(url,'service',tiers))throw Error('Forbidden CTA '+url);
  for(const url of app.sources){if(!allowed(url,'service',tiers)&&!allowed(url,'evidence',tiers))throw Error('Forbidden source '+url);if(!checks.some(r=>(r.requested===url||r.finalUrl===url)&&r.fetchedAt?.slice(0,10)===app.lastChecked))throw Error('No recorded probe '+url);}
  if(app.linkStatus==='broken'){
    const state=fs.existsSync('docs/LINK-HISTORY.json')?JSON.parse(fs.readFileSync('docs/LINK-HISTORY.json','utf8')):{};
    if(!app.sources.some(url=>{const gone=state[`service:${url}`]?.observations??[];return gone.length===2&&gone.every(r=>[404,410].includes(r.http))&&Date.parse(gone[1].checkedAt)-Date.parse(gone[0].checkedAt)>=6*86400000;}))throw Error('Broken status requires consecutive weekly observations');
  }
  if(app.lastChecked>new Date().toISOString().slice(0,10))throw Error('Future date');
 }return records;
}
if(process.argv[1]?.endsWith('validate-content.mjs')) console.log(`Validated ${validate(JSON.parse(fs.readFileSync('content/apps.json','utf8'))).length} bilingual records.`);
