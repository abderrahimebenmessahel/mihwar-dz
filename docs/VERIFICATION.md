# Verification — 2026-12-17 (Amendment 4)

Release gates: **PASS**. Deployment is unavailable: Cloudflare CLI is unauthenticated.

| Check | Observed result |
|---|---|
| pnpm build | PASS; static output, content, allowlist and shipped licence audits |
| astro check | PASS; 0 errors, 0 warnings, 0 hints |
| Vitest | PASS; 9 tests |
| Playwright | PASS; 9 tests, both languages, keyboard/focus/history/no-JS/offline |
| Products / backlog | 30 / 0; dated probes validated |
| Routes | 138 wilaya pages, 60 product pages; 208 production index documents |
| A: identical-content pixels | 0/36 failures; immutable baseline preserved: true |
| B: computed styles | 0 fixture, 0 production mismatches |
| C: geometry | 0 mismatches; ≤2px bounds/width/hero height, exact columns |
| D: masked production | Informational; table below |
| JavaScript, including inline | ar: total 100.02, pre-LCP 2.19 KiB gzip; fr: total 100.02, pre-LCP 34.50 KiB gzip |
| External assets / automated WCAG violations | 0 / 0 on home/catalogue, both languages |
| PWA | 192/512 icons; 29 precached assets; version abeb91eb4118d96e |
| Offline | Visited wilaya/app readable; unvisited page gets localized offline fallback after SW installation |
| Static error documents | Root, French and nested French unknown paths return 404 in correct locale (Pages emulator) |
| No-JS query | Full 30-product catalogue and visible localized full-results notice |

## Visual matrix

| Screen | A desktop % | A tablet % | A mobile % | D masked max % (informational) |
|---|---:|---:|---:|---:|
| home | 0.1422 | 0.1671 | 0.1095 | 24.71 |
| wilaya | 0.0873 | 0.1227 | 0.4275 | 49.62 |
| all-apps | 0.1019 | 0.1122 | 0.5816 | 50.41 |
| app-sheet | 0.0795 | 0.1056 | 0.1277 | 23.87 |
| empty-state | 0.7544 | 0.7706 | 0.7118 | 16.27 |
| 404 | 0.3531 | 0.3910 | 0.9506 | 0.52 |

Gate A limits: 1% at 1440, 2.5% at 390; the retained tablet limit is 1.75%. Baselines are unchanged. B uses the original web-only CTA variant for the web-only production record; fixture BaridiMob retains the download variant. D masks text rectangles in both images, with full unequal-page extents preserved; content-driven layout differences remain visible. Full JSON and per-screen tables: verification/.

## Lighthouse mobile

| Route | Before → final performance | LCP ms before → final | A11y / BP / SEO | Harsh performance |
|---|---:|---:|---|---:|
| / | 75 → 97 | 3390 → 2280 | 100 / 100 / 100 | 79 |
| /wilaya/31/ | 88 → 98 | 3458 → 2110 | 100 / 96 / 100 | 85 |
| /app/baridimob/ | 97 → 99 | 2403 → 1803 | 100 / 100 / 100 | 85 |
| /fr/ | 98 → 99 | 2258 → 1805 | 100 / 100 / 100 | 84 |
| /fr/wilaya/31/ | 96 → 99 | 2557 → 1803 | 100 / 100 / 100 | 84 |
| /fr/app/baridimob/ | 100 → 100 | 1353 → 1504 | 100 / 100 / 100 | 90 |

Before product sample is CNAS because BaridiMob was absent; the final product is BaridiMob. These are explicitly different product comparators. Default mobile is primary (90/100/95/95); 300ms RTT, 700Kbit/s, 4× CPU is secondary (target 75). All measurements use local static preview, not deployed hosting. The unchanged design's 11px text yields BP 96 on Arabic wilaya.

## Limitations and citizen risks

1. National classification is not verified local availability.
2. Several entry links did not respond; availability is unknown and external pages can change.
3. Public entry/store pages do not verify authenticated features, paid functions or interface language; unverified values are labeled.

No-JS queries show the complete catalogue, not filtered results. First-ever offline visits cannot work before the origin's assets/service worker have been downloaded. Installability and keyboard behavior are browser-tested; no physical-device or human assistive-technology audit is claimed. Cloudflare deployment was skipped; instructions are in DEPLOY.md.
