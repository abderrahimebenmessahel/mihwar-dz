import { describe, expect, it } from 'vitest';
import { serviceSchema, isAllowedUrl, effectiveStatus, isPublished } from '../src/lib/schema.mjs';
import { loadContent } from '../src/lib/content.mjs';
import { violations } from '../scripts/check-allowlist.mjs';
import { formatDate, otherLanguage } from '../src/lib/i18n';

describe('publication safety', () => {
  const { services, hosts, wilayas } = loadContent();
  it('retains every seed row including the twenty-third row', () => expect(services).toHaveLength(23));
  it('never publishes drafts', () => expect(services.filter(isPublished)).toHaveLength(0));
  it('rejects publication without source review', () => expect(serviceSchema.safeParse({ ...services[0], status: 'verified' }).success).toBe(false));
  it('requires explicit pending translation', () => expect(serviceSchema.safeParse({ ...services[0], i18n: { ar: services[0].i18n.ar } }).success).toBe(false));
  it('requires an alternative channel for broken links', () => expect(serviceSchema.safeParse({ ...services[0], status: 'broken', verified_at: '2026-12-01', sources: ['https://dzds.dz', 'https://bawabatic.dz'], channels: ['web'] }).success).toBe(false));
  it('does not treat unknown prices as free', () => expect(services.every(s => s.cost_dzd === null)).toBe(true));
  it('requires the actual 69 distinct codes', () => expect(wilayas.map(w => w.code)).toEqual(Array.from({ length: 69 }, (_, i) => String(i + 1).padStart(2, '0'))));
  it('does not grant www or arbitrary subdomains implicit permission', () => {
    for (const url of ['https://www.poste.dz', 'https://evil.poste.dz', 'https://poste.dz.evil.test', 'http://poste.dz', 'https://user:pass@poste.dz', 'javascript:alert(1)', 'https://poste.dz:8443']) expect(isAllowedUrl(url, hosts)).toBe(false);
    expect(isAllowedUrl('https://poste.dz', hosts)).toBe(true);
  });
  it('checks entity-encoded and protocol-relative HTML URLs', () => expect(violations('<a href="https:&#47;&#47;evil.test/">x</a><img src="//poste.dz/x">', hosts, 'https://mihwar-dz.pages.dev')).toHaveLength(2));
  it('allows only same-origin assets and allowlisted links', () => expect(violations('<script src="/_astro/a.js"></script><a href="https://poste.dz">x</a>', hosts, 'https://mihwar-dz.pages.dev')).toEqual([]));
  it('ages verified records without changing their original date', () => expect(effectiveStatus({ status: 'verified', verified_at: '2026-01-01' }, new Date('2026-12-16'))).toBe('stale'));
  it('preserves stable paths when switching language', () => {
    expect(otherLanguage('/wilayas/69/', 'ar')).toBe('/fr/wilayas/69/');
    expect(otherLanguage('/fr/services/acte-naissance-12s/', 'fr')).toBe('/services/acte-naissance-12s/');
  });
  it('uses Western digits in Arabic dates', () => { expect(formatDate('2026-12-16', 'ar')).toContain('2026'); expect(formatDate('2026-12-16', 'ar')).not.toMatch(/[٠-٩]/); });
});
