import fs from 'node:fs';
// Display simplification only: source geometry is retained for download/attribution.
function simplify(points, tolerance = .018) {
  if (points.length <= 4) return points;
  const kept = [points[0]]; let previous = points[0];
  for (const p of points.slice(1, -1)) { if (Math.hypot(p[0] - previous[0], p[1] - previous[1]) >= tolerance) { kept.push(p); previous = p; } }
  kept.push(points.at(-1)); return kept.length >= 4 ? kept : points;
}
const geo = JSON.parse(fs.readFileSync('data/wilayas-69.geojson', 'utf8'));
const points = geo.features.flatMap(f => f.geometry.type === 'Polygon' ? f.geometry.coordinates.flat() : f.geometry.coordinates.flat(2));
const minX = Math.min(...points.map(p => p[0])); const maxX = Math.max(...points.map(p => p[0]));
const minY = Math.min(...points.map(p => p[1])); const maxY = Math.max(...points.map(p => p[1]));
const cosine = Math.cos(28 * Math.PI / 180); const scale = Math.min(540 / ((maxX - minX) * cosine), 570 / (maxY - minY));
export const mapPaths = geo.features.map(f => {
  const rings = f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat();
  const d = rings.map(ring => simplify(ring).map(([x, y], i) => `${i ? 'L' : 'M'}${(30 + (x - minX) * cosine * scale).toFixed(1)},${(25 + (maxY - y) * scale).toFixed(1)}`).join('') + 'Z').join('');
  return { code: f.properties.code, d };
});
