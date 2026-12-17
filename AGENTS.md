# MIHWAR DZ — FULL REBUILD BRIEF (single pass, no questions)

You are the sole engineer. Execute all phases in one run, in order, committing at each
gate. Do not ask questions. Where this brief is silent, choose the simplest option that
satisfies the constraints, implement it, and record it in docs/DECISIONS.md.
You may delete, rewrite, or discard any file in this repository. The design is fixed; the
architecture is not.

Write this brief verbatim to AGENTS.md as the project constitution before anything else.

=====================================================================
## 0. WHAT THIS PROJECT IS
=====================================================================

Mihwar DZ (مِحور) is an independent, non-governmental, bilingual directory of Algerian
digital products: government apps, public-enterprise apps, and useful private apps.
One record = one product. A visitor picks a wilaya on a map or searches, sees products,
opens one, and reads three things only: what it does, who it is for, how to start.
Then they leave for the official site or the app store.

It is NOT a procedures portal, NOT a certificate service, NOT a form filler, NOT an
account system. Delete any leftover model that implies otherwise: services, procedures,
journeys, prerequisites, fees, delays, legal validity, evidence levels.

=====================================================================
## 1. NON-NEGOTIABLE CONSTRAINTS
=====================================================================

1. FREE FOREVER. No paid service, no expiring trial, no credit card, no hosted CMS.
   Target deployment: Cloudflare Pages free tier (static, unlimited requests,
   500 builds/month). No Workers, no D1, no R2, no Turnstile, no server of any kind.
   There is no backend. The whole site is static.
2. NO INVENTED FACTS OR LINKS. Every external URL must match data/urls.allowlist.txt.
   The build MUST fail otherwise. If a product is not in the seed list in §6, it goes to
   docs/BACKLOG.md and is never rendered.
3. THE DESIGN IS IMMUTABLE. design/ai-studio/ is the single source of visual truth.
   You may not restyle, "improve", simplify, recolour, re-space, or re-order anything.
   Your job is to port it faithfully. Any change that increases the visual diff is a bug.
4. ARABIC FIRST, RTL. `dir` decided at build time per route. French is a full peer
   translation of every string. No English in the UI. Western digits for codes and counts.
5. NO EXTERNAL ASSETS IN PRODUCTION. Self-host all three fonts with @fontsource
   (ibm-plex-sans-arabic, plus-jakarta-sans, jetbrains-mono). No Google Fonts CDN, no
   image CDNs, no icon packages — the design's inline SVG icons stay inline SVG.
6. PERFORMANCE BUDGET: <= 150 KB gzip JS on first load of `/`. Everything interactive is
   an island; nothing hydrates unless it is on screen.
7. ACCESSIBILITY: WCAG 2.2 AA. Keyboard-operable map, focus trap in the sheet, visible
   focus, contrast >= 4.5:1, prefers-reduced-motion respected, and a permanent text
   alternative to the map (the searchable 69-wilaya list).
8. LICENCES: MIT for code, CC-BY-4.0 for original editorial text, ODbL attribution for the
   OSM-derived map (visible credit + link in the footer). Dependencies must be permissive
   for shipped code; build/test tooling is exempt (record this scope in docs/LICENCES.md).
9. NO PII, NO ANALYTICS THAT TRACK PEOPLE. No cookies, no account, no form. The only
   feedback channel is a prefilled GitHub issue link.
10. NO SECRETS IN GIT. Never commit tokens or keys.

=====================================================================
## 2. INPUTS ALREADY ON DISK
=====================================================================

- design/ai-studio/            The Google AI Studio export (React 19 + Vite + Tailwind v4).
                               Read it first. It runs with `npm install && npm run dev`.
- design/ai-studio/public/maps/wilayas-69.svg
                               The real 69-wilaya boundary file. Authoritative geometry.
- data/wilayas-69.geojson      Existing copy; cross-check, keep the better one.
- The current repo             An earlier Astro foundation with i18n, allowlist gate, CI,
                               PWA and link checking. Harvest what is useful, discard the
                               product model.

=====================================================================
## 3. PHASE P0 — BASELINE THE DESIGN (do this before writing code)
=====================================================================

If you skip this, the port will drift and the work is wasted.

1. In design/ai-studio: install, build, and serve the original export.
2. With Playwright, capture full-page screenshots at 1440x900, 768x1024 and 390x844 for
   every screen: home, wilaya view, all-apps/search, app sheet open, empty state, 404.
   Capture both Arabic and French.
3. Store them in design/baseline/{lang}/{screen}/{viewport}.png and COMMIT them.
   These files are read-only forever. Never edit, crop, or regenerate a baseline.
4. Record in docs/DESIGN.md: the token table extracted from src/styles/tokens.css, the type
   scale, the map anatomy (layers, depth, arcs, label placement), and the motion timings.
5. Add scripts/visual-diff.mjs: builds the new site, screenshots the same matrix, pixelmatch
   against the baseline, writes design/diff/{...}.png plus a per-screen percentage table.

Gate P0: baselines committed, diffs run against the original export produce 0.00%.

=====================================================================
## 4. PHASE P1 — PURGE AND RESET
=====================================================================

- Git: create branch `v2`.
- Delete the old product model entirely: content/services/, content/journeys/,
  content/providers/, evidence fields, procedure pages, dependency graph pages.
  Keep: .github workflows, i18n plumbing, allowlist gate idea, PWA plumbing, link checker,
  and docs/ history.
- Remove AI Studio artefacts that are not product code: metadata.json, duplicate
  public/DESIGN.md and public/tokens.css, public/assets reference images, and any
  lockfile mismatch. Keep wilayas-69.svg and src/styles/tokens.css.
- The repo must contain exactly one design source and one data model after this phase.

=====================================================================
## 5. PHASE P2 — PORT TO A STATIC STACK, PRESERVING PIXELS
=====================================================================

Stack: Astro 5 + TypeScript + Tailwind v4 (via @tailwindcss/vite) + React islands +
vite-plugin-pwa + Playwright + Vitest. Package manager: pnpm.

Rules of the port:
- Copy src/styles/tokens.css and src/styles/index.css into the Astro project unchanged.
  Every component keeps its exact class strings. Do not refactor styling into new
  abstractions; do not "clean up" Tailwind classes.
- Convert App.tsx's client-side route switches into real Astro routes:
      /                      and /fr/                     home
      /apps                  and /fr/apps                 catalogue + filters + search
      /app/[slug]            and /fr/app/[slug]           product page (shareable, indexable)
      /wilaya/[code]         and /fr/wilaya/[code]        69 wilaya pages, code 01..69
      /search                and /fr/search               query-driven results
      404                    and /fr/404
  The app sheet still opens as an overlay on card click, but each product also has a real
  page so links can be shared. The sheet and the page must render from the same component
  and the same data.
- Islands only: WilayaMap, SearchBar+FilterChips, AppSheet, and the mobile nav shell.
  Static HTML everywhere else. The map must not block first paint: render a static SVG
  poster immediately, hydrate the interactive layer after idle.
- Keep the design's inline SVG map. Do not swap in a library, do not use three.js, do not
  use a canvas. Depth is CSS 3D on SVG layers, exactly as the export does it.
- Keep labels in HTML, never inside SVG <text>.
- Astro i18n: locales ['ar','fr'], defaultLocale 'ar', prefixDefaultLocale false,
  redirectToDefaultLocale true, fallback { fr: 'ar' }. Emit hreflang, canonical, sitemap.
- Self-host fonts with @fontsource. Keep the same families and weights the design uses, so
  metrics are identical.

Gate P2: every screen at every viewport and language diffs <= 1.0% at 1440, <= 2.5% at 390.
If a screen exceeds it, fix the code until it matches; never touch the baseline.
If after 12 iterations it still fails, stop and report the diff image and the region.

=====================================================================
## 6. PHASE P3 — CONTENT (exactly these products, nothing invented)
=====================================================================

Publish the products below. Target: all of them, 30 records, each fully bilingual with
tagline, description (2–3 sentences), who-it-is-for (1 sentence), how-to-start (1 sentence),
category, owner, coverage, platforms, cost, arabicSupport, and links.

Government and public:
  dzds-portal          https://dzds.dz                    documents, national
  bawabatic-catalogue  https://bawabatic.dz              documents, national
  interieur-services   https://services.interieur.gov.dz documents, national
  cnas                 https://cnas.dz                   social, national
  cnas-elhanaa         https://elhanaa.cnas.dz           social, national
  cnas-teletransmission https://teledeclaration.cnas.dz  social, national
  casnos-eservices     https://eservices.casnos.com.dz   social, national
  mtess                https://mtess.gov.dz              work, national
  algerie-poste        https://poste.dz                  money, national
  baridimob            https://baridiweb.poste.dz        money, national
  baridiweb            https://baridiweb.poste.dz        money, national
  edahabia             https://edcarte.poste.dz          money, national
  aadl                 https://aadl.dz                    housing, national
  sakani               https://sakani.dz                  housing, national
  mhuv-portal          https://plateforme.mhuv.gov.dz    housing, national
  ade                  https://ade.dz                     utilities, national
  algerie-telecom      https://algerietelecom.dz         utilities, national
  at-payment           https://paiement.algerietelecom.dz utilities, national
  progres              https://mesrs.dz                  education, national
  orientation          https://circulaire.mesrs.dz       education, national
  bac-onec             https://bac.onec.dz               education, national
  espace-parents       https://awlyaa.education.dz       education, national
  arpce                https://arpce.dz                   safety, national
  arkami               https://arpce.dz                   safety, national, channel ussd
  ons                  https://ons.dz                     reference, national
  nic-dz               https://nic.dz                     reference, national
  joradp               https://joradp.dz                  reference, national
  ouedkniss            https://ouedkniss.com              market, national, private

Private, store-only — add ONLY if you can fetch and confirm the exact store listing;
otherwise move to BACKLOG with a note:
  yassir, temtem

Rules:
- Coverage: `national` or an array of wilaya codes. Never claim local availability you did
  not verify; when unknown, national and say so in the description.
- Cost: free | freemium | paid. If unsure, free only for the free part you can observe.
- arabicSupport: full | partial | none. This is a differentiator; be accurate.
- Every record gets `lastChecked` (ISO date of the day you fetched it) and `sources[]`
  (the URLs you actually opened). Do not fabricate a date.
- No fees, no delays, no legal claims anywhere. If the source has them, omit them.
- Editorial voice: neutral, second person, no adjectives, max 2–3 sentences.
- Delete the 20 demo records from the AI Studio export and replace them with these.

Gate P3: 30 published records (or the maximum you could evidence, with the rest in
BACKLOG), all bilingual, zero links outside the allowlist, zero invented dates.

Allowlist tiers in data/urls.allowlist.txt:
  [service]     every host above, plus play.google.com, apps.apple.com
  [attribution] openstreetmap.org, opendatacommons.org
  [evidence]    news.radioalgerie.dz, aps.dz, joradp.dz, lnr-dz.com, horizons.dz
Matching: lowercase, strip leading "www.", exact host, redirects allowed only inside the
same tier. CTA links must be in `service`; footer credits in `attribution`; citations in
`evidence` and rendered as small nofollow text, never as buttons.

=====================================================================
## 7. PHASE P4 — FUNCTION, NOT DECORATION
=====================================================================

- Wilaya pages: local products first, then national; counts must be honest; a wilaya with
  zero local products shows the national list with a one-line explanation, not an error.
- Search: matches name, description, category, wilaya name and wilaya code, in Arabic
  (ignoring hamza/diacritics) and French (ignoring accents). Debounced, keyboard-navigable,
  and it must work with JS disabled for the catalogue page (Astro form + server-rendered
  results are acceptable; a GET form is enough).
- App sheet: opens from a card, closes on Escape, traps focus, restores focus to the card,
  is deep-linkable (`?app=slug` or the real page), and never blocks the back button.
- Map: hover/focus lift with a small label "وهران — 7 تطبيقات"; click opens the wilaya view;
  "الجزائر ككل" resets; the 69-item dropdown stays; full keyboard support with arrow keys
  between wilayas; the text list is always reachable.
- Empty states and 404 in both languages, unchanged in style from the export.

=====================================================================
## 8. PHASE P5 — PWA, OFFLINE, AND RESILIENCE
=====================================================================

- Installable (manifest, 192/512 icons generated from the design's mark as static SVG->PNG).
- Offline: precache the shell, the catalogue data and the last visited wilaya/app pages.
  A cold offline visit shows a designed offline state, not a browser error.
- Versioned service worker; a deploy must not serve stale HTML.
- No cookie banner: there are no cookies.

=====================================================================
## 9. PHASE P6 — METADATA AND DISCOVERABILITY
=====================================================================

- Per-page title/description in Arabic and French, from the record itself.
- hreflang pairs, canonical, sitemap.xml with all routes, robots.txt.
- OpenGraph images generated at build time with sharp: one per category, not per page.
- Structured data: WebSite + SearchAction, and ItemList on the catalogue.

=====================================================================
## 10. PHASE P7 — CI AND AUTOMATION
=====================================================================

.github/workflows/ci.yml: pnpm typecheck (astro check), vitest, playwright smoke,
allowlist audit, visual-diff job (warn on PR, fail on tag).
.github/workflows/links.yml: weekly GET check of the allowlist with a browser User-Agent,
10s timeout. 403/405/429/5xx/timeout => `unknown`, never `broken`. Only 404/410 on two
consecutive runs => `broken`. It opens or updates a single issue listing failures.
It never edits content and never fails a deploy.

=====================================================================
## 11. PHASE P8 — DEPLOY TO CLOUDFLARE PAGES (FREE)
=====================================================================

- Add wrangler.jsonc with pages_build_output_dir = "./dist".
- Add "deploy": "wrangler pages deploy dist" and document the four dashboard steps in
  docs/DEPLOY.md: create account, connect the GitHub repo, framework preset Astro,
  build command `pnpm build`, output `dist`.
- If `wrangler whoami` is authenticated, deploy and report the preview URL.
  Otherwise stop cleanly and leave the instructions.
- Document in DEPLOY.md: pages.dev is free; *.eu.org is free for non-commercial open-source
  projects (manual approval, ~14 days); *.is-a.dev is free for open-source developer
  projects via a pull request; a .dz domain is NOT free. Buy nothing.
- Add a Cloudflare Pages SPA-safe static config (no redirects file needed for real routes).

=====================================================================
## 12. PHASE P9 — VERIFY, TAG, REPORT
=====================================================================

Run and record, in docs/VERIFICATION.md as a table:
  pnpm build · astro check · vitest · playwright · allowlist audit · visual diff per screen
  · Lighthouse (mobile, simulated 3G) on `/`, `/wilaya/31`, `/app/baridimob`, both languages
  · JS transferred on `/` in KB gzip · offline cold start · keyboard-only walkthrough

Acceptance for release v2.0.0:
  - 30 bilingual products, zero invented data, zero out-of-allowlist links.
  - 69 wilaya pages + 60 product pages + catalogue + search, both languages.
  - visual diff <= 1.0% at 1440 and <= 2.5% at 390 on every baseline screen.
  - Lighthouse: performance >= 95, accessibility 100, best practices >= 95, SEO >= 95.
  - JS <= 150 KB gzip on `/`.
  - PWA installable; one wilaya page readable offline after a visit.
  - Every gate above green, or an explicit written waiver in docs/DECISIONS.md.

Then: squash-merge `v2` into `main`, tag `v2.0.0`, push if authentication exists.

FINAL REPORT — 20 lines maximum, blunt:
  what shipped · final diff percentages per screen · Lighthouse numbers · JS size ·
  published vs backlogged products · what is still wrong · the three highest risks for a
  citizen using the site today. No optimism, no adjectives.

=====================================================================
## 13. AUTONOMY
=====================================================================

Never ask a question. Defaults: Astro + pnpm + Tailwind v4 + React islands; static only;
no backend; report = prefilled GitHub issue; fonts via @fontsource; dates ISO in data,
localised in UI; unknown product => BACKLOG; unknown wilaya coverage => national; missing
translation => Arabic + a "FR en préparation" badge, never machine translation of official
names.
You may install, delete, rewrite, refactor, commit and push. You may not: add a paid or
trial service, add a server, add analytics that identify users, invent a product, invent a
URL, restyle the design, or edit a baseline screenshot.