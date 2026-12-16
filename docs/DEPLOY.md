# Deployment — blocked, not performed

No Cloudflare resource or billable account was created. The proposed hostname in
configuration is not proof that a Pages project exists. Do not deploy while
`pnpm validate:release` or the licence gate fails. No Worker, D1 or PWA is implemented.

## Local development

Install Node 22.12+ and pnpm 12.18.0, then from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev
```

The local URL is http://127.0.0.1:4321/ (French: /fr/).
Build and inspect the static output using:

```sh
pnpm build
pnpm preview --port 4321
pnpm check
pnpm validate:release
pnpm check:licenses
```

## GitHub

The environment had working GitHub authentication on 2026-12-16. Repository creation
must not overwrite an existing remote. If no remote has yet been created, these are
the owner's requested commands after reviewing the held publication status:

```sh
gh auth status
gh repo create mihwar-dz --public --source=. --push
```

## Four dashboard steps, only after all release gates pass

1. In Cloudflare, open Workers & Pages, create a Pages application, connect the public
   GitHub repository and select `main`. Select the free plan; do not add a payment method.
2. Set build command `pnpm build`, output directory `dist`, supported Node version
   and `SITE_URL` to the actual allocated `https://<project>.pages.dev` hostname.
3. Confirm there are no paid add-ons, payment details, external CMS or paid API bindings.
   For M1, follow the later tested Worker/D1/Turnstile instructions; they do not exist yet.
4. Deploy a preview and check Arabic/French routing, allowlist, accessibility, cache and
   source links. Promote only after M0–M6 gates. Do not invent a live preview URL.

## Budget envelope supplied by the owner — not independently certified current pricing

| Service | Brief's free-tier ceiling | Resources used by this execution |
| --- | --- | --- |
| Cloudflare Pages | Unlimited static requests; 500 builds/month | 0 deployments, 0 builds |
| Workers | 100,000 requests/day | 0 requests |
| D1 | 5 GB; 5M rows read/day; 100k rows written/day | No database; 0 rows |
| Turnstile / Web Analytics | Free offerings specified in brief | Not configured |

Recheck official Cloudflare limits before M5; providers may change free plans, so
"zero cost forever" cannot be guaranteed by a software repository. Fail closed to
free plans rather than enabling paid overage or attaching a payment method.

Use the allocated pages.dev subdomain. The brief mentions eu.org and is-a.dev as
possible later free alternatives; availability and eligibility are not verified and
are not release commitments. No assertion is made that every eu.org registration
requires a non-commercial open-source project. A .dz domain is outside this budget;
no registrar price was verified and none was purchased.
