# Verification — 2026-12-18 (Amendment 5, v3.0.1)

Release gates: **PASS**. Measurements use the local static build. Deployment status is recorded in DEPLOY.md.

| Check | Observed result |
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
| hosted-ci | PASS |
| Unit / browser tests | 14 / 10 |
| Published / held seeds | 25 / 20 |
| Source icons / monograms | 15 / 10 |
| Routes | 138 wilaya pages; 50 product pages; postal redirects in both locales |
| Immutable original baseline | unchanged |
| Pixel failures | 0 of 36 |
| Style / geometry mismatches | 0 fixture; 0 production |
| JavaScript gzip | ar: 102.05 KiB total / 36.53 KiB before LCP; fr: 102.05 KiB total / 36.53 KiB before LCP |
| Site audit | 0 failures |
| PWA | 154 precached assets; version d5af2e3670f99f4f |
| Weekly-style GET observations | 59 responding; 22 unknown; 0 confirmed broken |

## Visual matrix

| Screen | Desktop % | Tablet % | Mobile % |
|---|---:|---:|---:|
| home | 0.0000 | 0.0000 | 0.0000 |
| wilaya | 0.0000 | 0.0000 | 0.0000 |
| all-apps | 0.0000 | 0.0000 | 0.0000 |
| app-sheet | 0.0000 | 0.0000 | 0.0000 |
| empty-state | 0.0000 | 0.0000 | 0.0000 |
| 404 | 0.0000 | 0.0000 | 0.0000 |

Gate A compares the shared-component frozen fixtures with the owner-authorized baseline-v2. Original screenshots remain unchanged. Limits are 1% desktop, 1.75% tablet and 2.5% mobile. Gate B checks computed styles; the secondary web CTA is exercised on the payment record because the published BaridiMob has verified store channels only. Gate C permits 2px geometry variance and requires identical grid column counts.

## Lighthouse mobile

| Route | Performance | Accessibility | Best practices | SEO | LCP ms | Harsh performance |
|---|---:|---:|---:|---:|---:|---:|
| / | 97 | 100 | 100 | 100 | 2328 | 86 |
| /apps/ | 99 | 100 | 96 | 100 | 1881 | 83 |
| /wilaya/31/ | 98 | 100 | 96 | 100 | 2407 | 87 |
| /app/baridimob/ | 99 | 100 | 100 | 100 | 1881 | 85 |
| /fr/ | 100 | 100 | 100 | 100 | 1503 | 84 |
| /fr/apps/ | 100 | 100 | 100 | 100 | 1580 | 91 |
| /fr/wilaya/31/ | 100 | 100 | 100 | 100 | 1655 | 88 |
| /fr/app/baridimob/ | 100 | 100 | 100 | 100 | 1654 | 89 |

Default mobile is the Amendment 4/5 primary gate: 90/100/95/95. The secondary profile uses 300ms RTT, 700Kbit/s and 4× CPU slowdown; target 75. Resource lists and actual configurations are in verification/v3/lighthouse.json. JS budgets include inline scripts: 150KiB total and 60KiB before LCP.

## Observed limits

The catalogue contains only successfully fetched, provenance-backed HTTPS channels; dates refer to those actual observations. A later unknown response is reported without inventing a broken status. Cost, Arabic interface support and local availability remain unverified where labeled.

Without JavaScript the catalogue is readable in pages of 48; GET queries do not filter static HTML. Search loads Pagefind and result chunks on demand. The keyboard walkthrough covers map arrows, the 69-item text list, result navigation, sheet focus trapping, Escape and history restoration. Offline checks cover previously visited wilaya/product pages and an unvisited-page fallback after service worker installation. A first-ever offline visit is unsupported.

Citizen risks: external channels can become unavailable after checking; national classification does not establish local availability; public pages do not verify authenticated functions, costs or language coverage.

Hosted CI: https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/50242473766. Both visual and quality jobs passed on a6af92b3d174e81b299844c0d5ceadee167b339d; only documentation/report-generation changes are permitted after this source check. The earlier v3.0.0 tag is retained with its failed hosted checks; v3.0.1 contains the CI corrections.
