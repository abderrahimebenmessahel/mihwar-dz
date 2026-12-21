# Contributing

Issues and pull requests are welcome. Open an issue for a bug, product candidate or translation correction. For a change, fork the repository, create a focused branch, make the change, and open a pull request against `main`. Link the issue and explain the user-visible effect. Do not include personal information in issues or commits.

## Add a product

The authoritative source is `data/seed-catalogue.json`; `content/apps.json` is generated and must not be edited as the seed. Product additions need an owner-approved seed row and supporting opened sources. **Official URL only:** the product URL must be the official product or organization page, and every CTA host must be in the `service` tier of `data/urls.allowlist.txt`. Do not infer features from a title or from an app-store search result.

Required seed fields:

- `id`: stable, unique ASCII slug.
- `nameAr`: Arabic product name.
- `nameFr`: French product name.
- `url`: official HTTPS URL.
- `owner`: `gov`, `public` or `private`.
- `scope`: `nat` or a comma-separated list of two-digit wilaya codes.
- `platforms`: observed channel types such as `web`, `android`, `ios` or `ussd`.
- `category`: one of the existing ten categories in `src/data/categories.ts`.

Record a real ISO `lastChecked` date and the URLs actually opened in the source/receipt data. Add the bilingual editorial row to `data/seed-editorial.tsv`. Use `data/seed-channel-resolution.json` and the committed resolution receipts for store and platform channels. Keep unknown claims out of the text and put unresolved candidates in `docs/BACKLOG.md`.

## Translations

Keep Arabic and French as peers. Preserve official product names and URLs, and link the source used for a proposed translation. Do not machine-translate official names or add unverified claims.

## Before opening a pull request

Run the checks that apply to your change:

```sh
pnpm install --frozen-lockfile
pnpm validate:content
pnpm check:allowlist
pnpm build
pnpm typecheck
pnpm test
pnpm test:e2e
```

CI also checks seed curation, generated routes, link/allowlist rules, client licence scope, browser budgets and visual/style contracts. A failed required check must be addressed before merge. Do not add user accounts, forms, tracking analytics, remote production assets, unlisted hosts, paid services or secrets.

See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md).
