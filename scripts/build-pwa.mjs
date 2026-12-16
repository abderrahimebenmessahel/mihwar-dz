import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { generateSW } from 'workbox-build';
import { files } from './check-allowlist.mjs';
const inventory = files('dist').filter(f => !/sw\.js|workbox-|cache-cleanup/.test(f)).sort();
const hash = createHash('sha256'); for (const file of inventory) { hash.update(file.replaceAll(path.sep, '/')); hash.update(fs.readFileSync(file)); }
const version = hash.digest('hex').slice(0, 16);
fs.writeFileSync('dist/cache-cleanup.js', `self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('mihwar-runtime-') && !key.endsWith('${version}')).map(key => caches.delete(key))))); });\n`);
const routes = ['/', '/fr/', '/services/', '/fr/services/', '/wilayas/', '/fr/wilayas/', '/journeys/', '/fr/journeys/', '/about/', '/fr/about/', '/offline/', '/fr/offline/'];
const result = await generateSW({
  globDirectory: 'dist', swDest: 'dist/sw.js', cacheId: 'mihwar',
   globPatterns: ['_astro/*.{css,js,woff2}', 'icons/*.png', 'favicon.svg', 'manifest*.webmanifest'],
   globIgnores: ['_astro/map-scene.*.js'],
  additionalManifestEntries: routes.map(url => ({ url, revision: createHash('sha256').update(fs.readFileSync(`dist${url}index.html`)).digest('hex') })),
  skipWaiting: true, clientsClaim: true, cleanupOutdatedCaches: true,
  importScripts: ['/cache-cleanup.js'], sourcemap: false,
  ignoreURLParametersMatching: [/^q$/, /^family$/, /^scope$/, /^channel$/, /^utm_/],
  runtimeCaching: [
    { urlPattern: ({ request, url, sameOrigin }) => sameOrigin && (request.mode === 'navigate' || (request.headers.get('X-Mihwar-Cache') === 'page' && url.pathname.endsWith('/'))) && url.pathname.startsWith('/fr/') && !url.pathname.startsWith('/api/'), handler: 'NetworkFirst', options: { cacheName: `mihwar-runtime-pages-fr-${version}`, networkTimeoutSeconds: 4, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 64, maxAgeSeconds: 7 * 86400 }, precacheFallback: { fallbackURL: '/fr/offline/' } } },
    { urlPattern: ({ request, url, sameOrigin }) => sameOrigin && (request.mode === 'navigate' || (request.headers.get('X-Mihwar-Cache') === 'page' && url.pathname.endsWith('/'))) && !url.pathname.startsWith('/api/'), handler: 'NetworkFirst', options: { cacheName: `mihwar-runtime-pages-ar-${version}`, networkTimeoutSeconds: 4, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 64, maxAgeSeconds: 7 * 86400 }, precacheFallback: { fallbackURL: '/offline/' } } },
    { urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/pagefind/'), handler: 'CacheFirst', options: { cacheName: `mihwar-runtime-search-${version}`, matchOptions: { ignoreSearch: true }, cacheableResponse: { statuses: [200] }, expiration: { maxEntries: 100, maxAgeSeconds: 7 * 86400 } } },
  ],
});
if (result.warnings.length) throw new Error(result.warnings.join('\n'));
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/pwa.json', JSON.stringify({ version, precached: result.count, bytes: result.size, routes }, null, 2));
console.log(`Workbox: ${result.count} shell assets, ${result.size} bytes, version ${version}.`);
