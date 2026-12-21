# Append-only decisions

## 2026-12-19 — ADR 044: Amendment 7 relevance gate

The production style contract now selects a primary channel of each available kind
and also checks the merged MY IDOOM secondary channel against the frozen secondary
button style. The former first-match selection compared its secondary Android button
with a primary button. Baseline values and gate thresholds remain unchanged.

Lighthouse found the last wilaya card's actions overlapping the newly added pagination
targets on mobile. Both static and filtered pagination reserve 48px above the controls.
Existing card styling and immutable screenshots remain unchanged.

The first rerun then found that pagination links were only 40px tall. Static and filtered
pagination now gives each numbered control a 48px minimum height and width, meeting the
Lighthouse touch-target audit. This changes only the new pagination controls.

Amendment 7 replaces v4.0.0's 780-record catalogue with the 43 candidates that passed
entry-page qualification and manual review. The other 737 stay demoted with their opened
page title, receipt, and rule in `docs/CURATION.md`. Relevance takes priority over count.
No candidate evidence means no product is added.

The 24-record pagination and compact custom search index are the current catalogue behavior.
The search payload is sharded by initial and lazy fetched; matching covers names, taglines,
categories, descriptions, and wilaya names. The Amendment 7 BaridiMob and Poste examples
do not describe products in the reviewed catalogue. Search tests that use those names are
isolated algorithm fixtures; they are not claims that those products are published.

Icons are collected from each kept candidate's opened entry page. After adding ICO decoding,
29 source icons were retrieved and 14 products used monograms (67.44%). Each failed image attempt
and status is retained in `data/icons.json`; the consolidated failure report is tracked in
`data/icon-fetch-report.json`. Orphaned icon files for demoted products are removed during
the build. See `docs/ICONS.md` for the recorded causes and limits.

## 2026-12-18 — ADR 036: Amendment 5 channels and publication

Amendment 5 supersedes Amendment 4's failed-probe publication rule. A rendered product
requires successful HTTPS GET evidence, an approved discovery parent (or the two exact
BaridiMob store listings recorded in ADR-018.md), and bilingual editorial. Channels carry
exact URLs and one primary action. Localized pages and store platforms are grouped into
one product. BaridiWeb is represented only by permanent redirects to BaridiMob; its
unavailable web target is excluded. Unknown cost, Arabic interface support and local
coverage remain explicitly unverified. The 20 held seeds are listed in BACKLOG.md.

Icons are fetched during authoring and stored locally as 64/128 WebP files. Ten published
products use generated monograms after unsuccessful image retrieval. Source pages,
attempts and credits are recorded in data/icons.json; NOTICE states identification use
and the removal channel. Production requests no remote assets. The owner-authorized
baseline-v2 is captured once after icon/channel changes; original baselines are retained.

Catalogue HTML and chunk files contain at most 48 records per page. Pagefind is loaded
only when filtering/searching, and result cards and sheet records are fetched on demand.
Without JavaScript, static pages remain navigable and disclose that queries need JavaScript.
Wilaya pagination uses its own sorted/filtered chunks. Synthetic boundary tests are test
fixtures only, and add no published products. Release eligibility is generated from fresh
gate receipts in docs/verification/v3; no release waiver is implied by these decisions.

## 2026-12-16 — ADR 001: retain all 23 seeds

Decision: the table, not the mistaken total of 22, determines the candidate count.
Reason: Arkami is an explicit twenty-third row and must not disappear silently.
Alternative: discard the last row; rejected.

## 2026-12-16 — ADR 002: do not manufacture verification

Decision: retain all seed candidates as bilingual drafts with null verification dates.
Reason: the brief supplies claims, not evidence for prerequisites, cost, delay or legal
validity. A successful HEAD cannot establish acceptance of a digital 12S certificate.
Alternative: label every seed verified with today's date; rejected as misleading.
This prevents M0 acceptance and consequently M1–M6 under the ordered milestone rule.

## 2026-12-16 — ADR 003: exact-host matching

Decision: preserve the allowlist verbatim and reject wildcard/implicit www matching.
Normalize the two supplied draft entry URLs to the already-listed apex hosts
`poste.dz` and `ade.dz`; preserve the original URLs in SEED-SERVICES.md.
Reason: www.poste.dz and www.ade.dz are not actually in the allowlist. Check resulting
redirects independently before publication. Alternative: silently extend trust; rejected.

## 2026-12-16 — ADR 004: geodata provenance and attribution hold

Decision: import ODbL data at a pinned upstream revision, keep its licence, calculate
label centres explicitly and withhold the map until attribution and boundary review.
Reason: the footer requirement asks for an OSM attribution link, but the only permitted
hosts exclude openstreetmap.org and opendatacommons.org. A local credits page and
printed attribution references are prepared, but not claimed to satisfy that exact
external-link requirement. No exception is silently added to the allowlist.
Alternative: fake geometries or suppress required attribution; rejected.

## 2026-12-16 — ADR 005: reference retained, M0 neutral

Decision: keep the owner's image unchanged and out of public Git; extract its tokens
in DESIGN.md. Apply only a neutral accessible theme while M0 is blocked.
Reason: visual identity belongs to M2 and image redistribution rights are unknown.
Alternative: publish the image as a background or claim a finished M2; rejected.

## 2026-12-16 — ADR 006: no free-form personal-data sink

Decision: no report endpoint before M1 acceptance. Recommend a fixed localized reason
selector serialized into the optional note field, with strict server-side enumeration.
Reason: arbitrary text can contain personal data even when the form asks users not to
provide it. No logging of IPs or bodies should be introduced by application code.
Alternative: accept unrestricted notes and promise no PII; rejected.

## 2026-12-16 — ADR 007: licence and release gates are explicit

Decision: audit all transitive packages against the exact licence set and leave
publication blocked if the mandatory stack pulls additional licences. Do not quietly
reinterpret "dependencies" as direct dependencies or treat BSD as MIT.
Reason: this is a hard constraint; a licence may be permissive yet excluded by the brief.
Alternative: report compliance from only the root package manifests; rejected.

## 2026-12-16 — ADR 008: previews never imply deployment

Decision: use mihwar-dz.pages.dev only as a configurable, proposed canonical origin;
disable indexing, make no Pages API call, and do not claim the subdomain is allocated.
Reason: no government-facing release passes the editorial gates. Local development
remains usable and independently testable. No paid or trial service is introduced.

## 2026-12-16 — ADR 009: record measured compatibility failures

Decision: preserve the exact requested stack as an unpublished foundation and report
the failed licence gate. axe-core/its Playwright adapter and lightningcss are MPL-2.0;
the Windows sharp binary includes LGPL-3.0-or-later. These are concrete installed
manifest facts, not hypothetical concerns. No assertion of full compliance is made.
Alternative: remove mandated tests, relabel packages or silently broaden licences;
rejected. Government-facing publication remains held under ADR 002.

## 2026-12-16 — ADR 010: save a checkpoint, not an accepted milestone

Decision: commit the technically tested foundation with a `chore` checkpoint message,
not `feat(M0)` or a release tag. Publish source with the blocked status prominently
documented if authenticated GitHub creation succeeds, as the owner explicitly requested.
Reason: preserving reviewed work is distinct from claiming all acceptance gates passed.
Alternative: discard the foundation or tag v0.1.0 despite missing gates; rejected.

## 2026-12-16 — ADR 011: graded claim evidence

Decision: apply Amendment 2; publish evidenced records, derive status, keep unverified records unpublished and human review dates null. Entries carry a level and claim so 12S acceptance and press-only availability remain distinct. Alternative: one verified badge; rejected.

## 2026-12-16 — ADR 012: three host tiers

Decision: lowercase and strip leading www only; audit CTAs, citations and attribution separately. Service hosts explicitly also appear in evidence to cite official pages. Redirects stay in their initial tier. Alternative: wildcard subdomains or press CTAs; rejected.

## 2026-12-16 — ADR 013: browser distribution licence scope

Decision: audit dist and Vite client module provenance, fonts and generated runtimes. Build/test tools are documented as not shipped. Remove unused React integration until needed. Alternative: fail on test-only MPL; superseded by Amendment 2.

## 2026-12-16 — ADR 014: enum-only reports

Decision: four exact body keys, existing service and built route, fixed reason/field enums, Turnstile header; D1 has six specified columns. No notes, IPs or user agents stored. Alternative: free text; rejected. Cloudflare edge logging boundary: RECORDS.md.

## 2026-12-16 — ADR 015: availability observations

Decision: bounded browser-UA GET, five in-tier redirects, ten-second deadline. Only 404/410 on successive weekly observations 6–9 days apart establishes broken; other failures remain unknown. Dates are observed, never migrated. Alternative: HEAD-based demotion; superseded.

## 2026-12-16 — ADR 016: milestone continuation

Decision: retain 23 seeds and 69 wilayas, publish at least eight evidenced records, label unknown requirements, then complete M1–M6. Historical holds above are superseded. Supplied amendment citations stay attributed even if inaccessible. Alternative: fabricate procedural details or restart; rejected.
## 2026-12-16 — ADR 017: honest journey coverage

Decision: publish eight bilingual preparation checklists with explicit prerequisite graphs. The graph expresses the reader's planning order, not a legal dependency. Unsupported administrative procedures remain explicitly outside coverage; generic portal links are labelled as general references and do not imply availability. Source dates and notices propagate into each step. Alternative: invent office URLs, eligibility or government prerequisite edges; rejected. Water/electricity, retirement, business, moving and foreign-study procedure coverage requires editorial expansion.

## 2026-12-16 — ADR 018: bounded offline caches

Decision: Workbox precaches only shell/top-level pages and local assets. Visited pages use network-first with a four-second limit, 64 entries per locale and seven-day expiry; search fragments cache only on use. A content hash versions runtime caches, activation removes previous versions, and controlled clients reload on updates. Reports and official sites never enter caches. Alternative: precache every service/wilaya or retain stale content indefinitely; rejected. Lighthouse 12 no longer has a PWA category, so manifest, control and offline behavior are tested directly in Chromium.

## 2026-12-16 — ADR 019: deployment and scheduled observations

Decision: use one Pages Function route backed by D1 and Turnstile, with static routes excluded from Function invocation. No Cloudflare authentication is available, so finish the configuration and executable dashboard instructions without claiming a deployed preview. Weekly GitHub runs persist history on main and maintain one public failure issue; unknown results never change evidence. Alternative: create credentials, buy hosting or invent a deployment URL; rejected.

## 2026-12-16 — ADR 020: distinguish national references from local availability

Decision: wilaya pages list national references with an explicit local-availability caveat; broken services without an evidenced alternative say so. Inline scripts are included in the 150KB gzip budget. Release documentation records remaining editorial and deployment limits without restoring superseded M0 holds. Alternative: imply local office availability or omit inline code from performance accounting; rejected.

## 2026-12-16 — ADR 021: measured visual attempt and stopping rule

Decision: commit the 1586×992 numeric contract and five crops before component work, compare three viewports without masks, and stop visual edits after 12 iterations. Preserve all iteration JSON and final images. Desktop/tablet/mobile fail at 37.357%/52.818%/43.586%; do not tag v0.2.0 or call the design accepted. Alternative: relax thresholds, reset the iteration count or substitute the reference as page content; rejected. Responsive reflow against a uniformly resized desktop baseline is an explicit specification conflict; it does not excuse the desktop failure.

## 2026-12-16 — ADR 022: lazy map and shared geographic poster

Decision: use three.js and R3F only after map interaction, on-demand rendering, and a shared oblique projection of the same 69 source paths for WebGL/SVG. Simplify only the hero display geometry at 2 units; keep accessible SVG links and full directory map. The final poster mismatch is 1.081%, with no captured browser errors. Alternative: initial WebGL download, fake boundaries or a screenshot-only map; rejected. Inline SVG illustrations and current local font faces remain recorded fidelity deviations.

## 2026-12-16 — ADR 023: publish only the scope supported by retrieved evidence

Decision: publish ten additional bilingual records without changing the evidence model. AADL/BAC remain press; Sakani supports OPGI–AADL login existence, not the different FNPOS host; Edahabia uses the working Poste FAQ for card ordering because the supplied mobile-subscription page redirects to /404. Keep Bawabatic/CASNOS unverified after DNS/TLS failures. Arkami retains its required official_url as citation metadata but no web transaction CTA. Alternative: equate portal access with procedure verification, infer costs/delays, or upgrade press claims; rejected.

## 2026-12-17 — ADR 024: reset product scope to the attached v2 brief

Decision: use `Finalv.md` verbatim as the new `AGENTS.md`, build a static bilingual product directory, and remove the former service, procedure and journey model during P1. The owner-provided AI Studio export is the visual authority; it was moved intact from its nested `docs/design/ai-studio/` location to `design/ai-studio/` before cleanup. The older design report is retained under `docs/history/v1/`.
Reason: the attached brief explicitly replaces the previous constitution and product definition. The briefs conflict on backend, product model and visual identity, so only the newly attached constitution governs this rebuild.
Alternatives: preserve the service portal or merge its content model into the product catalogue; rejected because both are explicitly prohibited by the new brief.

## 2026-12-17 — ADR 025: establish immutable original-design baselines first

Decision: capture 36 full-page screenshots from the unmodified export before porting. Store them by locale, screen and viewport; recapture into a temporary directory for verification and never overwrite an existing baseline. Keep the original export's dependency files untouched.
Reason: the measured comparison needs to distinguish implementation changes from the source UI. `npm install` required `--legacy-peer-deps` because the export resolves Vite 8.4.4 with an optional esbuild peer range that excludes its declared esbuild 0.25; the original production build then passed.
Alternatives: change the export's package versions or use resized reference screenshots; rejected because either changes the source or weakens the visual contract.


## 2026-12-17 ? ADR 026: P1 static reset
Removed the former service, provider, journey, report API, Worker and database models. Historical documents remain under docs/history/v1. The design source and immutable captures remain; export-only metadata, duplicate styles and reference assets were removed. P2 temporarily uses the source demo data solely to measure the port, and P3 must replace it before release.

## 2026-12-17 — ADR 027: P2 visual gate and static route port

The port retains the source token stylesheet and index stylesheet byte-for-byte and renders the original component class strings. Navigation and product cards use real links. Fonts are local Fontsource packages with matching observed metrics. After three comparisons, every 1440px screen is below 1% and every 390px screen below 2.5%; maximums are 0.6711% and 1.8414%. The brief supplies no tablet threshold; 1.75% is used for 768px, with all actual values reported (maximum 1.0073%). Original screenshots are unchanged. The comparison used the original demo content only at this gate; production-content comparisons must be reported separately, without calling changed copy a pixel match.

The supplied SVG and existing GeoJSON both contain 69 boundaries. The SVG paths and source TypeScript preserve the export's simplified geometry, depth and label positions; GeoJSON remains available as source data. No substitute geometry was generated.

## 2026-12-17 — ADR 028: evidenced publication and truthful labels

Publish 12 of the 30 seeds after observing the official public entry pages. The other 18 remain in BACKLOG, including two fetched store listings whose interface language support was not verified. No account was accessed, payment attempted or local coverage inferred. `free` describes only public consultation, stated in both copy and badges; national classification is not a promise of local availability. Arabic support describes the observed public entry, not authenticated functionality. CNAS is partial because the Arabic entry labels some sections French-only.

Remove the unsupported popularity claim from the featured row. These copy corrections, the seed categories and added verification date intentionally change text dimensions after P2. Final production visual differences must remain reported as failures against the immutable demo-content baselines; the P2 layout result is not a release waiver. Product count is the evidence-limited maximum permitted by P3, not 30 claimed records.

## 2026-12-17 — ADR 029: static fallback and progressive interaction

The map emits the SVG poster and a native details disclosure containing 69 real wilaya links at build time. Its island hydrates only after intersection and idle. The sheet loads on the first card activation or an explicit `?app=` deep link. Search islands hydrate when visible. Mobile navigation is static links, so it requires no hydration. Arabic normalization removes hamza and vowel marks; French normalization removes accents. A selected wilaya remains a constraint across all searches.

GET search forms and the complete catalogue remain available without JavaScript, as permitted by P4's GET-form minimum. Arbitrary query filtering requires JavaScript on this static-only deployment; without it visitors can use browser Find. No server-rendered query filtering is claimed. Native wilaya links and product pages work without JavaScript.

## 2026-12-17 — ADR 030: offline lifecycle and footer requirements

Use vite-plugin-pwa's Workbox manifest injector after Astro's static build. The project service worker caches local assets and the bilingual catalogue shell, uses network-first HTML, retains the last 20 page responses and removes prior versions on activation. A never-visited page gets the designed offline fallback after installation. A first-ever visit to the origin while offline cannot work: no browser has downloaded a service worker yet. No claim of that impossible cold start is made.

The required feedback link conflicts with the three listed tiers, which omit GitHub. Add a fourth `feedback` tier, restricted in code to this repository's exact `/issues/new` path, derived from the existing Git remote. This is an explicit narrow allowlist exception for the required feedback channel. OSM/ODbL footer credit replaces the export's missing attribution and adds visible text, counted in the final visual report.

## 2026-12-17 — ADR 031: verification corrections

Replace link-only `aria-pressed` with `aria-current`, fix category navigation semantics, include the visible language labels in the accessible name, and keep heading levels sequential. These corrections preserve styling. The final source token and main stylesheets still match the export. All 69 `wilaya-01` through `wilaya-69` path strings in the authoritative SVG are present unchanged in the port's geometry file; GeoJSON also contains 69 features, but no independent survey of boundary accuracy is claimed.

Inline generated CSS to remove a blocking request, disable Vite's inline font data and import only the Arabic/Latin subsets used by the bilingual UI. Families and weights are unchanged; source font files are neither modified nor subsetted. Lighthouse uses mobile simulation with 300ms RTT, 700 Kbit/s throughput and 4× CPU slowdown. Persist failures rather than substituting an easier profile.

Wrangler `whoami` returned unauthenticated. P8 therefore stops at configuration and instructions, as the brief requires. GitHub is authenticated, but no release merge or tag is authorized by a failing release gate. The review branch may be pushed with its explicit release hold.

## 2026-12-17 — ADR 032: Amendment 4 acceptance replaces mismatched-content gating

Publish the 30 authorized seeds, with actual dated probes rather than a successful-fetch-only rule. Unknown cost/Arabic support use verification flags, visible labels and exclusion from those filters. BaridiMob and BaridiWeb remain separate records sharing the authorized entry URL. Store-only Yassir and temtem use the exact fetched Play listings. A failed probe means unknown, not broken. A broken label requires an editorially archived `docs/LINK-HISTORY.json` copy of the weekly workflow's two consecutive 404/410 observations, at least six days apart; the workflow never edits product content. Older publication holds and claims about 12 records above are superseded.

Gate A uses frozen original data in noindexed `/__fixture/` routes and the immutable 36 baseline PNGs. Production and fixtures use the same components, with content supplied through context; fixture URLs are neutralized. Gate B compares computed styles, including the correct original web-only CTA variant (ECCP) when production BaridiMob has only a web URL. The immutable BaridiMob fixture still tests the original download variant. The supplemental CTA reference changes no original styles or baseline images. Gate C checks identical-content geometry within 2px and exact grid-column counts; D masks text and remains informational. The earlier mistaken selectors captured unrelated buttons; the original `style-contract.json` is retained as superseded evidence, with corrected selectors frozen in `style-contract-v2.json`.

## 2026-12-17 — ADR 033: five font files, static poster and native idle islands

Use merged/subsetted OFL Fontsource IBM 400/600/700, variable Latin Jakarta and one Mono 400 file. Retain every shipped glyph and OpenType feature plus Latin-1 and the Arabic alphabet/marks; the generator is `scripts/build-fonts.py` (FontTools/Brotli). Commit generated fonts so Pages requires only Node/pnpm. IBM 500 maps to 400 and Mono 500 falls back to the single allowed weight; fixture pixels remain the acceptance check. One current-locale body font is preloaded. Local fallback aliases preserve the original computed font-family list with explicit size and vertical metric adjustment. This supersedes ADR 031's statement that fonts are unmodified.

SVGO precision-2 multipass posters use the same map geometry, layers and fills. The external dimensioned poster paints before interaction; HTML labels remain outside SVG. Map, search, filters and sheet use Astro `client:idle`; a renderer adapter delays React DOM until fonts/poster have painted. Result cards use intrinsic paint containment. No permanent will-change is present. Default mobile Lighthouse is the primary ≥90/100/95/95 gate; the 300ms/700Kbit profile is separately reported against target 75. Full stage results, including regressions, remain in PERF.md.

## 2026-12-17 — ADR 034: static locale errors and no-JS disclosure

Emit root and `/fr/404.html` error documents. Cloudflare Pages' nearest-ancestor lookup was tested with its local emulator: unknown root, French and nested French paths return status 404 in the expected locale. Catalogue GET queries without JavaScript display all 30 records and the accepted full-results notice. Automated browser text matching ignores noscript descendants, so the test addresses the actual visible `noscript p` node. Neither feature needs a server or client redirect.

## 2026-12-17 — ADR 035: revised release gates pass

The complete 36-screen fixture matrix passes: desktop maximum 0.7544%, tablet 0.7706%, mobile 0.9506%. Both fixture and production computed-style contracts have zero mismatches; geometry has zero mismatches. The 10 earlier pixel failures were blank offscreen descendants under Chromium's `content-visibility:auto` capture, resolved by forcing paint in the capture harness, without changing runtime appearance or baselines. D remains informational (maximum 50.41% with unequal production content).

Default Lighthouse performance is 97/98/99 for Arabic home/wilaya/BaridiMob and 99/99/100 for French; accessibility is 100, best practices at least 96, SEO 100. Harsh scores are 79/85/85 and 84/84/90. JS is 100.02KiB total and at most 34.50KiB pre-LCP. All 30 seeds, 138 wilaya pages and 60 product pages exist. Build, zero-hint typecheck, 9 unit and 9 browser tests, allowlist/date/licence audits, locale errors and offline behavior pass. No numerical gate is waived. The source may therefore be squash-merged and tagged v2.0.0 under Amendment 4. Cloudflare remains unauthenticated, so no deployment URL is claimed.

## 2026-12-18 — ADR 037: Amendment 5 release evidence

All current release gates pass with 25 evidenced products and 30 channels, 138 wilaya
pages and 50 product pages. The discovery target of 250 products is not reached:
the bounded crawl and reviewed editorial support the published set only. Twenty seeds
remain held; the remaining verified candidate URLs are not automatically product records.

The authorized baseline-v2 was captured once after preflight; all 36 subsequent fixture
comparisons return 0.00%. Visible-element style and geometry contracts have zero
mismatches. Hidden fixture cards are excluded from measurement, matching their absent
production counterparts in empty states. Original baselines and design tokens are unchanged.

Build, typecheck, 14 unit tests, 10 browser tests, static routing, provenance, licence,
allowlist, site and accessibility audits pass. Default Lighthouse performance is 99 for
the four Arabic routes and 100 for the four French routes; accessibility and SEO are 100,
best practices are 96–100. The secondary profile scores 79–92. First-load JavaScript is
101.88KiB gzip in either language, including inline scripts; 36.36KiB starts before LCP.

These measurements authorize the v3 source squash merge and v3.0.0 tag under the
existing release instruction. No gate threshold is waived. Cloudflare CLI remains
unauthenticated, so the release includes deployment instructions and no deployment claim.

## 2026-12-18 — ADR 038: hosted CI environment and paint notification

The first hosted v3 run failed despite the local gates. On Ubuntu the React DOM
request began at 179.7ms, before the map's 180ms LCP timestamp, so the Arabic
pre-LCP transfer was 101.88KiB. The renderer now waits for the decoded poster's
buffered LCP notification before idle hydration; a 1.5-second fallback covers
hidden documents, unsupported cases and posters that are not the largest element.
The measurement keeps the 60KiB pre-LCP limit and now prints its observed value.

Pixel captures require the Windows rasterizer used for the immutable baselines.
The visual CI job uses Windows Server 2025; functional, accessibility and performance
checks continue on Ubuntu. The failed Linux visual evidence is retained in CI run
50238947033; differences include font rasterization and native form-control metrics.
Neither screenshot baseline, styling, pixel thresholds nor measured regions change.

The published v3.0.0 tag is retained. The CI corrections will use a v3.0.1 patch
tag after both hosted jobs pass; no existing release tag is rewritten.

The next hosted run passed pixels, style contracts and the JS budget but measured
0.219 CLS on Arabic home, lowering performance to 88. Lighthouse attributed the
shift to loading IBM 600/700 after the initial body font. Arabic routes now preload
the two existing heading/control fonts alongside 400. Font files, weights and
settled appearance stay identical; all three were already loaded on these routes.

## 2026-12-18 — ADR 039: v3.0.1 release evidence

Hosted CI run 50242473766 passes both jobs on a6af92b: 36 pixel comparisons at
0.00%, both style contracts with zero mismatches, Lighthouse performance 99–100,
accessibility 100, best practices 96–100 and SEO 100. Local performance is 97–100;
the secondary profile is 83–91. Both environments measure 102.05KiB gzip JS and
36.53KiB before LCP in both languages. Build, typecheck, 14 unit tests, 10 browser
tests, routing, provenance, allowlist, licences and offline checks pass.

The report validates both hosted job conclusions, the tested application source and
37 existing baseline-v2 checksums. Original baseline and baseline-v2 remain unchanged.
Version 3.0.0's measurements are archived verbatim from its retained tag. Version
3.0.1 supersedes that release after its hosted failures; no threshold is waived.
The catalogue still contains 25 products, 30 channels and 20 held seeds. Deployment
remains blocked by unavailable Cloudflare authentication; no preview URL is claimed.

## 2026-12-18 — ADR 040: v4 platform identity and evidence retention

Use the normalized host as the platform identity. Split a host only at an exact declared
path or exact query-bearing listing route in `data/platform-splits.yaml`. Promote an
external link only when it came from a qualifying directory page, its parent page was
retrieved successfully, and the recorded SHA-256 matches that page. Each product retains
the exact referring page URL and hash as its evidence receipt.

Publish all platforms found within the 2,000-page breadth-first crawl, without a target
count. A missing title, failed TLS validation, HTTP-only response or unavailable site does
not remove a directory-backed platform: an unavailable title receives fallback bilingual
copy, link status remains `unknown`, invalid TLS is explicit, and working HTTP is marked
`insecure`. A responding sibling host is never substituted as the primary link. Ownership
stays unknown unless the source establishes it; cost, interface language and local
availability remain unverified by a public page fetch.

Unknown geographic coverage is stored as `national` for directory grouping, but every
generated description says that geographic availability was not verified and that the
national label is for indexing only. Cost and Arabic support use visible unverified labels;
all product owners remain `unknown` unless a source identifies them.

Google Play and App Store listings become separate platforms only for exact discovered
listings declared in the split file. Existing BaridiMob store receipts do not establish a
directory referral, so those listings are not carried into the v4 catalogue without such
evidence. Generated descriptive translations are marked automatic and official names are
left unchanged. Release and quality gates remain pending until the catalogue is generated
and all checks are recorded.

## 2026-12-18 — ADR 041: primary-link status uses the recorded endpoint

Derive status and transport metadata from the exact channel URL receipt. Never promote a
same-host alias receipt over an independently observed result for that exact URL. A
successful response is `live` only when it has a title, valid TLS, no fetch error, and its
final normalized host or declared path split still identifies the same platform. Redirects
outside that identity remain `unknown`; the catalogue keeps the originally discovered
platform link rather than substituting a responding sibling.

HTTP flags describe the published channel URL and observed HTTP redirects. A successful
HTTPS probe that followed an HTTP seed URL is not itself evidence that the HTTP target is
insecure; use the observed final URL when it stays inside the same platform identity.

## 2026-12-18 — ADR 042: bound PWA installation work

The expanded catalogue made installation precache 1,674 files, including every product
icon. This installation work grows with catalogue size and is unnecessary for the offline
contract. Blocking the worker in a separate fresh-browser Lighthouse run did not remove
the cold-navigation delay, so installation is not recorded as its established cause.
Precache the application shell, fonts, install icons and the first catalogue chunk in
each language. Cache product icons, later catalogue chunks and visited pages on demand
through the existing service worker. A visited wilaya/product remains readable offline;
an unvisited route uses the localized offline fallback after installation. Include worker
source and cache policy in the cache version so a policy-only deployment replaces old
caches. No visual or hydration contract changes are required.

## 2026-12-18 — ADR 043: Lighthouse compositor configuration

Fresh Windows Chrome runs with the host GPU enabled scored 71–89 on Arabic home.
Blocking the service worker did not remove the delay (78). The trace's 312ms renderer
task consumed 0.135ms of thread CPU and contained paint notifications, without script
or layout work. A fresh run with `--disable-gpu` scored 99 with zero simulated blocking
time; forcing ANGLE SwiftShader scored 64 and lengthened the same empty task to 1,569ms.

Run Lighthouse with `--headless --no-sandbox --disable-gpu` on both local and hosted
machines, record the flags and blocking time with every result, and retain the diagnostic
summaries. Throttling settings and score thresholds remain unchanged. This standardizes
the measurement compositor; it does not establish performance on physical mobile GPUs
or resolve the observed Windows GPU startup behavior. No production styling or hydration
change is made for this diagnostic result.

## 2026-12-18 — ADR 044: explicit French translation and non-product page fallback

The editorial audit found English paragraphs copied into French fields because the
generator treated every Latin-script source as French. Translate source prose explicitly
to French as well as Arabic, preserving official names. If either translation fails, use
the bilingual directory-declaration fallback. Server error, default Apache and AlmaLinux
HTTP test pages are observations of a destination, not product features: keep the
directory-backed record and receipt, use fallback copy, and mark availability unknown
even when a boilerplate endpoint returns HTTP 200. Rebuild editorial from existing
receipts without changing URLs, evidence hashes, coverage or observation dates. The
earlier hosted run does not verify these corrections; repeat the release checks and
hosted CI before tagging.

## 2026-12-18 — ADR 045: Amendment 6 release evidence

The final Node 24 build, typecheck, 22 unit tests, 10 browser tests, allowlist, licence,
site audit, localized 404s, offline behavior and keyboard checks pass. The original and
baseline-v2 images remain unchanged: all 36 fixture comparisons return 0.00%; fixture
and production style/geometry contracts have zero mismatches. Local mobile Lighthouse
performance is 99–100 and the secondary profile is 78–89; hosted performance is 98–100.
Accessibility, best practices and SEO are 100. Both languages transfer 102.46KiB gzip
JavaScript, with 36.95KiB before LCP. The compositor limitation in ADR 043 remains.

Hosted quality and visual jobs pass on `365510f` in run `50377064331`. Release receipts
are retained under `docs/verification/v4/`; only documentation follows that source.
The catalogue contains 780 directory-backed platforms, 455 with live entry observations
and 325 with unknown availability; 153 have invalid TLS and 112 are HTTP-only. All 114
distinct referring-page files match their SHA-256 receipts. The editorial repair changes
163 records without changing identity, links, coverage or observation dates. BaridiMob,
Yassir and temtem remain backlogged for missing qualifying referrals.

These gates authorize the existing requested squash merge and `v4.0.0` tag. No threshold
is waived. Cloudflare authentication is still unavailable: release of source does not
claim deployment, domain allocation or physical-device performance.

## 2026-12-19 — ADR 046: Amendment 8 is the publication authority

The owner's 72-row seed replaces every crawler publication rule. The rejected records,
candidates, receipts, scripts and tests are archived under `docs/history/archive-v4/`.
Seed names, owners, scopes, categories, platforms and web URLs are immutable inputs.
Known store identifiers bypass search; all other channels use the first exact title
after case/diacritic normalization. Failed non-app-only channels do not omit a product.

Idjraati declares Android but no exact title matched. To satisfy both keep-the-row and
at-least-one-channel rules without inventing a URL, retain its exact ministry seed page
as a web fallback. Preserve `platforms: [android]`; render actual resolved channel kinds
and disclose the failure in its start instruction and BACKLOG. No other platform is added.

Sources start with `seed:<id>` plus actual attempted official URLs; `lastChecked` is
derived from receipt timestamps. Owner/scope flags mean seed authority, not independent
operation checks. Prices and Arabic interface completeness remain unknown. Bilingual
summaries are seed-based editorial, not machine-translated crawler paragraphs.

The frozen visual routes retain their pre-Amendment-8 data and icon bytes under a
separate fixture path. Live icons and owner enum changes cannot rewrite a baseline.
Gate E now also tests exact names, scopes, channels and first-title resolutions.
The icon pass found 50 real icons and 22 monograms (69.44%); the 85% expectation is
unmet and recorded, not relabelled as a passing numerical gate. E4 still requires all
local files and provenance. No A/B/C/E threshold is relaxed.

The v5 verifier records fresh local gates tied to a source-input fingerprint. Hosted
quality and visual CI must pass the same implementation before merge/tag; no older
v4 receipt authorizes v5. No deployment is implied by a source release.

The production style contract originally skipped secondary iOS channels when no seed
had primary iOS. Measure a real secondary sample against the unchanged frozen secondary
style instead; do not add a fictional primary channel. A unit regression covers that
catalogue shape. Release fingerprints also cover local assets and CI configuration,
and verification reports reject receipts from different source inputs.

## 2026-12-19 — ADR 047: Amendment 9 mobile-first presentation order

Production listings use one comparator: products with an Android or iOS channel come
first, followed by ascending `editorialRank` from the immutable 72-row seed, then the
Arabic product name. A missing rank is 9999. Wilaya pages retain their established
local-before-national outer grouping and apply this comparator inside each group.
Catalogue pages, home’s existing five-product membership, search results, category and
filter results, and pagination all use the same key. Frozen fixture routes bypass it to
preserve the immutable visual baselines.

Resolved channels are copied in Android, iOS, web, USSD order and the first channel is
the only primary action. The generated search metadata carries rank, channel kinds and
coverage so the hydrated client uses the same comparator as static routes. The Oran
example naming SeorMob before Yassir cannot be satisfied with the unchanged seed scopes:
the formal local order is Heetch, inDrive, SeorMob, then national products. No product
specific exception or invented coverage was added.

The 22 original monogram products were retried through same-host web manifests and
same-host `og:image` values. No accepted image was recovered, so the 50 fetched and 22
monogram counts remain unchanged. Retry attempts and rejected sources are recorded in
`data/icon-amendment9-report.json`; remote assets remain excluded from production.

## 2026-12-21 — ADR-018: map zoom and owner line

Amendment 10's owner-requested change is recorded in [ADR-018](ADR-018.md). Keep the map
at its existing 100% geometry, add bounded 1×–5× zoom with center-focal buttons and keys,
pointer-focal wheel zoom, drag pan and pinch zoom, and reset zoom when the selected wilaya
changes. Reuse existing design tokens and controls. Keep the exact owner line once in the
shared footer on every route, with Arabic language and RTL direction in both locales.

Capture baseline-v3 once after both changes, preserving baseline-v1 and baseline-v2.
Gate A compares against v3 with the established desktop/tablet/mobile limits; Gate B
freezes map-control and owner-line computed styles; Gate C asserts controls remain within
the map container and the map geometry stays within 2px of baseline-v2; Gate E verifies
exactly one UTF-8-identical owner line per generated HTML page.

Poster generation now bundles the existing map component once with Vite's SSR build API,
then renders all production and fixture poster states from that bundle. This avoids the
intermittent module-runner transport timeout without duplicating or changing map geometry.
