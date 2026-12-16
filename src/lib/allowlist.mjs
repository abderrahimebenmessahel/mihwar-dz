import fs from 'node:fs';
export const canonicalHost = h => h.toLowerCase().replace(/^www\./, '').replace(/\/$/, '');
export function readTiers() {
  const tiers = { service: new Set(), attribution: new Set(), evidence: new Set() };
  let tier;
  for (const raw of fs.readFileSync('data/urls.allowlist.txt', 'utf8').split(/\r?\n/)) {
    const line = raw.trim(); if (!line || line.startsWith('#')) continue;
    if (line.startsWith('[')) { tier = line.slice(1, -1); if (!tiers[tier]) throw new Error('Unknown allowlist tier'); }
    else { if (!tier) throw new Error('Unsectioned allowlist'); tiers[tier].add(canonicalHost(line)); }
  }
  return tiers;
}
export function allowed(value, tier, tiers = readTiers()) {
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && !u.port && tiers[tier]?.has(canonicalHost(u.hostname)); } catch { return false; }
}
