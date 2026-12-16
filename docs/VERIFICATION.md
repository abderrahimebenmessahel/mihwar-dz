# Release verification — 2026-12-16

Amendment 2 replaced the earlier failed publication/licence gates. This file describes current tests; the original checkpoint remains in Git history and CHANGELOG.md.

Local environment: Windows, Node 26.13.1, pnpm 12.18.0, Astro 5.18.2, Chromium 160. CI targets Ubuntu and Node 24.

| Gate | Observed release result |
| --- | --- |
| Production build / Astro typecheck | Passed; 192 generated routes/resources; zero diagnostics |
| Vitest | 22 passed, including real local Workers D1 persistence/204 with a test-only Turnstile verifier |
| Playwright | 25 passed, including axe on nine static routes and a journey |
| Search | ميلاد, acte de naissance and naissance return the birth-record card; filters intersect/reset |
| Map / language | 69 paths and focusable named links, list equivalent, server HTML directions, same-page switch, Western date digits |
| PWA | Manifest/icon metadata, service offline after one visit, French uncached fallback, repeated search offline |
| Update lifecycle | A second simulated deployment replaces cached service content, removes old runtime caches and reloads controlled clients |
| Publication / hosts | 11 published, 12 excluded; service/evidence/attribution tiers pass; Arabic/French hierarchical 404.html files built |
| Browser licences | Ten shipped package entries; notices served locally; build/test tools exempt |
| Worker bundle | Wrangler Pages Function compilation passed |
| Mobile Lighthouse home / 12S / French wilaya 69 | Performance 97 / 99 / 99; accessibility 100 / 100 / 100 |

M6 repeated the gates after the local-coverage warning. The first-load budget includes network script responses, inline code and all initial service-worker scripts; its measured total is in `artifacts/home-js.json`. An isolated copy of the source was built with a stale/broken 12S reference: Arabic and French newborn journeys retained working service links and displayed both notices. Only the isolated fixture was changed; production observation dates were preserved. Results are in `artifacts/stale-journey.json`.

M5 remote runs passed: CI [49730566089](https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/49730566089) and weekly observations [49730559969](https://github.com/abderrahimebenmessahel/mihwar-dz/actions/runs/49730559969). The latter committed its baseline and opened [issue #1](https://github.com/abderrahimebenmessahel/mihwar-dz/issues/1). Release-commit checks are separately visible on the Actions page.

Lighthouse uses 150 ms RTT, 1638.4 kbps throughput and 4× CPU slowdown on mobile simulation. PWA install metadata and lifecycle are tested directly because Lighthouse 12 removed its PWA category. These are laboratory results, not production latency, a real handset test or a manual accessibility certification.

The weekly workflow records public GET results in LINK-REPORT.md and persists only its observations in data/link-history.json. Only consecutive weekly 404/410 responses establish broken. Citation failure keeps 12S availability unknown under Amendment 2, even when its portal check succeeds; the last successful portal-check date is retained. Evidence levels never change because of network outcomes.

No live Cloudflare deployment, remote D1 test, Turnstile production verification or analytics collection is claimed. OSM code 65 uses upstream `Aïn Oussara`; the decree excerpt uses `Aïn Ouessara`. Source geometry is retained, but topology and administrative competence are not independently certified.
