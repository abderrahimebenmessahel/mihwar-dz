# Seed channel backlog — Amendment 8

All 72 seed products are published. No `play:` app-only row failed. The following exact-title resolutions failed; no substitute package or guessed store URL is used.

| Product | Channel | Recorded result | Published fallback |
|---|---|---|---|
| idjraati | Android | Idjraati: exact-title-not-found | Exact ministry seed page; Android remains in seed platforms, not in resolved channels |
| anem | Android | Agence nationale de l'emploi: exact-title-not-found | Exact seed web URL |
| elhanaa | iOS | El Hanaa: exact-title-not-found | Seed web URL and known Android identifier |
| casnos | iOS | CASNOS: exact-title-not-found | Seed web URL and resolved Android listing |

Full query URLs, ordered results, expected titles and receipts: `data/seed-channel-resolution.json` and `data/seed-receipts.json`. The 22 monogram fallbacks are listed with attempts in [ICONS.md](ICONS.md).

No non-seed product is queued for automatic publication. Jumia, Yango, Uber, Bolt, Careem, university/library entries, news articles and PDFs are not catalogue additions. New waves require an owner-reviewed seed row. Discovery and promotion commands are not run in CI and cannot write to `content/`.
