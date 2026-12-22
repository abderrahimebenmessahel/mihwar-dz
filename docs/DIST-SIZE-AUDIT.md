# Static build size audit

Measured 2026-12-22. File sizes are uncompressed bytes; “MiB” divides by 1,048,576.

## Before → after

| Metric | Before | After |
|---|---:|---:|
| Files | 1,350 | 1,350 |
| `dist/` bytes | 241,740,522 (230.54 MiB) | 162,525,197 (155.00 MiB) |
| HTML files | 738 | 738 |
| HTML bytes | 236,177,696 | 156,962,607 |
| Largest HTML | 420,481 | 260,278 |
| Total reduction | — | 79,215,325 bytes (32.77%) |

`du -sh dist` equivalent: **230.54 MiB before; 155.00 MiB after**. HTML gzip size measured file-by-file after the fix: 19,175,176 bytes across 738 pages (gzip files individually, not a transfer estimate for the site as a whole).

## Top 20 largest files

All are server-rendered wilaya pages, not accidental dump files. This is the post-change ranking; the previous maximum was 420,481 bytes.

| Path | Bytes after |
|---|---:|
| `wilaya/34/page/1/index.html` | 260,278 |
| `wilaya/46/page/1/index.html` | 260,248 |
| `wilaya/34/index.html` | 260,243 |
| `wilaya/46/index.html` | 260,213 |
| `wilaya/48/page/1/index.html` | 260,191 |
| `wilaya/26/page/1/index.html` | 260,190 |
| `wilaya/17/page/1/index.html` | 260,189 |
| `wilaya/21/page/1/index.html` | 260,176 |
| `wilaya/29/page/1/index.html` | 260,172 |
| `wilaya/05/page/1/index.html` | 260,168 |
| `wilaya/06/page/1/index.html` | 260,167 |
| `wilaya/13/page/1/index.html` | 260,161 |
| `wilaya/18/page/1/index.html` | 260,157 |
| `wilaya/48/index.html` | 260,156 |
| `wilaya/26/index.html` | 260,155 |
| `wilaya/17/index.html` | 260,154 |
| `wilaya/02/page/1/index.html` | 260,152 |
| `wilaya/19/page/1/index.html` | 260,148 |
| `wilaya/21/index.html` | 260,141 |
| `wilaya/29/index.html` | 260,137 |

## Totals by top-level path

The `fr` total includes its nested wilaya pages; wilaya and other entries are listed only at the first path component.

| Top-level path | Files after | Bytes after |
|---|---:|---:|
| `fr/` | 369 | 76,886,910 |
| `wilaya/` | 276 | 69,223,750 |
| `app/` | 72 | 7,369,180 |
| `maps/` | 72 | 2,449,649 |
| `__fixture/` | 12 | 2,027,366 |
| `apps/` | 4 | 785,021 |
| `og/` | 15 | 1,301,611 |
| `catalogue/` | 216 | 650,952 |
| `icons/` | 210 | 494,705 |
| `_astro/` | 15 | 446,775 |
| `search/` | 1 | 199,222 |
| `/index.html` | 1 | 177,929 |
| `offline/` | 1 | 97,783 |
| `404/` | 1 | 97,723 |
| `/404.html` | 1 | 97,723 |
| `fonts/` | 3 | 81,324 |
| `search-index/` | 63 | 59,360 |
| `/sitemap.xml` | 1 | 46,831 |
| `licences/` | 10 | 23,806 |
| remaining root files | 7 | 7,577 |

## Counts by extension

| Extension | Count after | Bytes after |
|---|---:|---:|
| `.html` | 738 | 156,962,607 |
| `.svg` | 73 | 2,450,505 |
| `.png` | 17 | 1,346,228 |
| `.json` | 279 | 710,312 |
| `.webp` | 208 | 450,088 |
| `.js` | 14 | 403,365 |
| `.woff2` | 5 | 129,840 |
| `.xml` | 1 | 46,831 |
| `.txt` | 11 | 23,900 |
| `.webmanifest` | 2 | 1,051 |
| no extension | 2 | 470 |

## Cause and scope

The largest HTML was not a copied design/test artifact. Every production catalogue and wilaya page serialized the same page-sized app objects into each of two `SearchIsland` props, even though non-home search already fetches its search shards and cards on demand. Those props are now omitted from production islands; the static result cards and route content are unchanged. One representative wilaya page fell from 420,446 to 260,243 bytes. HTML still dominates because localized product-card markup is server-rendered across 69 wilayas and paginated routes; retaining it supports static/JavaScript-disabled reading and the current visual/accessibility gates.

The `__fixture/` routes are generated for frozen visual tests and are excluded from sitemap and PWA precache; they account for about 2.0 MB at the root plus the French-prefixed fixture files. No `design/`, baseline screenshots, verification reports, Playwright reports or `test-results/` copies appeared in `dist/`. Public map SVGs, category OG PNGs, product icons, fonts and generated catalogue/search files are expected static assets, not dumps. No image, map or design asset was removed.

Validation after this safe change: `pnpm build` and `pnpm check` pass; 60 unit tests and 32 browser tests pass; visual Gate A is 0.00% for 36 screens; fixture and production Gates B/C have 0 style/geometry mismatches; Gate E curation and owner line pass (726 pages, 0 failures). Local browser audit reports no remote asset requests. These results are local, not evidence of a live deployment.

The lazy-search browser test now also asserts that neither production search island serializes `apps`; the four pagination/search tests pass with that regression assertion. Pages emulation returns localized 404 responses and the existing four BaridiWeb → BaridiMob redirects. The installed offline tests remain part of the 32-browser-test suite; a first-ever offline visit cannot install a service worker.

## Post-change local mobile Lighthouse (not live)

Simulated default mobile profile, Chromium `--disable-gpu`, 2026-12-22. This is not a production-origin test or a physical mobile-device measurement.

| Route | Performance | Accessibility | Best practices | SEO |
|---|---:|---:|---:|---:|
| `/` | 99 | 100 | 100 | 100 |
| `/fr/` | 100 | 100 | 100 | 100 |
| `/wilaya/31/` | 97 | 100 | 96 | 100 |
| `/app/baridimob/` | 99 | 100 | 100 | 100 |
| `/apps/page/2/` | 100 | 100 | 96 | 100 |
| `/fr/apps/page/2/` | 100 | 100 | 96 | 100 |
| `/fr/wilaya/31/` | 99 | 100 | 96 | 100 |
| `/fr/app/baridimob/` | 100 | 100 | 100 | 100 |

Measured first-page JavaScript in both locales: **104.81 KiB gzip total, 39.29 KiB before LCP**; 0 external asset requests and 0 axe violations. Raw local reports are ignored under `artifacts/`; the workflow's quality job can publish fresh hosted artifacts. Live metadata, PWA, owner-line bytes, routes and Lighthouse remain pending until deployment succeeds.
