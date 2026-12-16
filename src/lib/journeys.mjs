import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import { id } from './schema.mjs';
const text = z.string().trim().min(1).max(700);
const step = z.object({ id, service_id: id, prerequisites: z.array(id), title: text, description: text, checklist: text }).strict();
const translation = z.object({ title: text, summary: text, limitation: text, steps: z.array(step).min(3) }).strict();
const schema = z.object({ id, i18n: z.object({ ar: translation, fr: translation }).strict() }).strict();
export function validateJourneys(input, serviceIds) {
  const journeys = input.map(j => schema.parse(j));
  if (new Set(journeys.map(j => j.id)).size !== journeys.length) throw new Error('Duplicate journey');
  for (const j of journeys) for (const lang of ['ar', 'fr']) {
    const steps = j.i18n[lang].steps; const seen = new Set();
    for (const s of steps) {
      if (!serviceIds.includes(s.service_id)) throw new Error(`${j.id}: unknown or unpublished service ${s.service_id}`);
      if (seen.has(s.id)) throw new Error(`${j.id}: duplicate step`);
      if (new Set(s.prerequisites).size !== s.prerequisites.length) throw new Error(`${j.id}: duplicate prerequisite`);
      for (const p of s.prerequisites) if (!seen.has(p)) throw new Error(`${j.id}: prerequisite must be earlier and acyclic: ${p}`);
      seen.add(s.id);
    }
  }
  for (const j of journeys) {
    const graph = locale => j.i18n[locale].steps.map(s => [s.id, s.service_id, s.prerequisites]);
    if (JSON.stringify(graph('ar')) !== JSON.stringify(graph('fr'))) throw new Error(`${j.id}: language graphs differ`);
  }
  return journeys;
}
export function loadJourneys(serviceIds) {
  const files = fs.readdirSync('content/journeys').filter(f => f.endsWith('.yaml')).sort();
  const data = files.map(file => { const j = parse(fs.readFileSync(path.join('content/journeys', file), 'utf8')); if (path.basename(file, '.yaml') !== j.id) throw new Error(`Journey filename must equal ID: ${file}`); return j; });
  return validateJourneys(data, serviceIds);
}
