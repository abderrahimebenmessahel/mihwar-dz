import fs from 'node:fs';
import { loadContent } from '../src/lib/content.mjs';
import { loadJourneys } from '../src/lib/journeys.mjs';
const { services, published, wilayas } = loadContent();
const journeys = loadJourneys(published.map(s => s.id));
if (journeys.length !== 8) throw new Error('Eight validated bilingual preparation journeys required');
const geo = JSON.parse(fs.readFileSync('data/wilayas-69.geojson', 'utf8'));
if (geo.type !== 'FeatureCollection' || geo.features.length !== 69) throw new Error('69 genuine GeoJSON features required');
const geoCodes = new Set(geo.features.map(f => f.properties.code));
if (geoCodes.size !== 69 || wilayas.some(w => !geoCodes.has(w.code))) throw new Error('Geodata codes do not match wilayas');
for (const f of geo.features) {
  if (!['Polygon', 'MultiPolygon'].includes(f.geometry.type)) throw new Error('Real boundary geometry required');
  const rings = f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat();
  for (const ring of rings) {
    if (ring.length < 4 || JSON.stringify(ring[0]) !== JSON.stringify(ring.at(-1))) throw new Error('Unclosed boundary ring');
    for (const [lng, lat] of ring) if (!Number.isFinite(lng) || !Number.isFinite(lat) || lng < -10 || lng > 13 || lat < 18 || lat > 38) throw new Error('Invalid boundary coordinates');
  }
}
console.log(`Content validated: ${services.length} seeds; ${published.length} published; ${wilayas.length} wilayas.`);
if (process.argv.includes('--release')) {
  if (published.length < 8 || published.some(s => !s.i18n.fr || !s.evidence.length)) throw new Error('M0 requires eight bilingual evidenced services');
  if (!fs.existsSync('docs/LICENCES.md')) throw new Error('Shipped licence audit missing');
}
