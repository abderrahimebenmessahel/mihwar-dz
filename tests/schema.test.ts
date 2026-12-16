import { describe, expect, it } from 'vitest';
import { serviceSchema, effectiveStatus, isPublished } from '../src/lib/schema.mjs';
import { allowed } from '../src/lib/allowlist.mjs';
import { loadContent } from '../src/lib/content.mjs';
import { violations } from '../scripts/check-allowlist.mjs';
import { formatDate, otherLanguage } from '../src/lib/i18n';
describe('graded evidence and publication', () => {
  const { services, published, tiers, wilayas } = loadContent();
  it('retains all 23 rows and publishes at least 8', () => { expect(services).toHaveLength(23); expect(published.length).toBeGreaterThanOrEqual(8); });
  it('never publishes unverified records', () => expect(isPublished({ evidence_level: 'unverified' })).toBe(false));
  it('cannot manually override derived status', () => expect(serviceSchema.safeParse({ ...published[0], status: 'verified' }).success).toBe(false));
  it('does not invent human review dates', () => expect(services.every(s => s.reviewed_at === null)).toBe(true));
  it('requires evidence for published claims', () => expect(serviceSchema.safeParse({ ...published[0], evidence: [] }).success).toBe(false));
  it('broken links stay published', () => expect(effectiveStatus({ ...published[0], link_status: 'broken' })).toBe('published_with_notice'));
  it('requires explicit pending translation', () => expect(serviceSchema.safeParse({ ...published[0], i18n: { ar: published[0].i18n.ar } }).success).toBe(false));
  it('requires 69 exact codes', () => expect(wilayas.map(w => w.code)).toEqual(Array.from({ length: 69 }, (_, i) => String(i + 1).padStart(2, '0'))));
  it('canonicalises only www; never arbitrary subdomains', () => {
    expect(allowed('https://WWW.poste.dz/', 'service', tiers)).toBe(true);
    for (const url of ['https://evil.poste.dz', 'https://poste.dz.evil.test', 'http://poste.dz', 'https://user:pass@poste.dz']) expect(allowed(url, 'service', tiers)).toBe(false);
  });
  it('cannot turn a citation into a service CTA', () => expect(violations('<a data-link-tier="service" href="https://fibladi.com">x</a>', tiers, 'https://mihwar-dz.pages.dev')).toHaveLength(1));
  it('requires citation context and rel', () => expect(violations('<a data-link-tier="evidence" href="https://fibladi.com">x</a>', tiers, 'https://mihwar-dz.pages.dev')).toHaveLength(1));
  it('accepts tiered citations in their proper context', () => expect(violations('<section data-link-context="evidence"><cite><a data-link-tier="evidence" href="https://fibladi.com" rel="nofollow noopener">x</a></cite></section>', tiers, 'https://mihwar-dz.pages.dev')).toEqual([]));
  it('preserves page on language switch', () => expect(otherLanguage('/fr/services/acte-naissance-12s/', 'fr')).toBe('/services/acte-naissance-12s/'));
  it('uses Western digits', () => expect(formatDate('2026-12-16', 'ar')).not.toMatch(/[٠-٩]/));
});
