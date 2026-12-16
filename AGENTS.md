# MIHWAR DZ — AUTONOMOUS BUILD BRIEF v1

You are the sole engineer of a new open-source project. Execute end-to-end without asking
questions. Where this brief is silent, pick the simplest option that satisfies the constraints,
implement it, and record the choice in docs/DECISIONS.md. Only two conditions may stop you:
(a) no GitHub authentication available when a push is required, (b) a legal ambiguity that
would require publishing unverified government facts.

## 1. PRODUCT

Mihwar DZ (Arabic: مِحور) is an independent, non-governmental, bilingual (Arabic/French)
civic directory and guidance layer for Algerian digital public services.

It does NOT perform transactions. It explains a service, its prerequisites, cost, delay,
channels, and links out to the official source. It is a wayfinding layer, not a portal.

Primary user: an Algerian citizen on a mid/low-end Android phone, unstable mobile data,
reading Arabic by default, French for administrative terminology.

Definition of success: a citizen finds the correct official service and knows what to bring
before leaving home.

## 2. HARD CONSTRAINTS — violating any of these means the task failed

1. ZERO COST, FOREVER. No paid service, no expiring trial, no credit card.
   Forbidden: Vercel Hobby (non-commercial clause), Supabase (pauses after 7 days of
   inactivity), Cloudflare R2 (requires a payment method), any hosted CMS, any paid API,
   any paid font, any "free for 14 days" SaaS.
   Allowed: Cloudflare Pages, Cloudflare Workers, Cloudflare D1, GitHub (public repo),
   Pagefind, Cloudflare Turnstile, Cloudflare Web Analytics.
2. NO ACCOUNTS, NO PII. No login, no email capture, no identity forms. The only write
   endpoint is "report a broken link" accepting {path, service_id, note?} behind Turnstile.
3. NO INVENTED FACTS OR URLS. External links may only come from data/urls.allowlist.txt.
   The build MUST fail if any rendered external link is not in that file.
   If you believe a service exists but is not in the allowlist, do not add it: append it to
   docs/BACKLOG.md as a candidate with status "unverified".
4. NO ENGLISH IN THE UI. Every user-facing string exists in `ar` and `fr`. English is only
   for code, comments, commits, and docs.
5. ARABIC IS RTL, SERVER-RENDERED. `<html lang="ar" dir="rtl">` decided at build time,
   never in an effect. Use Tailwind logical properties (ms/me/ps/pe/start/end).
   Never ml/mr. Never flex-row-reverse for RTL.
6. NO EXTERNAL ASSETS. No remote images, no Google Fonts CDN, no icon CDN. Self-host fonts
   via @fontsource. Icons as local SVG (lucide is acceptable as a dependency).
7. PERFORMANCE IS A FEATURE. <= 150 KB gzip JS on first load of `/`. Any 3D/WebGL is
   lazy-loaded after first paint and never blocks text.
8. ACCESSIBILITY: WCAG 2.2 AA. Keyboard operable, visible focus, contrast >= 4.5:1,
   respects prefers-reduced-motion, and every visual (including the map) has a text/list
   equivalent that is always reachable.
9. LICENSES: MIT for code, CC-BY-4.0 for original editorial content, ODbL attribution for
   OSM-derived geodata (visible credit + link in the footer). Dependencies limited to
   MIT/Apache-2.0/ISC/OFL. No Commons Clause components redistributed as libraries.
10. NO SECRETS IN GIT. Commit .env.example only.

## 3. STACK — use exactly this unless it blocks you

- Astro 5+ with TypeScript, `output: 'static'`, React integration for islands only.
- Tailwind CSS v4 with logical properties. Design tokens as CSS custom properties.
- Content: Markdown/MDX + YAML front-matter, validated with `zod` at build time.
- Search: Pagefind (static index, offline-capable, indexes both languages).
- PWA: `vite-plugin-pwa` / Workbox. Precache the shell + top-level pages only.
- Charts (if needed): Recharts. Animation: `motion` (respect reduced motion).
- Map: SVG-first (one `<path>` per wilaya, real `<a>`/`<button>`, `aria-label`).
  WebGL (three + @react-three/fiber) is optional, lazy, and only if the reference image
  implies extrusion. The SVG version must remain the default on low-end devices.
- Package manager: pnpm. Tests: Vitest + Playwright + axe-core.
- Deploy: Cloudflare Pages + one Worker route + D1.

## 4. REPOSITORY LAYOUT — create exactly this

    /AGENTS.md                  <- write this brief into it, verbatim, as the project constitution
    /README.md                  <- Arabic first, then French, then a short English dev section
    /LICENSE                    <- MIT
    /CONTENT-LICENSE            <- CC-BY-4.0
    /CONTRIBUTING.md
    /docs/SPEC.md
    /docs/DATA-MODEL.md
    /docs/ROADMAP.md
    /docs/DECISIONS.md          <- append-only ADR log: date, decision, reason, alternatives
    /docs/CHANGELOG.md
    /docs/DEPLOY.md
    /docs/BACKLOG.md            <- unverified candidates (never rendered)
    /docs/SEED-SERVICES.md      <- the seed table from section 6, versioned
    /docs/DESIGN.md             <- see section 7
    /docs/design/README.md      <- where the owner will drop reference.png
    /data/families.yaml         <- the 12 service families
    /data/wilayas.yaml          <- 69 wilayas: code 01..69, name_ar, name_fr, lat, lng
    /data/wilayas-69.geojson
    /data/urls.allowlist.txt    <- one host per line, lowercase, no protocol
    /content/services/*.yaml
    /content/journeys/*.yaml
    /content/providers/*.yaml
    /scripts/validate-content.mjs
    /scripts/check-allowlist.mjs
    /scripts/check-links.mjs
    /src/pages, /src/layouts, /src/components, /src/lib, /src/styles
    /tests/
    /.github/workflows/ci.yml
    /.github/workflows/links.yml

## 5. INTERNATIONALISATION — exact rules

- Astro i18n: locales ['ar','fr'], defaultLocale 'ar', routing:
  prefixDefaultLocale: false, redirectToDefaultLocale: true, fallback { fr: 'ar' }.
  Declare redirectToDefaultLocale explicitly (the default flipped in Astro 6).
- Arabic lives at `/`, French at `/fr/`. URLs use stable ASCII slugs, identical in both
  locales: `/services/acte-naissance` and `/fr/services/acte-naissance`.
  Never localise the path segment. The slug comes from the French official name, kebab-case.
- One content file per entity, containing both languages:

      i18n:
        ar: { title, summary, who, requirements[], steps[], cost, delay }
        fr: { title, summary, who, requirements[], steps[], cost, delay }

  `fr` may be omitted ONLY with `translation_status: pending`; then the page renders the
  Arabic content plus a visible French badge explaining the French version is in progress.
  Never machine-translate official institution names: use the official French name.
- Emit correct `hreflang` pairs, one `sitemap.xml`, and `<html lang>` per page.
- Western digits by default for codes, amounts and dates (Algerians use them in admin
  documents). Provide a locale-aware date formatter; store dates as ISO in data.
- Language switcher preserves the current page (same slug, other prefix).

## 6. CONTENT MODEL AND SEED DATA

### 6.1 Service schema (enforced by zod; build fails on violation)

    id            kebab-case ASCII, immutable, never reused
    family        one of the 12 families
    scope         national | wilaya | commune
    wilayas       "all" or array of codes
    provider_id   reference to content/providers
    i18n          as in section 5
    official_url  must be in allowlist
    alternatives  [] (must also be in allowlist)
    channels      [web, mobile_app, ussd, office]
    languages     [ar, fr]
    cost_dzd      number or null
    delay         free text, short
    verified_at   ISO date
    confidence    high | medium | low
    status        verified | stale | broken | draft
    sources       array of URLs (news/official) that justify the claims
    notes         internal only, never rendered

Rule: a service with `status: draft` is never published. `stale` renders with a visible
"may be outdated" notice. `broken` renders an alternative channel and a report button.

### 6.2 The 12 families (data/families.yaml)

identity_documents, justice, money_payments, social_security, employment_support,
housing, health, education, utilities_billing, transport, local_wilaya, digital_safety.

Each family needs: id, label_ar, label_fr, icon name, sort order.

### 6.3 SEED ALLOWLIST — the only hosts you may use in v1

Copy these exactly into data/urls.allowlist.txt (hosts only):

    dzds.dz
    bawabatic.dz
    services.interieur.gov.dz
    cnas.dz
    teledeclaration.cnas.dz
    elhanaa.cnas.dz
    eservices.casnos.com.dz
    mtess.gov.dz
    poste.dz
    baridiweb.poste.dz
    edcarte.poste.dz
    aadl.dz
    sakani.dz
    plateforme.mhuv.gov.dz
    ade.dz
    algerietelecom.dz
    paiement.algerietelecom.dz
    mesrs.dz
    circulaire.mesrs.dz
    awlyaa.education.dz
    bac.onec.dz
    arpce.dz
    ons.dz
    nic.dz
    cerist.dz
    joradp.dz
    api.data-dz.com

Everything else (Yassir, temtem, Ouedkniss, wilaya portals, SEOR, banks) stays in
docs/BACKLOG.md as unverified. Do not invent a wilaya portal URL under any circumstance.

### 6.4 Seed services — create these 22, both languages, status verified

| id | family | scope | official_url | notes for content |
|---|---|---|---|---|
| dzds-portal | identity_documents | national | https://dzds.dz | National unified portal. Requires an account plus in-person activation of the digital identity before most services; explain this prerequisite explicitly. |
| acte-naissance-12s | identity_documents | national | https://dzds.dz | Birth certificate 12S, digital extraction, accepted by administrations per official instruction. |
| acte-mariage | identity_documents | national | https://dzds.dz | Electronic marriage certificate. |
| acte-deces | identity_documents | national | https://dzds.dz | Death certificate. |
| casier-judiciaire | justice | national | https://dzds.dz | Bulletin n°3. |
| certificat-nationalite | justice | national | https://dzds.dz | Nationality certificate. |
| interieur-etat-civil | identity_documents | national | https://services.interieur.gov.dz | Ministry of Interior civil-status portal, Arabic/French/Tamazight UI. |
| bawabatic-catalogue | identity_documents | national | https://bawabatic.dz | Older national catalogue of procedures, useful for reading requirements, not for transactions. |
| cnas-assure | social_security | national | https://cnas.dz | Salaried workers' social insurance: services list and access points. |
| cnas-elhanaa | social_security | national | https://elhanaa.cnas.dz | Insured person space: reimbursements, attestations, dependants. |
| cnas-teletransmission | social_security | national | https://teledeclaration.cnas.dz | Employer tele-declaration and online payment. |
| casnos-eservices | social_security | national | https://eservices.casnos.com.dz | Non-salaried workers: contributions, Damancom and Himayati apps. |
| baridimob | money_payments | national | https://www.poste.dz | Postal banking app, CCP balance, transfers, card blocking. |
| baridiweb | money_payments | national | https://baridiweb.poste.dz | Web version of the same service. |
| edahabia-adhesion | money_payments | national | https://edcarte.poste.dz | How to subscribe to the Edahabia card and mobile banking. |
| aadl-plateforme | housing | national | https://aadl.dz | AADL rent-to-own programme: account activation, file upload, instalments. |
| sakani | housing | national | https://sakani.dz | Unified registration for LPA and FNPOS housing. |
| housing-e-portals | housing | national | https://plateforme.mhuv.gov.dz | e-Housing, e-Primmob, e-Agimmob entry points. |
| ade-water-bill | utilities_billing | national | https://www.ade.dz | Water bill payment with CIB; explain the 25-character electronic key. |
| algie-telecom-payment | utilities_billing | national | https://paiement.algerietelecom.dz | Landline/internet bill payment and recharging. |
| progres-orientation | education | national | https://mesrs.dz | University orientation, registration and results platform. |
| bac-registration | education | national | https://bac.onec.dz | Baccalaureate registration and results. |
| arkami-sim-check | digital_safety | national | https://arpce.dz | USSD *254# to list SIM cards registered in your name (channel: ussd, no URL). |

If an HTTP HEAD check fails for any of these, keep the entry but set confidence: medium and
add a note in docs/CHANGELOG.md. Never silently drop it.

### 6.5 Editorial voice

Neutral, factual, second person. Max 2 sentences per field. No marketing adjectives.
No promises about government behaviour. Every factual claim traceable to `sources[]`.
Each service page ends with: "هذا الموقع مستقل وغير حكومي. المعلومات إرشادية وقد تتغير.
تحقق دائمًا من الرابط الرسمي."

## 7. DESIGN — DEFERRED TO THE OWNER'S IMAGE

The owner will place a reference design image at docs/design/reference.png. The image is the
single source of truth for visual identity. Your job is to extract tokens from it and apply
them faithfully; do not invent a competing identity.

- If docs/design/reference.png does not exist when you reach M2: do NOT block. Ship a
  neutral, accessible theme using CSS custom properties (plus a violet accent family as a
  placeholder, since the brief specifies violet), and continue. Record the decision.
- Invariants that survive any image: contrast >= 4.5:1 for body text; full RTL; no text over
  an image without a scrim; micro-interactions <= 300ms; reduced-motion respected; the map
  always has a list alternative; Western digits for codes.
- Write docs/DESIGN.md describing what you extracted (palette, type scale, radii, shadows,
  motion) and where each token is used.
- The wilaya map must reflect the current administrative division: 69 wilayas
  (Law 26-06 of 4 April 2026, wilayas 59–69), not 48 or 58.
  Geodata: use the GeoJSON/SVG in data/wilayas-69.geojson (OSM-derived, ODbL; credit in
  footer). Each wilaya is a real focusable link carrying its Arabic and Latin name.

## 8. MILESTONES — execute in order, commit at each boundary

M0 — SKELETON, NO VISUAL DESIGN
Astro + TS + Tailwind + i18n config + zod schema + allowlist script + 69 wilayas data +
the 22 seed services in ar and fr + neutral pages for /services, /services/[slug],
/wilayas, /wilayas/[code]. Git initialised, MIT license, README in three sections.
Accept: build passes; every service has ar+fr+sources+verified_at; allowlist check passes;
Playwright smoke on 5 routes; no English UI strings.

M1 — FUNCTIONAL COMPLETENESS
Filters (family, scope, channel), search with Pagefind over both locales, empty states,
report-link Worker + D1 migration + Turnstile, sitemap + hreflang, 404 in both languages.
Accept: search returns results for "ميلاد", "acte de naissance", "naissance";
report endpoint stores a row and returns 204; Lighthouse a11y >= 95 on 3 routes.

M2 — VISUAL IDENTITY
Extract tokens from the reference image if present; otherwise neutral + violet placeholder.
Build the landing page and the wilaya map (SVG first). WebGL only if the image requires it,
lazy, with the SVG fallback retained.
Accept: JS <= 150 KB gzip on `/`; map fully keyboard navigable; list alternative present;
perf >= 90 mobile; reduced-motion path verified.

M3 — JOURNEYS
8 life-event journeys (newborn, marriage, moving house, retirement, starting a business,
studying abroad, water/electricity problem, lost documents). Each journey = ordered steps
with an explicit prerequisites graph and a printable checklist.
Accept: every step links to an existing service page; cycles impossible; a journey renders
correctly in both languages even when one service is `stale`.

M4 — PWA AND RESILIENCE
Installable, offline shell, cached service pages for the visited ones, offline notice,
"last verified" visible everywhere.
Accept: installable per Lighthouse; a service page opens offline after one visit;
no stale cache after a deploy (versioned SW).

M5 — AUTOMATION AND POLISH
GitHub Actions: ci.yml (typecheck, unit, e2e, build, lighthouse) and links.yml (weekly HEAD
check of the allowlist, opens an issue listing failures). Cloudflare Pages + Worker + D1
config files and docs/DEPLOY.md with exact free-tier limits.
Accept: workflows green on the default branch; DEPLOY.md is executable by a non-expert.

M6 — SELF-REVIEW AND RELEASE
Run an adversarial pass: list the 10 most likely ways this project misleads a citizen, then
fix or document each. Tag v0.1.0. Write a final report.

## 9. GIT AND OPEN SOURCE PROTOCOL

- `git init -b main`, .gitignore for node_modules/.astro/dist/.env.
- Commit per milestone minimum: `feat(M0): skeleton, i18n, seed data`.
  Conventional Commits. Never force-push. Never commit secrets or build output.
- Add CONTRIBUTING.md (how to add a service: the YAML + the two sources required),
  issue templates (broken link, new service, translation), and a SECURITY note stating the
  project stores no personal data.
- If `gh auth status` succeeds: `gh repo create mihwar-dz --public --source=. --push`.
  Else: leave the repo committed locally and write the exact commands in docs/DEPLOY.md.
  Do not invent credentials, do not use SSH keys you did not create.

## 10. DEPLOYMENT — FREE TIER ONLY

- Cloudflare Pages: static requests free and unlimited, 500 builds/month.
- Workers: 100,000 requests/day. D1: 5 GB, 5M rows read/day, 100k rows written/day.
- Domain: the app runs on `<project>.pages.dev` (free). Do not buy a domain.
  Document in DEPLOY.md that `*.eu.org` and `*.is-a.dev` are free later options requiring a
  non-commercial open-source project, and that `.dz` is not free.
- If `wrangler whoami` is authenticated, deploy a preview and report the URL.
  Otherwise stop at configuration and document the four dashboard steps.

## 11. AUTONOMY AND DEFAULTS

Never ask the owner a question. When ambiguous, apply these defaults and log them:
framework Astro; pnpm; search Pagefind; analytics Cloudflare Web Analytics; map SVG-first;
date format ISO in data, localised in UI; numbers Western digits; slug from French name;
fallback language Arabic; content max 2 sentences; unknown service => BACKLOG, never publish.
You may install dependencies, refactor, write tests, create branches and commits.
You may NOT: add a paid service, add a backend that stores PII, invent URLs, translate
official institution names freely, or deploy anywhere that requires a payment method.

## 12. VERIFICATION LOOP

After each milestone: build -> typecheck -> unit -> e2e -> allowlist check -> content
validation -> Lighthouse (mobile, simulated 3G). If a gate fails, fix it before committing.
Finish every milestone with a 5-line summary in docs/CHANGELOG.md.

## 13. FINAL REPORT (required)

Return a single message containing: what shipped per milestone, the exact commands to run
locally, what remains blocked and why, the free-tier limits you consumed, the list of
unverified candidates left in BACKLOG, and the three highest risks for a citizen using the
site today. Be blunt about what is missing rather than optimistic.
