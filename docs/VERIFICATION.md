# Verification — 2026-12-21 (Amendment 10, v5.2.0)

## Amendment 12 follow-up — 2026-12-22 (local, not live)

- Safe payload reduction: production search islands no longer serialize unused full-catalogue props; a browser regression assertion checks both islands. `dist/` fell from 241,740,522 to 162,525,197 bytes (−32.77%), with 1,350 files and 738 HTML files. See [DIST-SIZE-AUDIT.md](DIST-SIZE-AUDIT.md).
- `pnpm check`: PASS — build, Astro check (0 errors/warnings/hints), 60 unit tests, 32 Playwright tests, allowlist, content and licence checks.
- Gate A: 36 Arabic/French baseline comparisons, **0.00%** diff. Gates B/C: 0 fixture and production style/geometry mismatches. Gate E and owner-line audit: PASS; 726 rendered pages, 0 failures.
- `measure-browser`: Arabic/French **104.81 KiB gzip JS total**, **39.29 KiB before LCP**, 0 remote asset requests, 0 axe violations. Default mobile Lighthouse on `/`: 99/100/100/100; `/fr/`: 100/100/100/100; `/wilaya/31/`: 97/100/96/100; `/app/baridimob/`: 99/100/100/100. Local only.
- Pages 404/redirect emulation and offline PWA tests pass. Chromium build tooling is installed explicitly in the deploy workflow.
- Deployment remains **not live**: no Pages deployment and no GitHub Actions Cloudflare secrets were configured at this check. The workflow and setup are in [DEPLOY-ACTIONS.md](DEPLOY-ACTIONS.md); the live-site checks above this note are still pending.
- [HISTORY-CLEANUP.md](HISTORY-CLEANUP.md) inventories 52 reachable commits and proposes, but does not execute, a history rewrite. Verify owner revocation first if the historical key-shaped value is real; explicit owner approval is required before any rewrite.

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
| baseline-v3 | PASS |
| owner-line | PASS |
| zoom-gzip-delta | PASS |
| gate-e | PASS |
| routes | PASS |
| search-index-size | PASS |

Catalogue: 72 of 72 seed rows published; 0 app-only omissions. Channels: 26 Android, 17 iOS, 65 web, 1 USSD. Four unresolved non-app-only channels remain recorded; their products stay published. See [BACKLOG.md](BACKLOG.md).

Tests: 60 unit; 32 browser. All 11 Amendment 8 query examples run against the published catalogue in Arabic and French. Gate E has mutation tests for extra/missing records, seed identity, URL changes and old disqualification patterns.

Routes: 138 base wilaya pages, 144 product pages and 420 numbered pages across both languages. Page size is 24; plain links and pagination work without JavaScript. Query filtering requires JavaScript on the static deployment.

Icons: 50 fetched; 22 monograms (69.44%). Coverage is opportunistic, not a gate. Every failure is in [ICONS.md](ICONS.md). No remote assets are requested by visitors.

Search: 62 lazy shards; 59360 bytes raw / 21894 bytes gzip total. Postings are fetched on demand.

## Gates A/B/C

| Screen | Desktop % | Tablet % | Mobile % |
|---|---:|---:|---:|
| home | 0.0000 | 0.0000 | 0.0000 |
| wilaya | 0.0000 | 0.0000 | 0.0000 |
| all-apps | 0.0000 | 0.0000 | 0.0000 |
| app-sheet | 0.0000 | 0.0000 | 0.0000 |
| empty-state | 0.0000 | 0.0000 | 0.0000 |
| 404 | 0.0000 | 0.0000 | 0.0000 |

36 frozen screenshots in baseline-v3; baseline-v1 and baseline-v2 are unchanged. Tree SHA-256: e879b0d77aebfe5112b63796de92e79441ec63f35588d8eef4f8c78e471d53ad. Limits: 1% desktop, 1.75% tablet, 2.5% mobile. Style mismatches: 0 fixture, 0 production. Maximum fixture geometry deviation: 0px (2px limit).

## Lighthouse mobile

| Route | Performance | Accessibility | Best practices | SEO | LCP ms |
|---|---:|---:|---:|---:|---:|
| / | 97 | 100 | 100 | 100 | 2475 |
| /apps/page/2/ | 100 | 100 | 96 | 100 | 1807 |
| /wilaya/31/ | 99 | 100 | 96 | 100 | 2115 |
| /app/baridimob/ | 99 | 100 | 100 | 100 | 1881 |
| /fr/ | 99 | 100 | 100 | 100 | 2033 |
| /fr/apps/page/2/ | 100 | 100 | 96 | 100 | 1583 |
| /fr/wilaya/31/ | 99 | 100 | 96 | 100 | 2032 |
| /fr/app/baridimob/ | 100 | 100 | 100 | 100 | 1654 |

Unchanged primary thresholds: 90/100/95/95. The harsh simulated-3G profile is also retained in lighthouse.json. Chromium uses --disable-gpu consistently with the frozen gate configuration; this does not measure physical mobile GPU behavior.

ar: 104.81 KiB total gzip JS; 39.29 KiB before LCP (150/60 KiB budgets, inline scripts included).
fr: 104.81 KiB total gzip JS; 39.29 KiB before LCP (150/60 KiB budgets, inline scripts included).

PWA: 32 precached assets, 572113 bytes. Both languages pass installed offline catalogue, visited wilaya/product and unvisited-page fallback tests. A first-ever visit without a network connection cannot install a service worker and is unsupported.

Keyboard: map arrows and the 69-wilaya text list, result navigation, sheet focus trap/Escape/focus restoration, back navigation, and numbered pagination are covered by Chromium tests.

Owner line: 726 rendered pages, 0 failures; UTF-8 bytes 52, SHA-256 e7475b1dae7966ff89d4f692516fc451a6ef18b5a1c9d192a1bf729c3e484315.

Hosted CI: https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/50720956311; source 951ddb29af7e5eed9292b632be97ff4e1dd8e270. Both quality and visual jobs must pass. Only documentation may differ from that source.

Unverified: authenticated product behavior, prices, Arabic interface completeness and the owner-supplied geographic coverage were not independently tested. Failed DNS/TLS/HTTP observations stay unknown, not broken. Editorial summaries use the seed identity plus opened official pages, not crawler promotion.

No Cloudflare deployment or live-site test is implied by these local and GitHub checks. Citizen risks: unavailable official endpoints; seed coverage may not match current operations; a public listing does not establish authenticated functionality.
