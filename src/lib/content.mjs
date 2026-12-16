import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { serviceSchema, providerSchema, wilayaSchema, isPublished, familyIds } from './schema.mjs';
import { readTiers, allowed } from './allowlist.mjs';

const root = process.cwd();
const read = file => parse(fs.readFileSync(path.join(root, file), 'utf8'));
function collection(dir, schema) {
  return fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.yaml')).sort().map(f => {
    const entry = schema.parse(read(`${dir}/${f}`));
    if (path.basename(f, '.yaml') !== entry.id) throw new Error(`Filename must match immutable ID: ${f}`);
    return entry;
  });
}
export function loadContent() {
  const tiers = readTiers();
  const services = collection('content/services', serviceSchema);
  const providers = collection('content/providers', providerSchema);
  const families = read('data/families.yaml');
  const wilayas = read('data/wilayas.yaml').map(w => wilayaSchema.parse(w));
  const unique = (items, key, label) => { if (new Set(items.map(x => x[key])).size !== items.length) throw new Error(`Duplicate ${label}`); };
  unique(services, 'id', 'service'); unique(providers, 'id', 'provider'); unique(wilayas, 'code', 'wilaya'); unique(families, 'id', 'family');
  if (families.length !== 12 || families.some(f => !familyIds.includes(f.id) || !f.label_ar || !f.label_fr || !f.icon || !Number.isInteger(f.sort))) throw new Error('Exactly 12 bilingual families required');
  if (wilayas.length !== 69 || wilayas.some((w, i) => w.code !== String(i + 1).padStart(2, '0'))) throw new Error('Exactly codes 01..69 in order required');
  for (const s of services) {
    if (!providers.some(p => p.id === s.provider_id)) throw new Error(`Missing provider ${s.provider_id}`);
    for (const url of [s.official_url, ...s.alternatives]) if (!allowed(url, 'service', tiers)) throw new Error(`Unallowlisted service URL: ${s.id}: ${url}`);
    for (const e of s.evidence) if (!allowed(e.url, 'evidence', tiers)) throw new Error(`Unallowlisted evidence URL: ${s.id}: ${e.url}`);
    if (s.wilayas !== 'all' && s.wilayas.some(c => !wilayas.some(w => w.code === c))) throw new Error(`Unknown wilaya: ${s.id}`);
  }
  for (const p of providers) if (!allowed(p.official_url, 'service', tiers)) throw new Error(`Unallowlisted provider URL: ${p.id}`);
  return { services, published: services.filter(isPublished), providers, families, wilayas, tiers };
}
