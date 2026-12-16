# Verification — 2026-12-16

These are measured results for the blocked M0 foundation, not acceptance of M0–M6.
Environment: Windows, Node 26.13.1, pnpm 12.18.0, Astro 5.18.2, Chromium 160.

| Gate | Result |
| --- | --- |
| Static build | Passed; all published content excluded because all 23 seeds remain drafts |
| Astro/TypeScript | 0 errors, 0 warnings; generated Playwright reports subsequently excluded from typecheck |
| Vitest | 13 tests passed |
| Playwright | 12 tests passed, including axe scans on 7 routes |
| Arabic/French | HTML language/direction, same-page switcher, Western date digits verified |
| No-JS / assets | Wilaya listing works with JS disabled; no remote asset requests in tested page |
| Small-screen layout | No horizontal overflow on 360 px viewport for tested Arabic/French routes |
| Link allowlist | Rendered HTML passes exact-host audit |
| Content | 23 bilingual drafts, 12 families, 69 distinct wilaya codes and boundary features |
| Lighthouse `/` | Performance 99; accessibility 100 |
| Lighthouse `/services/` | Performance 99; accessibility 100 |
| Lighthouse `/fr/wilayas/69/` | Performance 100; accessibility 100 |
| Publication gate | **Failed as intended**: no invented source review or verification dates |
| Dependency licence gate | **Failed**: mandated stack includes excluded licences |
| External HEAD checks | 27 checked; 18 failures or out-of-allowlist redirects |

Lighthouse used mobile simulated throttling (150 ms RTT, 1638.4 kbps throughput,
4× CPU slowdown). These are laboratory scores on a local server, not real-user
performance or a complete manual WCAG certification. They do not test a service
page, PWA, search, report endpoint or map because those are not published/implemented.

Full local reports are ignored under `artifacts/`, `playwright-report/` and
`test-results/`. `pnpm check` completed successfully after fixing underlined links
and explicit French routes. External HEAD failures were copied to CHANGELOG, with
17 affected seed records set to medium confidence while retaining draft status.

The root page does not hydrate React or load a script; the integration emits an unused
client bundle in dist. First-load script requests are checked separately from emitted
asset size; unused bundle size must not be reported as delivered JS.

Specific licence evidence from installed manifests:

- `@axe-core/playwright@4.14.1`, `axe-core@4.14.1`: MPL-2.0.
- `lightningcss@1.33.0` and Windows binding: MPL-2.0.
- `@img/sharp-win32-x64@0.34.5`: Apache-2.0 AND LGPL-3.0-or-later.
- Additional transitive groups include BSD-2-Clause, BSD-3-Clause, Python-2.0,
  BlueOak-1.0.0 and CC0-1.0. No claim of compliance with the narrower brief is made.

OSM names/codes 59–69 were compared with the decree excerpt. Upstream spells code
65 `Aïn Oussara`, while decree 26-206 uses `Aïn Ouessara`; retain upstream data and
document this variant. Geometry topology and authoritative administrative competence
have not been independently certified. Label centres are not office locations.
