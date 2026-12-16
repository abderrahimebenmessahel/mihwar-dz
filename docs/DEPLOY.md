# Free deployment

The static app, Pages Function, migration and offline worker are implemented. No Cloudflare deployment exists from this execution: `wrangler whoami` reported no authentication. `https://mihwar-dz.pages.dev` is a configurable proposed origin, not a live URL. Reporting is visibly disabled until Turnstile and D1 are configured.

## Local use

Install Node 24 LTS and pnpm 12.18.0. In the project directory:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

Open http://127.0.0.1:4321/ or /fr/. Production checks:

```sh
pnpm check
pnpm visual:diff
pnpm preview --port 4321
```

`pnpm check` builds first, then runs typechecking, unit/browser tests, the allowlist/content/licence gates and mobile Lighthouse. It does not submit external forms. `pnpm check:links` makes bounded public GET requests and writes availability observations. Only the scheduled workflow passes `--weekly`.

Amendment 3's visual gate is separate and currently fails: 37.357% / 52.818% / 43.586% against limits of 1.5% / 3% / 3%. Twelve design iterations are exhausted. The package remains 0.1.0 and no v0.2.0 tag is created. CI uploads visual artifacts even on failure; the visual job is advisory on PR/main and blocking on `v*` tags. Passing `validate:release` alone checks the existing content/runtime contract, not visual acceptance. Missing Cloudflare authentication remains documented here and did not stop the source work.

## Four dashboard steps

1. **Pages:** on a Cloudflare Free account open Workers & Pages → Create → Pages → Connect to Git, and select the public `abderrahimebenmessahel/mihwar-dz` repository and `main`. Use build command `npx --yes pnpm@12.18.0 install --frozen-lockfile && npx --yes pnpm@12.18.0 build`, output `dist`, environment `NODE_VERSION=24`. Let Cloudflare allocate the free pages.dev hostname; set `SITE_URL` to that exact HTTPS origin. No payment method or paid plan is required.
2. **D1:** open Storage & databases → D1 → Create database, name it `mihwar-reports`. Copy its database UUID into `database_id` in `wrangler.toml`, commit and push. In the D1 console run `migrations/0001_reports.sql`. Under Pages Settings → Bindings, bind this database as `DB` for production and preview. Use a separate empty database for previews if testing writes.
3. **Turnstile:** create a free Managed widget for the exact Pages hostnames. Under Pages environment variables put its public site key in `PUBLIC_TURNSTILE_SITE_KEY`; add its secret as encrypted `TURNSTILE_SECRET_KEY`. Rebuild because the public key is compiled into the HTML. The code verifies hostname and action `report`; never use demonstration keys in production.
4. **Deploy and verify:** trigger a preview after the binding/key changes. Open Arabic/French services, search `ميلاد` and `naissance`, submit one fixed-reason test report and confirm HTTP 204 and one D1 row. Visit a service once, disable network and reload; check the offline notice. Confirm the real origin in canonical URLs and sitemap, then promote. Static-only deployments are usable with reporting visibly unavailable.

The Pages Function is the sole write route `/api/report`; `public/_routes.json` excludes all other paths from Functions billing. Pages Functions consume the Workers free quota. `_headers` controls static response caching; the Function sends its own `Cache-Control: no-store`. Reports never enter service-worker caches.

## Equivalent CLI steps after Cloudflare login

```sh
pnpm build
pnpm exec wrangler whoami
pnpm exec wrangler d1 create mihwar-reports
# Put the returned database_id in wrangler.toml, never a guessed UUID.
pnpm exec wrangler d1 migrations apply mihwar-reports --remote
pnpm exec wrangler pages project create mihwar-dz --production-branch main
pnpm exec wrangler pages secret put TURNSTILE_SECRET_KEY --project-name mihwar-dz
# Set SITE_URL and PUBLIC_TURNSTILE_SITE_KEY in the build environment, then rebuild.
pnpm build
pnpm exec wrangler pages deploy dist --project-name mihwar-dz --branch preview
```

Use dashboard-provided names if `mihwar-dz` is unavailable. Never run `d1 create` twice for an existing database. A secret prompt is interactive and must not be pasted into a shell command or committed. Local D1 check: `pnpm exec wrangler d1 migrations apply mihwar-reports --local`; local Functions preview: `pnpm exec wrangler pages dev dist`.

## Free quota envelope

Official documentation was fetched on 2026-12-16; quotas are provider policies, not perpetual guarantees. Keep the Free plan with no payment method and no paid add-ons. Hitting a free quota can stop service; never opt into paid overage.

| Resource | Free ceiling | Usage by this execution |
| --- | --- | --- |
| Pages | 500 builds/month; unlimited static requests | 0 hosted builds/deployments |
| Workers / Pages Functions | 100,000 requests/day; 10 ms CPU/request on Free | 0 hosted requests |
| D1 | 5 GB total storage; 5 million rows read/day; 100,000 rows written/day; 500 MB per database | No remote database or rows |
| Turnstile | Free plan, 20 widgets; unlimited challenges | No widget created |
| GitHub Actions | Standard runners free for public repositories | See Actions runs; local checks do not consume runner minutes |

Sources: [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/).

The report table has a primary key and retention index: a report consumes more than one billed row write. Storage/counts require dashboard monitoring. Each report deletes expired rows using the index; if the service receives no writes, run `DELETE FROM reports WHERE created_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-90 days');` in D1 for maintenance. The app does not query provider edge logs. Web Analytics is optional and remains unconfigured; no analytics script ships by default.

Use the free pages.dev hostname. Later eu.org / is-a.dev applications are optional and subject to their current acceptance rules; they are not release dependencies. is-a.dev is aimed at developers, so acceptance for this civic project is not promised. A .dz registration is outside the zero-cost deployment budget; none was purchased.
