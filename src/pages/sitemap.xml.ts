import { loadContent } from '../lib/content.mjs';
import { loadJourneys } from '../lib/journeys.mjs';
export function GET({ site }: { site: URL }) {
  const { published, wilayas } = loadContent();
  const journeys = loadJourneys(published.map(s => s.id));
  const paths = ['', 'services', 'wilayas', 'about', 'credits', 'journeys', ...journeys.map(j => `journeys/${j.id}`), ...published.map(s => `services/${s.id}`), ...wilayas.map(w => `wilayas/${w.code}`)];
  const entries = paths.flatMap(p => ['', 'fr/'].map(prefix => {
    const url = new URL(`/${prefix}${p}${p ? '/' : ''}`, site).href;
    const ar = new URL(`/${p}${p ? '/' : ''}`, site).href; const fr = new URL(`/fr/${p}${p ? '/' : ''}`, site).href;
    return `<url><loc>${url}</loc><xhtml:link rel="alternate" hreflang="ar" href="${ar}"/><xhtml:link rel="alternate" hreflang="fr" href="${fr}"/></url>`;
  }));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}
