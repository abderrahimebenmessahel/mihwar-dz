# Verification — 2026-12-18 (Amendment 6, v4.0.0)

Release gates: **PASS**. Results describe the static build and the hosted CI source below. Cloudflare authentication is unavailable; no deployment or live-site verification is claimed.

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
| baseline-integrity | PASS |
| visual-matrix | PASS |
| route-counts | PASS |
| lighthouse-scores | PASS |
| browser-budgets | PASS |
| site-audit | PASS |
| evidence-bytes | PASS |
| editorial-invariants | PASS |
| postal-routes | PASS |
| localized-404 | PASS |
| Unit / browser tests | 22 / 10 |
| Published / backlogged candidates | 780 / 3 (BaridiMob, Yassir, temtem) |
| Source icons / monograms | 13 / 767 |
| Routes | 138 wilaya pages; 1560 product pages; 3972 total static index pages |
| Published link status | 455 live; 325 unknown |
| Immutable baselines | Original and baseline-v2 unchanged; frozen hashes match |
| Directory evidence bytes | 114 referring-page files hashed; 0 mismatches |
| Pixel failures | 0 of 36 |
| Style / geometry mismatches | 0 fixture; 0 production |
| JavaScript gzip | ar: 102.46 KiB total / 36.95 KiB before LCP; fr: 102.46 KiB total / 36.95 KiB before LCP |
| Site audit | 0 failures |
| PWA | 34 precached assets; 866045 bytes; version 20db0ff36569700b |
| GET observations | 1686 URLs: 826 live; 193 redirects; 667 unknown; 0 confirmed broken |
| Link observation time | 2026-12-18T19:59:19.362Z; weekly history: false |

## Visual matrix

| Screen | Desktop % | Tablet % | Mobile % |
|---|---:|---:|---:|
| home | 0.0000 | 0.0000 | 0.0000 |
| wilaya | 0.0000 | 0.0000 | 0.0000 |
| all-apps | 0.0000 | 0.0000 | 0.0000 |
| app-sheet | 0.0000 | 0.0000 | 0.0000 |
| empty-state | 0.0000 | 0.0000 | 0.0000 |
| 404 | 0.0000 | 0.0000 | 0.0000 |

These 36 frozen fixture comparisons measure the shared components against the owner-authorized baseline-v2. They do not compare 780 changing content records to the former seed catalogue. Original screenshots remain unchanged. Limits are 1% desktop, 1.75% tablet and 2.5% mobile. Production computed styles and geometry pass the separate contracts; geometry permits 2px and requires identical grid columns.

## Lighthouse mobile

| Route | Performance | Accessibility | Best practices | SEO | LCP ms | Harsh performance |
|---|---:|---:|---:|---:|---:|---:|
| / | 99 | 100 | 100 | 100 | 1935 | 86 |
| /apps/ | 100 | 100 | 100 | 100 | 1884 | 85 |
| /wilaya/31/ | 99 | 100 | 100 | 100 | 2126 | 78 |
| /app/activite-univ-batna2-dz/ | 100 | 100 | 100 | 100 | 1658 | 87 |
| /fr/ | 100 | 100 | 100 | 100 | 1582 | 86 |
| /fr/apps/ | 100 | 100 | 100 | 100 | 1732 | 89 |
| /fr/wilaya/31/ | 100 | 100 | 100 | 100 | 1656 | 86 |
| /fr/app/activite-univ-batna2-dz/ | 100 | 100 | 100 | 100 | 1507 | 89 |

The primary mobile gate remains 90/100/95/95. The secondary profile uses 300ms RTT, 700Kbit/s and 4× CPU slowdown, with performance target 75. Actual configurations, Chrome flags and resource lists are in verification/v4/lighthouse.json. JS budgets include inline scripts: 150KiB total and 60KiB before LCP. The PWA precaches the shell; product icons are cached on demand (ADR 042).

Lighthouse uses --disable-gpu on local and hosted machines (ADR 043). Cold Windows runs with host GPU initialization scored 71–89 on Arabic home; this behavior is unresolved. Blocking the service worker scored 78; disabling the host GPU scored 99 with zero blocking time. Diagnostic summaries are retained alongside the report. Controlled compositor measurements do not establish physical mobile GPU performance.

## Evidence and coverage

All 780 directory-discovered platform identities are published with bilingual editorial, an exact referring-page URL and its SHA-256 receipt. Normalized hosts are the identity unless an exact path or store-listing query is declared in data/platform-splits.yaml. There is one primary channel per record. See COVERAGE.md for sector counts and the raw URL appendix; BACKLOG.md records missing store referrals. Ownership, costs, Arabic support and local availability stay unverified where the sources do not establish them. National is an indexing fallback with a bilingual caveat.

Invalid TLS, HTTP-only targets, missing titles and unknown availability remain published with their observed status. Directory provenance does not prove a destination is secure or working. Successful source retrieval dates and status receipts are retained; unknown responses are not labeled broken. Descriptive translations are marked automatic and official names are preserved.

## Observed limits

Without JavaScript the catalogue is readable in pages of 48; GET queries do not filter static HTML. Search loads Pagefind and result chunks on demand. The keyboard walkthrough covers map arrows, the 69-item text list, result navigation, sheet focus trapping, Escape and history restoration. Offline tests cover visited wilaya/product pages and an unvisited-page fallback after service worker installation. A first-ever offline visit is unsupported. Icons not previously cached can be absent offline.

Hosted CI: https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/50377064331, source 365510f0da6784b42298e87a9b594fa4d4ee6c68. Both quality and visual jobs passed; only documentation and this report generator differ from that source. Hosted measurements are retained separately in verification/v4/. Release commit `e3bafba051d33f4c21cacf8173de215733eb562c` is on `main` and tagged `v4.0.0`. Tag-triggered CI passed both quality and visual jobs: https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/50380211562. Cloudflare deployment was not attempted because Wrangler is unauthenticated; no live-site verification or preview URL is claimed. The release refs and tag CI receipt are in `verification/v4/release.json`.

Citizen risks: insecure or unavailable external destinations; unverified geographic availability; public pages do not establish authenticated functions, costs or interface-language coverage.
