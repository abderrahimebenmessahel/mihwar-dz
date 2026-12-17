# Amendment 3 verification — 2026-12-16

The accepted v0.1.0 foundation remains in Git history. Current functional checks pass, but Amendment 3 visual acceptance fails and v0.2.0 is not tagged. Existing `validate:release` checks cover content/runtime requirements only; the new separate visual CI job is blocking on release tags.

Local environment: Windows, Node 26.13.1, pnpm 12.18.0, Astro 5.18.2, Chromium 160. CI targets Ubuntu and Node 24.

| Gate | Observed release result |
| --- | --- |
| Production build / Astro typecheck | Passed; 212 generated routes/resources; zero diagnostics |
| Vitest | 24 passed, including evidence limitations and real local Workers D1 persistence/204 with a test-only Turnstile verifier |
| Playwright | 27 passed, including axe on nine static routes and a journey; press/USSD limitations and deferred map enhancement |
| Search | ميلاد, acte de naissance and naissance return the birth-record card; filters intersect/reset |
| Map / language | 69 paths and focusable named links, list equivalent, server HTML directions, same-page switch, Western date digits |
| PWA | Manifest/icon metadata, service offline after one visit, French uncached fallback, repeated search offline |
| Update lifecycle | A second simulated deployment replaces cached service content, removes old runtime caches and reloads controlled clients |
| Publication / hosts | 21 published, 2 excluded; service/evidence/attribution tiers pass; Arabic/French hierarchical 404.html files built |
| Browser licences | 16 shipped package entries; notices served locally, including upstream MIT notice for R3F 9.8.2; build/test tools exempt |
| Worker bundle | Wrangler Pages Function compilation passed |
| Mobile Lighthouse home / 12S / French wilaya 69 | Performance 94 / 100 / 100; accessibility 100 / 100 / 100 |
| First-load JS | 29,177 gzip bytes including inline/initial service-worker code; WebGL chunk deferred |
| Visual acceptance | Failed: desktop 37.357%, tablet 52.818%, mobile 43.586%; 12 iterations, no masks |
| WebGL vs SVG | 1.081% mismatch; real draw calls and zero captured browser errors at all three viewports |

The current local quality run is recorded in `artifacts/amend3-check.log`; first-load measurement is in `artifacts/home-js.json`. The final visual gate exited 1 as expected; committed results are in `design/diff/iterations/12.json`. In the earlier M6 run, an isolated stale/broken 12S fixture retained working bilingual journey links and displayed both notices; only that isolated fixture was changed (`artifacts/stale-journey.json`).

M5 remote runs passed: CI [49730566089](https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/49730566089) and weekly observations [49730559969](https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/49730559969). The latter committed its baseline and opened [issue #1](https://github.com/abderrahimebenmessahel/mihwar-dz/issues/1). Release-commit checks are separately visible on the Actions page.

Lighthouse uses 150 ms RTT, 1638.4 kbps throughput and 4× CPU slowdown on mobile simulation. PWA install metadata and lifecycle are tested directly because Lighthouse 12 removed its PWA category. These are laboratory results, not production latency, a real handset test or a manual accessibility certification.

The weekly workflow records public GET results in LINK-REPORT.md and persists only its observations in data/link-history.json. Only consecutive weekly 404/410 responses establish broken. Citation failure keeps 12S availability unknown under Amendment 2, even when its portal check succeeds; the last successful portal-check date is retained. Evidence levels never change because of network outcomes.

No live Cloudflare deployment, remote D1 test, Turnstile production verification or analytics collection is claimed. OSM code 65 uses upstream `Aïn Oussara`; the decree excerpt uses `Aïn Ouessara`. Source geometry is retained, but topology and administrative competence are not independently certified.
