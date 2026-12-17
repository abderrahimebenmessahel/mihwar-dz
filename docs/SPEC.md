# Product specification

Mihwar DZ is an independent, non-governmental directory of Algerian digital products. A record describes one website or application and answers three questions: what it does, who it is for, and how to start. Visitors can browse by wilaya or category, search the catalogue, open a product sheet, and leave for an allowlisted official site or app-store listing.

The site is a static Astro build. It does not perform transactions, explain administrative procedures, create accounts, accept submissions, store data or run tracking analytics. Arabic is the default locale and is rendered right-to-left at build time; French is a full peer locale. No user-facing interface string may be English.

Only products listed in `docs/SEED-SERVICES.md` can be published. Facts require sources that were actually opened. Unconfirmed products, store listings and local coverage remain in `docs/BACKLOG.md` and are never rendered. Every external URL is checked against its tier in `data/urls.allowlist.txt` during the build.

The owner-provided export under `design/ai-studio/` defines the visual identity. The 36 screenshots in `design/baseline/` are immutable comparison inputs. Product content and static routes are generated at build time. Map boundaries use the 69-wilaya SVG and GeoJSON; the map always has a searchable text equivalent and visible ODbL credit.

## Routes

- Arabic: `/`, `/apps/`, `/app/<slug>/`, `/wilaya/<code>/`, `/search/`, `/404.html`.
- French: `/fr/`, `/fr/apps/`, `/fr/app/<slug>/`, `/fr/wilaya/<code>/`, `/fr/search/`, `/fr/404.html`.
- Wilayas use stable two-digit codes `01`–`69`; product slugs are ASCII and shared across locales.

## Privacy and deployment

All pages and indexes are static files. There is no API, Worker, database, form, cookie or analytics script. Feedback opens a prefilled GitHub issue link. The deployment target is the Cloudflare Pages free tier.
