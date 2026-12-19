# Changelog

## 2026-12-19 — v5.1.0 (Amendment 9; release gated)

- Add one shared production order: mobile app channels first, then `editorialRank`, then the Arabic name, with unknown ranks at 9999. Apply it to catalogue, wilaya groups, search, home membership, filters, categories and page boundaries while preserving frozen fixture order.
- Normalize every resolved channel to Android, iOS, web, USSD and make the first available channel the only primary action. Add 55 unit and 26 browser regressions plus Gate E6 across 564 rendered listing routes.
- Try same-host web manifests and `og:image` sources for the 22 monogram products. No image was recovered; 50 fetched icons and 22 monograms remain, with the attempts recorded.
- Local build, typecheck, unit, browser, allowlist, visual, contract, Lighthouse, PWA and site audit gates pass. Merge and tag remain conditional on hosted quality and visual CI.

## 2026-12-19 — v5.0.0 (Amendment 8; release gated)

- Replace the rejected crawler catalogue with the 72 owner-supplied seed products; archive the former records, candidates and publication scripts.
- Preserve exact seed names, URLs, owners, scopes, platforms and ten categories; resolve store channels deterministically with opened-page receipts.
- Publish 26 Android, 17 iOS, 65 web and one USSD channel; keep four unresolved non-app-only channels in the report without omitting their products.
- Add seed-based Arabic/French editorial, 50 fetched icons and 22 monograms, and keep frozen fixture icon bytes separate from live data.
- Rewrite Gate E and add published-catalogue search regressions in both languages. Keep 24-card numbered pagination, local-first wilaya ordering, visual contracts, JS budgets and offline behavior.
- Merge/tag remains conditional on fresh local gates and hosted quality/visual CI. Cloudflare remains unauthenticated; no deployment is claimed.

## 2026-12-19 — v4.1.0 (Amendment 7)

- Re-audit all 780 candidate entry URLs and publish 43 reviewed products; demote 737 with explicit rules and receipts.
- Replace Pagefind with a normalized, multilingual, lazy-sharded search index.
- Add 24-card numbered static pagination with page-specific canonical metadata and working plain links.
- Fetch icons from published product entry pages; store fetched WebP files and a host-by-host failure report.
- Add Gate E and four audit-based regression tests. Release remains conditional on the full local gates and hosted CI.

## 2026-12-18 — v3.0.1

- Wait for the map poster's paint notification before loading React DOM.
- Preload existing Arabic heading fonts to prevent a font-swap layout shift.
- Run pixel comparisons on Windows, the immutable baselines' capture platform; retain Ubuntu functional and performance checks.
- Require successful hosted quality and visual jobs before generating an eligible release report, and validate existing baseline checksums.
- Retain v3.0.0 and its failed hosted results without rewriting its tag.

## 2026-12-18 — v3.0.0 (Amendment 5)

- Publish 25 bilingual products with 30 provenance-backed HTTPS channels; retain 20 seeds in the backlog.
- Merge localized pages and store listings into product channels with exactly one primary action. Redirect BaridiWeb permanently to BaridiMob in both languages.
- Self-host 15 retrieved product icons and 10 monogram fallbacks; record source receipts and identification credits.
- Load Pagefind, product sheets and batches of 48 result cards on demand. Preserve static catalogue pages, keyboard navigation and offline fallbacks.
- Freeze the authorized 36-image baseline-v2 without changing the original baseline. Pixel, style and geometry comparisons pass.
- Pass build, typecheck, 14 unit tests, 10 browser tests, link/allowlist/licence/site audits and both Lighthouse profiles. Full measurements are in VERIFICATION.md.
- Cloudflare authentication is unavailable; no hosted deployment is claimed.

## 2026-12-16 — M0 preparation (not an accepted milestone)

- Prepared the static bilingual foundation and validation scripts.
- Retained all 23 supplied services as unpublished drafts; invented verification is prohibited.
- Imported 69 real OSM-derived wilaya boundaries with pinned provenance and a separate licence.
- Preserved the owner's reference image; documented visual tokens without claiming M2 completion.
- M0 release remains blocked by unverified legal/service claims and explicit hard-constraint conflicts.

Actual verification and HEAD outcomes are recorded in VERIFICATION.md after execution.

## 2026-12-16T04:16:09.204Z — HEAD audit

27 bounded HEAD checks; 18 failed or redirected outside the exact allowlist. No seed was removed. A failed HEAD is not proof that a service does not exist.

Kept as drafts and set confidence to medium as requested: aadl-plateforme, acte-deces, acte-mariage, acte-naissance-12s, arkami-sim-check, bac-registration, baridimob, baridiweb, bawabatic-catalogue, casier-judiciaire, casnos-eservices, certificat-nationalite, dzds-portal, edahabia-adhesion, housing-e-portals, interieur-etat-civil, progres-orientation.

- https://aadl.dz: 500
- https://algerietelecom.dz: 301; redirect http://www.algerietelecom.dz/
- https://arpce.dz: 503
- https://awlyaa.education.dz: 404
- https://bac.onec.dz: 405
- https://baridiweb.poste.dz: 503
- https://bawabatic.dz: TypeError
- https://circulaire.mesrs.dz: TypeError
- https://dzds.dz: 504
- https://edcarte.poste.dz: 302; redirect https://eccp.poste.dz/commande-edahabia
- https://eservices.casnos.com.dz: TypeError
- https://mesrs.dz: TypeError
- https://mtess.gov.dz: 302; redirect https://www.mtess.gov.dz/ar/
- https://nic.dz: TypeError
- https://ons.dz: TypeError
- https://plateforme.mhuv.gov.dz: TypeError
- https://poste.dz: TypeError
- https://services.interieur.gov.dz: TypeError
# 2026-12-16 — M0 amendment accepted
Published 11 bilingual evidenced services; retained 12 unpublished seeds and all 69 wilayas.
Separated claim evidence, successful link observations and human editorial review dates.
Three-tier canonical host audit, enum-only report contract and browser licence gate pass.
Build/typecheck, 18 unit tests, 15 browser tests and mobile Lighthouse 99–100/100 pass.
ADRs 011–016 supersede initial holds; continuing M1 through M6 without a release claim yet.

# 2026-12-16 — M1 functional directory
Added bilingual Pagefind search and intersecting family, scope and channel filters.
Published sitemap/hreflang, bilingual empty states and explicit Arabic/French 404 pages.
Built the enum-only report function with Turnstile verification, D1 migration and exact built-route validation.
Report integration tests exercise persistence/204 and rejection paths; browser tests search three required terms.
No production report credentials are embedded; an unconfigured instance clearly disables reporting.

# 2026-12-16 — M2 reference identity and map
Applied the owner's dark violet reference to the bilingual landing and shared components.
Built a source-derived 69-path SVG map with focusable named links and a permanent list alternative.
Added original local SVG icons/illustration, responsive category and service panels, and source data download.
Preserved clear claim badges, local fonts, 44px controls and reduced-motion behavior.
Added browser checks for all map keyboard targets and the 150KB gzip first-load JavaScript budget.

# 2026-12-16 — M3 preparation journeys
Added eight bilingual life-event checklists with explicit ordered prerequisite graphs.
Every step links to an existing evidenced service; general portal references carry explicit limits.
Cycles, missing services, duplicate steps and differing language graphs fail validation.
Source badges, link dates and old-link warnings propagate to journey steps; print styling retains checkboxes.
Unsupported government procedures stay unknown; these are preparation guides, not complete administrative files.

# 2026-12-16 — M4 offline resilience
Added Arabic/French install manifests, original local PNG icons and Workbox service worker.
Precache is limited to shell/top-level pages; visited pages and used search files cache with size/age limits.
Offline notices and language-specific uncached-page fallbacks explain stale-copy limitations.
Content-hash versions remove previous runtime caches; controlled clients reload on activation.
Chromium tests exercise install metadata, one-visit offline service access and offline Pagefind search.

# 2026-12-16 — M5 automation and deployment configuration
Added public-repository CI for build, typechecking, unit/browser checks, Lighthouse and Worker compilation.
Added weekly bounded GET observations with persisted history and a maintained failure issue.
Documented exact free quotas, four dashboard steps, D1 migration and Turnstile configuration.
Reconciled maintained contribution/privacy documents with Amendment 2; preserved historical ADRs.
Cloudflare is unauthenticated: no preview, hosted report endpoint or remote database is claimed.

# 2026-12-16 — M6 self-review and source release
Completed a ten-risk citizen-facing adversarial review and fixed misleading local-availability and stale-cache wording.
Updated verification, status, roadmap, README, privacy and deployment documents to describe the actual M0–M5 state.
Expanded release validation to require bilingual evidence, install assets, ten documented risks and measured script budget; current coverage is 11 published and 12 drafts.
Counted inline/worker code in the JavaScript budget and verified cache replacement plus stale/broken bilingual journey rendering.
Local build/typecheck, 22 unit tests, 25 browser tests and mobile Lighthouse 97/99/99 with accessibility 100 all pass; v0.1.0 remains a source release without Cloudflare deployment.

## 2026-12-17 — P0 original-design baseline

- Replaced the project constitution with the attached full rebuild brief and created branch `v2`.
- Located and moved the supplied AI Studio export intact to `design/ai-studio/`.
- Built and served the original export without changing its source files.
- Captured 36 immutable screenshots across two locales, six screens and three viewports; independent pixel comparison returned 0.00% for every screen.
- P0 is complete; product reset, static routes and content migration have not yet started.

## 2026-12-16 — Amendment 3 evidence expansion
Added ten bilingual evidenced records, bringing published coverage to 21 of 23 seeds.
Preserved press labels for AADL/BAC, exact unknown-field wording and null human review dates.
Captured ADE's two payment keys, Arkami's operator limit/5 DA charge, and the ministry's unavailable e-Housing notice.
Narrowed Sakani to OPGI–AADL portal existence and Edahabia to the working official card-order FAQ.
Bawabatic DNS and CASNOS TLS failures leave both excluded; no evidence tier or allowlist rule was weakened.

## 2026-12-16 — Amendment 3 M2 attempt, acceptance failed
Committed the 1586×992 measurements/five crops before component edits; completed 12 visual iterations.
Implemented local SVG illustrations and a lazy three.js/R3F map retaining 69 keyboard links and the SVG poster.
Final differences are 37.357% desktop, 52.818% tablet and 43.586% mobile; poster/WebGL difference is 1.081%.
Local quality checks pass: 24 unit/27 browser tests, 29,177 gzip JS bytes, Lighthouse 94/100/100 performance and 100 accessibility.
Visual CI is advisory on PR/main and blocking on tags; v0.2.0 is withheld and unresolved deviations are documented.

