# Amendment 4 performance evidence

Measurements use Lighthouse 12 mobile simulation, a fresh Chrome profile and local static preview. Default throttling is the primary gate; 300ms / 700Kbit/s / 4× CPU is reported separately. Raw JSON lives in `artifacts/perf/<stage>/`; compact results will be committed under `docs/verification/`.

## Baseline and staged evidence

Staged scores are recorded after each distinct visual/performance change. Baseline → fonts → optimized poster/native idle renderer → intrinsic card containment and metric fallback. This sequence is retained rather than treating asynchronous Lighthouse samples as a single causal experiment. The initial home LCP candidate was the hero subtitle, with simulated TTFB 450ms and render delay 2940ms. At the map stage Lighthouse records an image LCP and successful preload discovery on home/wilaya. The replaced image node is unavailable to Lighthouse's late DOM-node audit; the final browser observer retains the element at candidate emission. The map-stage wilaya trace breakdown is TTFB 6ms, resource delay 32ms, load 4ms, render 158ms (observed trace, distinct from simulated LCP).

## Before

Default performance, AR/FR: home 75/98; wilaya 31 88/96; CNAS product 97/100. LCP ms: 3390/2258, 3458/2557, 2403/1353 respectively. All other categories: 100. BaridiMob was absent, so CNAS is the explicitly identified pre-change product comparator.

## Fonts and restored publication

Fourteen Fontsource CSS imports were replaced by five WOFF2 files: IBM Arabic+Latin merged at 400, 600 and 700; Plus Jakarta Latin variable; JetBrains Mono Latin 400. IBM 500 occurs only on the non-free sheet cost label, mapped to 400. All reference BaridiMob labels keep their original 400/600/700 weights. `scripts/build-fonts.py` reproduces the merged subsets using FontTools + Brotli; binaries are committed so deployment needs no Python. Local metric fallback aliases retain the reference font-family declaration. One current-language body preload, `font-display: swap` throughout.

Post-font default performance AR/FR: home 86/99, wilaya 77/98, BaridiMob 98/100. LCP ms: 3210/2105, 3005/2105, 2103/1353. This stage also restores 30 records and the reference backdrop-filter declarations (the CSS optimizer had discarded unprefixed declarations). It is not a controlled fonts-only causal comparison. The Arabic wilaya best-practices score was 96; other non-performance scores were 100. Original-contract collection overlapped early measurements; final release measurements run without concurrent browser tests.

## SVG poster and idle renderer

The initial map is a 600×540 external SVG image with async decoding and high fetch priority. SVGO multipass precision 2 yields a 32,385-byte home poster. All 69 selected variants are generated from the same React map; labels remain HTML. A preload is present on home/wilaya routes. After Astro's native `client:idle`, a small React renderer adapter awaits fonts, poster decoding, two animation frames and idle before importing React DOM. This keeps the static candidate paint ahead of the large renderer import. The interactive map replaces its image on the following frame.

## Measurement definitions

Inline executable scripts are counted individually as gzip bytes in both total and critical JS; structured-data JSON is excluded. The initial network-only measurement has been superseded by this conservative accounting.

## Post-poster checkpoint

Default performance AR/FR: home 90/99; wilaya 81/99; BaridiMob 95/100. LCP ms: 2850/1954, 2404/1955, 2709/1504. Arabic wilaya CLS was 0.294, attributed by Lighthouse to IBM 600/700 loading and rewrapping the toolbar. LCP improved while layout instability remained the primary score penalty. `scripts/inspect-fonts.mjs` measured quick-link text: Segoe UI at 96% is closer to IBM than Arial at 100%; the fallback now uses that measured adjustment, with Arial/Liberation at 118% as its next choice.

## Paint containment checkpoint

Below-fold result cards use `content-visibility:auto` with `contain-intrinsic-size:auto 190px`. Full-page Chromium screenshots otherwise contain empty offscreen cards, even after a scroll walkthrough (the browser culls them again on return to the top). Visual capture explicitly sets those cards' `content-visibility:visible` to paint every descendant. It changes no size, spacing, colour or text and applies no pixel mask to Gate A. Runtime code retains automatic culling; Lighthouse measures it unchanged. No baseline is rewritten. No permanent `will-change` is added.

Default AR/FR scores after paint/fallback: home 95/99; wilaya 96/100; BaridiMob 95/100. Harsh: 71/87, 73/82, 73/90. The remaining Arabic cost is font transfer. The final subset preserves all shipped strings, Latin-1, the Arabic alphabet, combining marks and Arabic digits, with every OpenType layout feature retained. Merged IBM files decrease from 55,852/59,768/57,376 to 26,356/28,100/26,868 bytes (400/600/700). Unused characters outside those ranges use the metric-adjusted fallback. This change follows the paint/fallback measurement and requires a new visual/Lighthouse pass.

Critical JS includes gzip bytes for every script request **started** before the last observed LCP (conservative, even if it finishes later). Total JS is all first-load script bodies, gzip-compressed separately. Resource timestamps and the LCP time are retained. No browser cache or service worker is used for that measurement. Performance changes are measured again after each build, not inferred from bundle size.

## Final measurements

| Route | Before → final performance | LCP ms before → final | A11y / BP / SEO | Harsh performance |
|---|---:|---:|---|---:|
| / | 75 → 97 | 3390 → 2280 | 100 / 100 / 100 | 79 |
| /wilaya/31/ | 88 → 98 | 3458 → 2110 | 100 / 96 / 100 | 85 |
| /app/baridimob/ | 97 → 99 | 2403 → 1803 | 100 / 100 / 100 | 85 |
| /fr/ | 98 → 99 | 2258 → 1805 | 100 / 100 / 100 | 84 |
| /fr/wilaya/31/ | 96 → 99 | 2557 → 1803 | 100 / 100 / 100 | 84 |
| /fr/app/baridimob/ | 100 → 100 | 1353 → 1504 | 100 / 100 / 100 | 90 |

Home LCP observer retained the 600×540 map poster IMG for both locales; baseline was the Arabic hero subtitle. The observed trace cost breakdown below is distinct from Lighthouse's simulated LCP.

| Stage (AR home) | Performance | Simulated LCP ms | Font resource bytes | Observed LCP breakdown |
|---|---:|---:|---:|---|
| before | 75 | 3390 | 213152 | timeToFirstByte: 17.6ms; elementRenderDelay: 1351.9ms |
| fonts | 86 | 3210 | 194164 | timeToFirstByte: 18.5ms; elementRenderDelay: 1030.1ms |
| map-idle | 90 | 2850 | 194164 | timeToFirstByte: 14.6ms; resourceLoadDelay: 21.8ms; resourceLoadDuration: 9.8ms; elementRenderDelay: 774.0ms |
| paint-fallback | 95 | 2610 | 194164 | timeToFirstByte: 14.0ms; resourceLoadDelay: 19.8ms; resourceLoadDuration: 10.6ms; elementRenderDelay: 790.4ms |
| final | 97 | 2280 | 102492 | timeToFirstByte: 14.0ms; resourceLoadDelay: 10.9ms; resourceLoadDuration: 11.5ms; elementRenderDelay: 1061.3ms |

AR home requested fonts: 213152 → 102492 bytes; 51.9% reduction. Five files are shipped across both languages. Poster: 32,385 bytes versus the source boundary asset's 41,876 bytes, and versus the equivalent unoptimized multilayer render's 64,558 bytes (49.8% reduction). The old inline map incurred no separate image request; the poster adds one high-priority request while shrinking HTML.

ar: total 100.02, pre-LCP 2.19 KiB gzip; fr: total 100.02, pre-LCP 34.50 KiB gzip. Budgets: 150KiB total, 60KiB before LCP. All scripts whose requests start before LCP are included, plus all inline executable scripts.

Lighthouse cost detail and resource lists for every route/stage are committed in verification/perf-*.json. Final primary and secondary profiles both pass.
