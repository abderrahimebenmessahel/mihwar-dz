# Deploy from GitHub Actions

The existing `mihwar-dz` Pages project is Direct Upload. Build and upload on GitHub's network, not the owner's connection. No local upload retry is needed.

## One-time owner setup

1. Cloudflare dashboard → **My Profile → API Tokens → Create Token → Custom token**. Add **Account → Cloudflare Pages → Edit** and restrict resources to the account containing `mihwar-dz`. Create the token and copy it once. Do not put it in a file, commit, issue or chat.
2. Find the **Account ID** in the **Workers & Pages** overview's right sidebar or the dashboard URL. `npx wrangler whoami` also prints it.
3. GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**. Add **CLOUDFLARE_API_TOKEN**, then **CLOUDFLARE_ACCOUNT_ID**. The token is secret; use repository secrets for both values. Alternatively, use the hidden terminal prompts (do not pass values on the command line):

   ```sh
   gh secret set CLOUDFLARE_API_TOKEN --repo abderrahimebenmessahel/mihwar-dz
   gh secret set CLOUDFLARE_ACCOUNT_ID --repo abderrahimebenmessahel/mihwar-dz
   ```

4. GitHub → **Actions → deploy-pages → Run workflow → main → Run workflow**. Later pushes to `main` deploy automatically, except changes limited to docs, Markdown, verification or design. Use **Run workflow** to deploy those explicitly.

Workflow: [deploy-pages.yml](../.github/workflows/deploy-pages.yml). It installs Node 24 and pnpm 12.18.0, runs `pnpm install --frozen-lockfile`, installs Playwright Chromium and its Linux dependencies (required by the browser audit inside `pnpm build`), then runs the same `pnpm build` already run by CI on `ubuntu-latest`, with `SITE_URL=https://mihwar-dz.pages.dev`. The build uses Node filesystem/path APIs and portable package scripts; there is no Windows-only build command. The path normalization in `astro.config.mjs` strips a drive-prefix slash only on Windows and leaves POSIX paths intact.

The Wrangler action receives credentials through secret inputs; the workflow never prints them. No paid Cloudflare component, server or binding is added. A local Wrangler OAuth login does not create these GitHub secrets. Missing secrets will prevent deployment; a failed workflow does not mean the site exists.

After success, take the deployment ID and URL from the action, perform the live checks in [DEPLOY.md](DEPLOY.md), and only then publish [the launch post](LAUNCH-FACEBOOK.md). The dashboard billing/plan must be checked separately before claiming **Free confirmed**. Record **no expiry, no billing** only when verified. Review is due **2027-01-21** (30 days after this setup record, 2026-12-22).
