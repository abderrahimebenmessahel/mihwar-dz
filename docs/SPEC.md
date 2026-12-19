# Product specification — Amendment 8

Mihwar DZ is an independent, bilingual directory of Algerian digital products. A
record answers three questions: what it does, who it is for and how to start. Visitors
browse by wilaya or category, search the catalogue, open a product sheet and leave for
an allowlisted official site or app store listing.

The site is a static Astro build. It does not perform transactions, explain
administrative procedures, create accounts, accept submissions, store personal data or
run tracking analytics. Arabic is the default locale and French is a full peer locale.

Only rows in `data/seed-catalogue.json` can be published. Store listings come from
deterministic opened-page resolutions in `data/seed-channel-resolution.json`; receipt
dates and attempted URLs are in `data/seed-receipts.json`. Unknown endpoint status,
cost and Arabic interface completeness remain visibly unknown. Owner supplied scope is
shown as seed scope and does not establish current local operation.

The owner export under `design/ai-studio/` defines the visual identity. The 36
screenshots in `design/baseline/` and the baseline-v2 contracts are immutable. Map
boundaries use the 69 wilaya geometry, with a searchable text equivalent and visible
ODbL credit. All external URLs are checked against `data/urls.allowlist.txt`.

## Routes

- Arabic: `/`, `/apps/`, `/app/<slug>/`, `/wilaya/<code>/`, `/search/`, `/404.html`.
- French: `/fr/`, `/fr/apps/`, `/fr/app/<slug>/`, `/fr/wilaya/<code>/`, `/fr/search/`, `/fr/404.html`.
- Wilaya codes are stable `01`–`69`; product slugs are ASCII and shared across locales.

## Privacy and deployment

All pages and indexes are static files. There is no API, Worker, database, form, cookie
or analytics script. Feedback opens a prefilled GitHub issue. The deployment target is
the free Cloudflare Pages tier.
