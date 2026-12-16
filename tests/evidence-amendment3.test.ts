import { expect, it } from 'vitest';
import { loadContent } from '../src/lib/content.mjs';
const services=loadContent().services;
const get=(id:string)=>services.find(s=>s.id===id)!;
it('keeps historical press and unavailable providers out of official claims',()=>{
  for(const id of ['aadl-plateforme','bac-registration'])expect(get(id).evidence_level).toBe('press');
  for(const id of ['casnos-eservices','bawabatic-catalogue'])expect(get(id).evidence_level).toBe('unverified');
  expect(get('sakani').i18n.fr!.summary).toContain('ne démontre pas');
  expect(get('housing-e-portals').i18n.fr!.summary).toContain('Bientôt disponible');
});
it('preserves payment-key formats and the nonfree operator-limited USSD service',()=>{
  expect(get('ade-water-bill').i18n.fr!.summary).toMatch(/25 caractères.*7 chiffres/);
  expect(get('arkami-sim-check').cost_dzd).toBe(5);
  expect(get('arkami-sim-check').channels).toEqual(['ussd']);
  expect(get('arkami-sim-check').i18n.fr!.summary).toContain('ne couvre pas les autres opérateurs');
});
