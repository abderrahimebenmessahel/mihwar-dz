# Deployment

Mihwar is static and targets Cloudflare Pages Free. It uses no Worker, D1, R2, Turnstile, paid service or payment method. Current documented Pages limits are unlimited static requests and 500 builds per month; verify current limits in Cloudflare's dashboard before deployment.

## Dashboard steps

1. Create a free Cloudflare account.
2. Connect the public GitHub repository to Pages.
3. Choose Astro as the framework preset.
4. Set build command to `pnpm build` and output directory to `dist`.

The default hostname is `<project>.pages.dev`. `*.eu.org` may be available free to non-commercial open-source projects after manual approval (often about 14 days). `*.is-a.dev` is available to qualifying open-source developer projects through a pull request. A `.dz` domain is not free. Buy nothing for this project.

The local CLI command is `pnpm deploy` after `wrangler.jsonc` is added in P8 and Wrangler is authenticated with `wrangler login`. No hosted preview is claimed until a real deployment has completed.
