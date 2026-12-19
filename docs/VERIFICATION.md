# Verification — 2026-12-19 (Amendment 7, v4.1.0)

Release status: **HOLD**. This report contains current branch measurements. Earlier release results remain in docs/history and docs/verification/v4.

| Check | Result |
|---|---|
| build | PASS |
| typecheck | FAIL or missing |
| unit | FAIL or missing |
| e2e | FAIL or missing |
| pages-404 | FAIL or missing |
| links | FAIL or missing |
| browser | FAIL or missing |
| visual | FAIL or missing |
| contract | FAIL or missing |
| contract-production | FAIL or missing |
| lighthouse | FAIL or missing |
| gate-a | FAIL or missing |
| gate-b-c | FAIL or missing |
| baseline-integrity | PASS |
| lighthouse-scores | FAIL or missing |
| browser-budgets | FAIL or missing |
| site-audit | PASS |
| hosted-ci | FAIL or missing |
| gate-e | PASS |
| routes | PASS |
| search-index-size | PASS |

Catalogue: 43 kept; 737 demoted from 780 candidates. Every decision and rule is in [CURATION.md](CURATION.md). Gate E reclassifies published entries from opened-page receipts, checks directory evidence and requires the written review. Review of identity does not verify authenticated features, owner, cost, Arabic support or local coverage.

Routes: 138 base wilaya pages, 86 product pages, 280 numbered pages; both languages. Catalogue and wilaya pages contain at most 24 cards; each numbered page is self-canonical. Pagination works without JavaScript. Static GET queries require JavaScript for filtering.

Icons: 29 fetched, 14 monograms (67.44%). The 70% target is missed; [ICONS.md](ICONS.md) records every remaining host and attempt status. ICO decoding is tested; 16px defaults stay rejected. Frozen visual-fixture icon metadata and assets are preserved separately from production data.

Search: 60 lazy posting shards plus a shared vocabulary/manifest; 49171 bytes raw and 18932 bytes gzip across all files. No posting shard is precached. Exact, prefix, one-edit fuzzy and substring discovery use the same normalization as the tests. Multi-token queries intersect results. BaridiMob and Poste are absent from the candidate snapshot; their specified examples are isolated unit fixtures, not published products.

## Visual gates

| Screen | Desktop % | Tablet % | Mobile % |
|---|---:|---:|---:|
| home | unmeasured | unmeasured | unmeasured |
| wilaya | unmeasured | unmeasured | unmeasured |
| all-apps | unmeasured | unmeasured | unmeasured |
| app-sheet | unmeasured | unmeasured | unmeasured |
| empty-state | unmeasured | unmeasured | unmeasured |
| 404 | unmeasured | unmeasured | unmeasured |

Gate B/C mismatches: unmeasured fixture; unmeasured production. The 36 frozen fixture screenshots measure shared components against unchanged baseline-v2, with limits 1% desktop, 1.75% tablet, 2.5% mobile. Gate C allows 2px; the production contract compares styles while fixture geometry is checked against the freeze. Changing catalogue content is not a comparison to the former seed records.

## Lighthouse mobile

| Route | Performance | Accessibility | Best practices | SEO | LCP ms |
|---|---:|---:|---:|---:|---:|

Primary thresholds: 90/100/95/95. Local and hosted runs use Chromium with --disable-gpu, as in ADR 043; these measurements do not establish physical mobile GPU behavior. Configurations and resource lists are retained in verification/v4.1/lighthouse.json.


PWA: 32 precached assets, 556520 bytes. Product icons and search postings cache on demand. The browser tests cover installed offline catalogue, a visited wilaya/product and an unvisited-page fallback. A first-ever visit without a network connection is unsupported.

## Release and remaining limits

Hosted CI for this implementation has not been recorded. No earlier hosted result authorizes this release.

No Cloudflare deployment or live-site verification is claimed. Wrangler authentication is checked separately before deployment. Release references, if created after all checks pass, are recorded in verification/v4.1/release.json.

Citizen risks: an opened public page can later become unavailable; geographic coverage is unverified; public entry pages do not establish authenticated features, cost or interface language.
