# Verification — 2026-12-17

Release status: **HOLD**. No v2.0.0 release, merge to main or production deployment is claimed.

| Check | Observed result |
|---|---|
| pnpm build | PASS — static output, content and distribution audits |
| astro check | PASS — zero errors/warnings; unused/deprecation hints remain |
| Vitest | PASS — 8 tests covering normalization, coverage, allowlist and link classification |
| Playwright | PASS — 8 tests, both languages: keyboard map, sheet focus/history, no-JS navigation and offline |
| Allowlist | PASS — service/attribution/evidence plus narrowly restricted feedback tier |
| Content | 12 bilingual records published; 18 seeds backlogged |
| Routes | 138 wilaya pages; 24 product pages; 172 total pages |
| Baseline preservation | PASS — no changes since P0 |
| P2 original-content comparison | PASS — all 36 captures; desktop max 0.6711%, mobile max 1.8414% |
| Final production visual comparison | 34/36 outside limits; see table below |
| First-load JS on / | ar: 93.23 KiB gzip; fr: 93.23 KiB gzip |
| External asset requests | ar: 0; fr: 0 |
| axe WCAG checks | PASS — zero automated violations on home/catalogue in both languages |
| PWA | Manifest with 192/512 PNGs; 36 precached assets; version 7680ba101dfcebcf |
| Offline | Visited wilaya/app readable; unvisited page gets localized offline fallback after SW installation |
| First-ever cold offline origin | Not possible before any SW/assets have been downloaded; not claimed |
| Keyboard walkthrough | Arrow map navigation, text-list search, card opening, modal Tab wrap, Escape/focus restoration and Back tested in AR/FR |
| Link observations | 41 GETs: live=15, redirect=11, unknown=15, broken=0; no content changed |
| Cloudflare | whoami unauthenticated; deployment skipped, instructions in DEPLOY.md |

## Visual results

Maximum across languages per screen; unmodified original demo baselines.

| Screen | Desktop % (limit 1) | Mobile % (limit 2.5) |
|---|---:|---:|
| home | 9.22 | 23.76 |
| wilaya | 34.62 | 38.55 |
| all-apps | 36.43 | 45.37 |
| app-sheet | 12.23 | 26.82 |
| empty-state | 2.21 | 16.16 |
| 404 | 1.49 | 3.98 |

The sheet baseline is BaridiMob, whose official entry returned 503 and remains unpublished. The final sheet capture explicitly uses CNAS El Hanaa; this is a content-mismatched comparison, not a claim that the required BaridiMob screen passes. Production copy, record count, category names, truthful cost/coverage labels and required footer credit change geometry. Pixel drift is not waived. Full matrix: verification/VISUAL.md; difference images: design/diff/{ar,fr}/{screen}/{viewport}.png.

## Lighthouse mobile

Simulation: 300ms RTT, 700 Kbit/s throughput, 4× CPU slowdown. Scores are from local production preview, not a deployed origin.

| Route | Performance | Accessibility | Best practices | SEO |
|---|---:|---:|---:|---:|
| / | 65 | 100 | 100 | 100 |
| /wilaya/31/ | 64 | 100 | 100 | 100 |
| /app/baridimob/ | 404 — unpublished | — | — | — |
| /fr/ | 79 | 100 | 100 | 100 |
| /fr/wilaya/31/ | 76 | 100 | 100 | 100 |
| /fr/app/baridimob/ | 404 — unpublished | — | — | — |
| /app/cnas/ | 73 | 100 | 100 | 100 |
| /fr/app/cnas/ | 94 | 100 | 100 | 100 |

No Lighthouse score is invented for either unpublished BaridiMob route. The CNAS product page is measured as an additional evidenced sample.

## Remaining release blockers and citizen risks

1. A national classification does not establish local availability. All 12 records explicitly state this.
2. Public entry pages were inspected, not authenticated accounts or payment flows; external sites may change or be unavailable. Free labels describe public consultation only.
3. Slow-connection performance and remaining production visual differences fail the release targets. No public v2 deployment or release tag should be used until these are resolved or explicitly waived.

Other limitations: no-JS GET search returns the full catalogue; browser Find remains usable. Unknown French URLs use the host's Arabic static 404. Browser installability is checked through manifest/assets and service-worker operation; no physical-device installation or human assistive-technology audit was performed.
