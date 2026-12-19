# Verification — 2026-12-19 (Amendment 8, v5.0.0)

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
| routes | PASS |
| search-index-size | PASS |

Catalogue: 72 of 72 seed rows published; 0 app-only omissions. Channels: 26 Android, 17 iOS, 65 web, 1 USSD. Four unresolved non-app-only channels remain recorded; their products stay published. See [BACKLOG.md](BACKLOG.md).

Tests: 47 unit; 16 browser. All 11 Amendment 8 query examples run against the published catalogue in Arabic and French. Gate E has mutation tests for extra/missing records, seed identity, URL changes and old disqualification patterns.

Routes: 138 base wilaya pages, 144 product pages and 420 numbered pages across both languages. Page size is 24; plain links and pagination work without JavaScript. Query filtering requires JavaScript on the static deployment.

Icons: 50 fetched; 22 monograms (69.44%). The 85% expectation is not met; it is not one of E1–E5. Every failure is in [ICONS.md](ICONS.md). No remote assets are requested by visitors.

Search: 62 lazy shards; 55326 bytes raw / 21520 bytes gzip total. Postings are fetched on demand.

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
| / | 99 | 100 | 100 | 100 | 2101 |
| /apps/page/2/ | 100 | 100 | 96 | 100 | 1881 |
| /wilaya/31/ | 99 | 100 | 96 | 100 | 1965 |
| /app/baridimob/ | 99 | 100 | 100 | 100 | 1955 |
| /fr/ | 99 | 100 | 100 | 100 | 1803 |
| /fr/apps/page/2/ | 100 | 100 | 96 | 100 | 1584 |
| /fr/wilaya/31/ | 99 | 100 | 100 | 100 | 1881 |
| /fr/app/baridimob/ | 100 | 100 | 100 | 100 | 1655 |

Unchanged primary thresholds: 90/100/95/95. The harsh simulated-3G profile is also retained in lighthouse.json. Chromium uses --disable-gpu consistently with the frozen gate configuration; this does not measure physical mobile GPU behavior.

ar: 101.95 KiB total gzip JS; 36.43 KiB before LCP (150/60 KiB budgets, inline scripts included).
fr: 101.95 KiB total gzip JS; 36.43 KiB before LCP (150/60 KiB budgets, inline scripts included).

PWA: 32 precached assets, 559762 bytes. Both languages pass installed offline catalogue, visited wilaya/product and unvisited-page fallback tests. A first-ever visit without a network connection cannot install a service worker and is unsupported.

Keyboard: map arrows and the 69-wilaya text list, result navigation, sheet focus trap/Escape/focus restoration, back navigation, and numbered pagination are covered by Chromium tests.

Hosted CI: https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/50538534617; source 86628fb40a019460b63e69c8fc0da9deefb43a81. Both quality and visual jobs must pass. Only documentation may differ from that source.

Unverified: authenticated product behavior, prices, Arabic interface completeness and the owner-supplied geographic coverage were not independently tested. Failed DNS/TLS/HTTP observations stay unknown, not broken. Editorial summaries use the seed identity plus opened official pages, not crawler promotion.

No Cloudflare deployment or live-site test is implied by these local and GitHub checks. Citizen risks: unavailable official endpoints; seed coverage may not match current operations; a public listing does not establish authenticated functionality.
