# Seed publication boundary — Amendment 8

The 72 rows in `data/seed-catalogue.json` replace the rejected crawler catalogue. The 43 former published records, 780 candidates, decisions, receipts and publisher scripts are preserved in `docs/history/archive-v4/`. Nothing from that archive is a publication input.

Gate E (`pnpm check:curation`) checks:

- E1: exact seed set, minus explicitly failed `play:` Android resolutions only; no extras or silent omissions.
- E2: university/library hosts and activity/news/PDF paths remain a disqualification tripwire.
- E3: at least one channel; exact seed web URL or known/first-exact-title store resolution; exact-host allowlist and dated opened-page receipt. iTunes is resolution-only.
- E4: 64/128 icon files and credit/source URL metadata exist.
- E5: declared owner and scope enums, exact names/categories/platforms and scope-derived coverage.

All 72 are published, with no app-only failure. Four unresolved non-app-only channels are listed in [BACKLOG.md](BACKLOG.md). A failed endpoint stays unknown; it never demotes an owner-supplied web record. `discover` and `promote` are proposal-only stubs, are not CI steps, and cannot publish.
