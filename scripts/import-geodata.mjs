import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { stringify } from 'yaml';
// Commit observed in registry.npmjs.org/dz-geodata/latest on 2026-12-16.
const revision = 'd0204522ab763545f620e464e3b777fc47cd2cd1';
const base = `https://raw.githubusercontent.com/AbdeldjalilChougui/dz-geodata/${revision}/`;
const resources = ['data/wilayas.geojson', 'data/provenance.json', 'DATA-LICENSE.md'];
const responses = await Promise.all(resources.map(async resource => {
  const response = await fetch(base + resource, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${resource}: HTTP ${response.status}`);
  return [resource, await response.text()];
}));
const text = Object.fromEntries(responses);
const geo = JSON.parse(text['data/wilayas.geojson']);
if (geo.type !== 'FeatureCollection' || geo.features.length !== 69) throw new Error('Expected 69 boundary features');
const wilayas = geo.features.map(f => {
  if (!f.properties.code || !f.properties.name_ar || !f.properties.name_fr) throw new Error('Missing geographic provenance properties');
  const points = f.geometry.type === 'Polygon' ? f.geometry.coordinates.flat() : f.geometry.coordinates.flat(2);
  const lats = points.map(p => p[1]); const lngs = points.map(p => p[0]);
  return { code: String(f.properties.code).padStart(2, '0'), name_ar: f.properties.name_ar, name_fr: f.properties.name_fr,
    lat: Number(((Math.min(...lats) + Math.max(...lats)) / 2).toFixed(6)), lng: Number(((Math.min(...lngs) + Math.max(...lngs)) / 2).toFixed(6)) };
}).sort((a, b) => a.code.localeCompare(b.code));
if (wilayas.some((w, i) => w.code !== String(i + 1).padStart(2, '0'))) throw new Error('Unexpected code order');
for (const file of ['data/wilayas.yaml', 'data/wilayas-69.geojson']) if (fs.existsSync(file)) throw new Error(`Refusing to overwrite ${file}`);
fs.writeFileSync('data/wilayas-69.geojson', text['data/wilayas.geojson']);
fs.writeFileSync('data/wilayas.yaml', stringify(wilayas));
fs.writeFileSync('data/GEODATA-LICENSE.md', text['DATA-LICENSE.md']);
fs.writeFileSync('data/provenance.json', JSON.stringify({
  imported_at: new Date().toISOString(), repository: 'https://github.com/AbdeldjalilChougui/dz-geodata', revision,
  sha256: createHash('sha256').update(text['data/wilayas.geojson']).digest('hex'), upstream: JSON.parse(text['data/provenance.json']),
  coordinates: 'Bounding-box label centres, not government-office or capital coordinates. The original boundary file is unmodified.',
  government_references: ['https://www.joradp.dz/FTP/JO-francais/2026/F2026025.pdf', 'https://www.joradp.dz/FTP/JO-FRANCAIS/2026/F2026040.pdf'],
  warning: 'OSM boundary geometries are not authoritative legal boundaries. Names/codes 59–69 must be compared against decree 26-206 before release.',
}, null, 2));
console.log('Imported 69 ODbL boundaries with pinned provenance and separate label coordinates.');
