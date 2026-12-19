import fs from 'node:fs';
import {z} from 'zod';
import {allowed,readTiers} from '../src/lib/allowlist.mjs';
import {receiptKey,seedCoverage} from './lib/seed-catalogue.mjs';

const copy=z.string().trim().min(2),date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const channel=z.union([
  z.object({kind:z.enum(['web','android','ios']),url:z.string().url(),primary:z.boolean()}).strict(),
  z.object({kind:z.literal('ussd'),code:z.string().regex(/^\*\d+#$/),primary:z.boolean()}).strict(),
]);
export const Product=z.object({
  id:z.string().regex(/^[a-z0-9-]+$/),nameAr:copy,nameFr:copy,taglineAr:copy,taglineFr:copy,descriptionAr:copy,descriptionFr:copy,whoAr:copy,whoFr:copy,howToStartAr:copy,howToStartFr:copy,
  category:z.enum(['documents','money','work','housing','health','education','transport','utilities','market','safety']),owner:z.enum(['gov','public','private']),scope:z.string().regex(/^(nat|[0-9]{1,2}(,[0-9]{1,2})*)$/),coverage:z.union([z.literal('national'),z.array(z.number().int().min(1).max(69)).min(1)]),platforms:z.array(z.enum(['web','android','ios','ussd'])).min(1),cost:z.enum(['free','freemium','paid']),arabicSupport:z.enum(['full','partial','none']),
  channels:z.array(channel).min(1),icon:z.object({src:z.string().regex(/^\/icons\/[a-z0-9-]+-64\.webp$/),credit:copy,sourceUrl:z.union([z.string().url(),z.null()])}).strict(),
  editorialStatus:z.literal('reviewed'),lastChecked:date,sources:z.array(z.union([z.string().url(),z.string().regex(/^seed:[a-z0-9-]+$/)])).min(1),linkStatus:z.enum(['live','unknown','broken']),costScope:z.literal('public-entry-page'),costVerified:z.boolean(),arabicSupportVerified:z.boolean(),coverageVerified:z.boolean(),ownerVerified:z.boolean(),seedUrl:z.string().min(2),entryUrl:z.string().url(),seedOwner:z.enum(['gov','public','private']),seedScope:z.string().min(1),editorialBasis:z.literal('seed-owner'),
  editorialRank:z.number().int().min(0),
}).strict();
const tiers=readTiers();
const records=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const seedReceipts=fs.existsSync('data/seed-receipts.json')?JSON.parse(fs.readFileSync('data/seed-receipts.json','utf8')):{};
const seedRows=JSON.parse(fs.readFileSync('data/seed-catalogue.json','utf8'));
const seedById=new Map(seedRows.map(row=>[row.id,row]));
const observed=url=>url.startsWith('seed:')?null:seedReceipts[receiptKey(url)];
export function validate(input=records){
  const ids=new Set(),publishedRows=new Set(input.map(row=>row.id));
  for(const raw of input){
    const app=Product.parse(raw),seed=seedById.get(app.id);if(!seed)throw Error(`Published record is not in seed: ${app.id}`);if(ids.has(app.id))throw Error(`Duplicate product ${app.id}`);ids.add(app.id);
    if(app.nameAr!==seed.nameAr||app.nameFr!==seed.nameFr||JSON.stringify(app.coverage)!==JSON.stringify(seedCoverage(seed.scope)))throw Error(`Seed names or coverage changed: ${app.id}`);
    if(app.seedUrl!==seed.url||app.seedOwner!==seed.owner||app.seedScope!==seed.scope||app.owner!==seed.owner||app.scope!==seed.scope||app.category!==seed.category||JSON.stringify(app.platforms)!==JSON.stringify(seed.platforms))throw Error(`Seed fields changed: ${app.id}`);
    if(app.channels.filter(item=>item.primary).length!==1)throw Error(`Exactly one primary channel required: ${app.id}`);
    if(new Set(app.channels.map(item=>item.kind)).size!==app.channels.length)throw Error(`Duplicate channel kind: ${app.id}`);
    if(!app.channels.every(item=>item.kind==='ussd'||allowed(item.url,'service',tiers)&&new URL(item.url).hostname!=='itunes.apple.com'))throw Error(`Channel outside allowlist: ${app.id}`);
    if(!allowed(app.entryUrl,'service',tiers))throw Error(`Entry outside allowlist: ${app.id}`);
    if(!app.icon.credit||(!('sourceUrl' in app.icon)))throw Error(`Icon provenance missing: ${app.id}`);
    if(app.sources[0]!==`seed:${app.id}`||!app.sources.every(url=>url===`seed:${app.id}`||allowed(url,'service',tiers)&&observed(url)))throw Error(`Unopened or unallowlisted source: ${app.id}`);
    if(!observed(app.entryUrl))throw Error(`Missing entry receipt: ${app.id}`);
    for(const item of app.channels)if(item.kind!=='ussd'&&!observed(item.url))throw Error(`Missing channel receipt: ${app.id} ${item.url}`);
    if(app.lastChecked>new Date().toISOString().slice(0,10))throw Error(`Future observation date: ${app.id}`);
    const dates=app.sources.map(url=>observed(url)?.fetchedAt).filter(Boolean).sort();if(!dates.length||app.lastChecked!==dates.at(-1).slice(0,10))throw Error(`Invalid observation date: ${app.id}`);
  }
  const failedAppOnly=new Set((JSON.parse(fs.readFileSync('data/seed-channel-resolution.json','utf8')).appOnlyFailures??[]).map(row=>row.id));
  for(const seed of seedRows)if(!publishedRows.has(seed.id)&&!failedAppOnly.has(seed.id))throw Error(`Non failed seed row missing: ${seed.id}`);
  return input;
}
if(process.argv[1]?.endsWith('validate-content.mjs'))console.log(`Validated ${validate().length} seed catalogue records.`);
