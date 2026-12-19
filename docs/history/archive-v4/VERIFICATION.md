# Verification — 2026-12-19 (Amendment 7, v4.1.0)

Release status: **PASS**. This report contains current branch measurements. Earlier release results remain in docs/history and docs/verification/v4.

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

Test results: 34 unit tests; 13 browser tests. Four named audit regressions: rejects-university-activities-page, rejects-legislation-subpage, rejects-client-at-home-section and rejects-ccomptes-news-heading. Production browser tests cover lazy shards, Arabic queries in French, one-edit matching, AND terms, query clearing, keyboard focus and no-JavaScript pagination.

Catalogue: 43 kept; 737 demoted from 780 candidates. Every decision and rule is in [CURATION.md](CURATION.md). Gate E reclassifies published entries from opened-page receipts, checks directory evidence and requires the written review. Review of identity does not verify authenticated features, owner, cost, Arabic support or local coverage.

Routes: 138 base wilaya pages, 86 product pages, 280 numbered pages; both languages. Catalogue and wilaya pages contain at most 24 cards; each numbered page is self-canonical. Pagination works without JavaScript. Static GET queries require JavaScript for filtering.

Icons: 29 fetched, 14 monograms (67.44%). The 70% target is missed. Failed attempts were mostly HTTP 404 (39), then under-32px images (5), one entry timeout and one image above the decode pixel cap. [ICONS.md](ICONS.md) records every remaining host and attempt status. ICO decoding is tested; 16px defaults stay rejected. Frozen visual-fixture icon metadata and assets are preserved separately from production data.

Search: 60 lazy posting shards plus a shared vocabulary/manifest; 49171 bytes raw and 18932 bytes gzip across all files. No posting shard is precached. Exact, prefix, one-edit fuzzy and substring discovery use the same normalization as the tests. Multi-token queries intersect results. BaridiMob and Poste are absent from the candidate snapshot; their specified examples are isolated unit fixtures, not published products.

## Visual gates

| Screen | Desktop % | Tablet % | Mobile % |
|---|---:|---:|---:|
| home | 0.0274 | 0.0410 | 0.0000 |
| wilaya | 0.0113 | 0.0184 | 0.0368 |
| all-apps | 0.0195 | 0.0356 | 0.0395 |
| app-sheet | 0.0274 | 0.0410 | 0.0000 |
| empty-state | 0.0000 | 0.0000 | 0.0000 |
| 404 | 0.0000 | 0.0000 | 0.0000 |

Gate B/C mismatches: 0 fixture; 0 production. Maximum fixture geometry deviation: 0px. The 36 frozen fixture screenshots measure shared components against unchanged baseline-v2, with limits 1% desktop, 1.75% tablet, 2.5% mobile. Gate C allows 2px; the production contract compares styles while fixture geometry is checked against the freeze. Changing catalogue content is not a comparison to the former seed records.

## Lighthouse mobile

| Route | Performance | Accessibility | Best practices | SEO | LCP ms |
|---|---:|---:|---:|---:|---:|
| / | 99 | 100 | 100 | 100 | 1935 |
| /apps/page/2/ | 100 | 100 | 100 | 100 | 1882 |
| /wilaya/31/ | 100 | 100 | 100 | 100 | 1881 |
| /app/alumni-univ-setif-dz/ | 99 | 100 | 100 | 100 | 1881 |
| /fr/ | 99 | 100 | 100 | 100 | 1879 |
| /fr/apps/page/2/ | 100 | 100 | 100 | 100 | 1507 |
| /fr/wilaya/31/ | 99 | 100 | 100 | 100 | 1882 |
| /fr/app/alumni-univ-setif-dz/ | 100 | 100 | 100 | 100 | 1505 |

Primary thresholds: 90/100/95/95. Local and hosted runs use Chromium with --disable-gpu, as in ADR 043; these measurements do not establish physical mobile GPU behavior. Configurations and resource lists are retained in verification/v4.1/lighthouse.json.

ar: 102.30 KiB total JavaScript gzip; 36.78 KiB before LCP. Budgets include inline scripts: 150/60 KiB.
fr: 102.30 KiB total JavaScript gzip; 36.78 KiB before LCP. Budgets include inline scripts: 150/60 KiB.

PWA: 32 precached assets, 556526 bytes. Product icons and search postings cache on demand. The browser tests cover installed offline catalogue, a visited wilaya/product and an unvisited-page fallback. A first-ever visit without a network connection is unsupported.

Keyboard walkthrough: the 69-wilaya text list and map arrows, search result navigation, sheet focus trap, Escape close and focus restoration, browser-back restoration, and plain-link pagination are covered in Chromium.

## Release and remaining limits

Hosted CI: https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/50436202853, source 72e8ea9268795a434190550aa90658a6e9c148ec. The report checks both quality and visual jobs and that only documentation/report generation differs from that source.

No Cloudflare deployment or live-site verification is claimed: Wrangler reported unauthenticated on 2026-12-19. See [DEPLOY.md](DEPLOY.md) for Pages setup steps.

Citizen risks: an opened public page can later become unavailable; geographic coverage is unverified; public entry pages do not establish authenticated features, cost or interface language.
