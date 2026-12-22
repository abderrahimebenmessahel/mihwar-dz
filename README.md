# Mihwar DZ (مِحور)

[![MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![CC BY 4.0](https://img.shields.io/badge/editorial-CC--BY--4.0-green.svg)](CONTENT-LICENSE)
[![PWA](https://img.shields.io/badge/PWA-installable-purple.svg)](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
[![Astro](https://img.shields.io/badge/Astro-5-orange.svg)](https://astro.build/)

Mihwar DZ is an independent, bilingual directory of digital products used in Algeria: choose one of 69 wilayas or search the curated catalogue, read what a product does, who it is for and how to start, then continue to its official site or app listing. It is a static, open-source project with no accounts, ads, cookies or visitor tracking.

**Deployment status:** Cloudflare Pages is configured for `mihwar-dz.pages.dev`, but the first deployment has not completed. See [deployment status](docs/DEPLOY.md).

## Features

- 72 curated products across 10 sectors, in Arabic and French.
- Search by product, category and wilaya; browse a keyboard-accessible 69-wilaya map and text list.
- Installable PWA with offline access after a page has been visited.
- Static pages built with Astro 5, TypeScript, Tailwind CSS v4 and React islands.
- Source and link checks keep product records tied to the committed seed catalogue and URL allowlist.

## Quickstart

Requirements: Node.js 22.12 or later and pnpm 12.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install --with-deps chromium
pnpm dev
pnpm build
```

The development server prints its local address. `pnpm build` writes the static site to `dist/`.

`SITE_URL` is the public build-time origin (default `https://mihwar-dz.pages.dev`), not a secret. Set it in the environment of the **entire** `pnpm build` command so Astro `site`, canonical/hreflang links, sitemap, robots and OpenGraph absolute URLs use the same origin. [.env.example](.env.example) documents the value; export it in your shell or configure it in Actions/Pages rather than relying on a local `.env` file for the Node post-build scripts.

## How to add a product

Add a candidate row to [`data/seed-catalogue.json`](data/seed-catalogue.json), the authoritative catalogue. Add bilingual editorial copy to [`data/seed-editorial.tsv`](data/seed-editorial.tsv), and provide opened-source receipts and channel resolutions required by the content checks. Use an **official URL only**. The build rejects rows that do not match the seed and allowlist rules; do not edit generated `content/apps.json` as the source of a new product.

Example of an existing seed row (use it as a shape example, not as a second product):

```json
{
  "id": "dzds",
  "nameAr": "بوابة الجزائر للخدمات الرقمية",
  "nameFr": "Dzair Digital Services",
  "url": "https://dzds.dz",
  "owner": "gov",
  "scope": "nat",
  "platforms": ["web", "android"],
  "category": "documents"
}
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for field values, source rules and checks.

## How to contribute

Open an issue for a bug, product addition or translation correction, then send a pull request with the change and its supporting official sources. Do not submit personal information. Read the [contribution guide](CONTRIBUTING.md), [Code of Conduct](CODE_OF_CONDUCT.md) and [security policy](SECURITY.md) first.

## Fork and deploy your own

1. Fork this repository and connect the fork in Cloudflare Workers & Pages.
2. Select **Pages**, the **Astro** preset, Node.js 24 and pnpm from `package.json`.
3. Set build command to `pnpm exec playwright install --with-deps chromium && pnpm build` and output directory to `dist`. Chromium is build-time audit tooling, not shipped code. If the builder cannot install it, use the Actions workflow below.
4. Set `SITE_URL` to your Pages origin, such as `https://your-project.pages.dev`, then deploy. No bindings, Workers, Functions, D1 or R2 are needed.

For the existing Direct Upload project, use [GitHub Actions deployment](docs/DEPLOY-ACTIONS.md): set the two repository secrets once, then run **Actions → deploy-pages → Run workflow**. GitHub builds and uploads the site. Cloudflare Pages offers a free static plan; see [docs/DEPLOY.md](docs/DEPLOY.md) for setup details, limits and the current deployment status.

## Licences

| Material | Licence | Details |
|---|---|---|
| Source code | MIT | [LICENSE](LICENSE) |
| Original editorial text | CC-BY-4.0 | [CONTENT-LICENSE](CONTENT-LICENSE) |
| OSM-derived map data | ODbL 1.0 | Attribution and source links in [NOTICE](NOTICE) and the site footer |
| Bundled fonts | SIL OFL 1.1 | IBM Plex Sans Arabic, Plus Jakarta Sans and JetBrains Mono; see package licences |
| Third-party product names, marks and icons | Their respective owners | Used for product identification; see [icon sources](data/icons.json) |

## Credits and links

- Map data: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
- Font files are self-hosted from Fontsource packages and retain their upstream SIL Open Font License notices.
- [GitHub repository](https://github.com/abderrahimebenmessahel/mihwar-dz) · [Verification](docs/VERIFICATION.md) · [Deployment](docs/DEPLOY.md) · [Open-source audit](docs/OPEN-SOURCE-AUDIT.md) · [Backlog](docs/BACKLOG.md)
