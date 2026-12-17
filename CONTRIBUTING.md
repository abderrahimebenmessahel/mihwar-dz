# Contributing

Add one bilingual record to `content/apps.json`. Use a stable ASCII ID and provide the Arabic and French name, tagline, description, intended audience, and start instructions. Include category, owner, coverage, platforms, cost and Arabic support only when supported by the sources.

Open and record the official sources supporting factual claims. Use a real ISO `lastChecked` date for the day you checked them. A link responding successfully does not verify product availability or a feature. Unconfirmed products and store listings go in `docs/BACKLOG.md`; they must not appear in generated pages.

Every CTA host must be in the `service` tier of `data/urls.allowlist.txt`; citations must use the `evidence` tier. Run `pnpm validate:content`, `pnpm check:allowlist` and `pnpm build` before submitting. Do not add user accounts, forms, analytics that track visitors, remote assets, unlisted hosts or paid dependencies.
