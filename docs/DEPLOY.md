# Cloudflare Pages — static deployment

1. Create a Cloudflare account using the free plan.
2. In Workers & Pages, create a Pages project and connect the GitHub repository.
3. Choose the Astro framework preset. Set `SITE_URL` to the actual Pages origin and Node 24. No bindings or Functions are required.
4. Set build command `pnpm build`, output directory `dist`, and deploy only after the release checks pass.

For an authenticated CLI: `pnpm exec wrangler whoami`, then `pnpm build` and `pnpm deploy`. `wrangler.jsonc` declares the static output. `_headers` disables stale HTML caching; `404.html` prevents the default SPA catch-all. Real routes need no redirects file. A French explicit 404 is available at `/fr/404/`; unknown paths use the Arabic Pages error document.

The default `mihwar-dz.pages.dev` origin in configuration is a proposed project address, not a verified deployment. Set `SITE_URL` before a production build. There is no backend, paid plan, trial or payment configuration.

`pages.dev` is free. `*.eu.org` offers free names for non-commercial open-source projects, subject to manual approval (the brief estimates about 14 days; approval and timing are not guaranteed). `*.is-a.dev` offers names for open-source developer projects through a pull request subject to its rules. A `.dz` domain is not free. No domain has been purchased.

Offline works after the service worker has installed. A first-ever visit without a network connection cannot load a site that the browser has never downloaded.
