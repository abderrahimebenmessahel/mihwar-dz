# Verification — 2026-12-19 (Amendment 9, v5.1.0)

Release status: **PASS**. Current measurements only; earlier releases are archived.

| Check | Result |
|---|---|
| build | PASS |
| typecheck | PASS |
| unit | PASS |
| e2e | PASS |
| pages-404 | PASS |
| links | PASS |
| browser | PASS |
| visual | PASS |
| contract | PASS |
| contract-production | PASS |
| lighthouse | PASS |
| source-inputs | PASS |
| gate-a | PASS |
| gate-b-c | PASS |
| baseline-integrity | PASS |
| lighthouse-scores | PASS |
| browser-budgets | PASS |
| site-audit | PASS |
| hosted-ci | PASS |
| gate-e | PASS |
| listing-order | PASS |
| routes | PASS |
| search-index-size | PASS |

Catalogue: 72 of 72 seed rows published; 0 app-only omissions. Channels: 26 Android, 17 iOS, 65 web, 1 USSD. Four unresolved non-app-only channels remain recorded; their products stay published. See [BACKLOG.md](BACKLOG.md).

Tests: 55 unit; 26 browser. All 11 Amendment 8 query examples run against the published catalogue in Arabic and French. Gate E has mutation tests for extra/missing records, seed identity, URL changes and old disqualification patterns.

Routes: 138 base wilaya pages, 144 product pages and 420 numbered pages across both languages. Page size is 24; plain links and pagination work without JavaScript. Query filtering requires JavaScript on the static deployment.

Icons: 50 fetched; 22 monograms (69.44%). Coverage is opportunistic, not a gate. Every failure is in [ICONS.md](ICONS.md). No remote assets are requested by visitors.

Amendment 9: 26 mobile-app products, 46 without a resolved store (45 web-only and 1 USSD-only). 564 production listing routes pass E6. All use resolved Android/iOS first, seed editorialRank ascending (missing = 9999), Arabic locale name for ties. The same key orders search matches and category/filter memberships; wilaya pages keep local/national grouping outside the key. Home membership is unchanged. Cards and sheets use Android/iOS/web/USSD with only the first channel filled. Frozen fixtures bypass production ordering.

The Oran browser example conflicts with the mandatory rank key and unchanged seed scopes. Actual local order is Heetch (52), inDrive (53), SeorMob (62); Yassir is national. Tests enforce the formal comparator instead of inventing coverage or a product-specific exception.

Search: 62 lazy shards; 59360 bytes raw / 21894 bytes gzip total. Postings are fetched on demand.

## Gates A/B/C

| Screen | Desktop % | Tablet % | Mobile % |
|---|---:|---:|---:|
| home | 0.0274 | 0.0410 | 0.0000 |
| wilaya | 0.0113 | 0.0184 | 0.0368 |
| all-apps | 0.0195 | 0.0356 | 0.0395 |
| app-sheet | 0.0328 | 0.0473 | 0.0186 |
| empty-state | 0.0000 | 0.0000 | 0.0000 |
| 404 | 0.0000 | 0.0000 | 0.0000 |

36 frozen screenshots; baseline-v2 is unchanged. Limits: 1% desktop, 1.75% tablet, 2.5% mobile. Style mismatches: 0 fixture, 0 production. Maximum fixture geometry deviation: 0px (2px limit). These compare identical fixture content and production styles, not old copy against new copy.

## Lighthouse mobile

| Route | Performance | Accessibility | Best practices | SEO | LCP ms |
|---|---:|---:|---:|---:|---:|
| / | 98 | 100 | 100 | 100 | 2252 |
| /apps/page/2/ | 100 | 100 | 96 | 100 | 1807 |
| /wilaya/31/ | 99 | 100 | 96 | 100 | 2031 |
| /app/baridimob/ | 99 | 100 | 100 | 100 | 1805 |
| /fr/ | 100 | 100 | 100 | 100 | 1730 |
| /fr/apps/page/2/ | 100 | 100 | 96 | 100 | 1583 |
| /fr/wilaya/31/ | 99 | 100 | 96 | 100 | 2040 |
| /fr/app/baridimob/ | 100 | 100 | 100 | 100 | 1655 |

Unchanged primary thresholds: 90/100/95/95. The harsh simulated-3G profile is also retained in lighthouse.json. Chromium uses --disable-gpu consistently with the frozen gate configuration; this does not measure physical mobile GPU behavior.

ar: 102.39 KiB total gzip JS; 36.87 KiB before LCP (150/60 KiB budgets, inline scripts included).
fr: 102.39 KiB total gzip JS; 36.87 KiB before LCP (150/60 KiB budgets, inline scripts included).

PWA: 32 precached assets, 564534 bytes. Both languages pass installed offline catalogue, visited wilaya/product and unvisited-page fallback tests. A first-ever visit without a network connection cannot install a service worker and is unsupported.

Keyboard: map arrows and the 69-wilaya text list, result navigation, sheet focus trap/Escape/focus restoration, back navigation, and numbered pagination are covered by Chromium tests.

Hosted CI: https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/50553669939; source 61efe558d23cdd71d7e74ebf95bbb32e7d2a7b71. Both quality and visual jobs must pass. Only documentation may differ from that source.

Unverified: authenticated product behavior, prices, Arabic interface completeness and the owner-supplied geographic coverage were not independently tested. Failed DNS/TLS/HTTP observations stay unknown, not broken. Editorial summaries use the seed identity plus opened official pages, not crawler promotion.

No Cloudflare deployment or live-site test is implied by these local and GitHub checks. Citizen risks: unavailable official endpoints; seed coverage may not match current operations; a public listing does not establish authenticated functionality.
