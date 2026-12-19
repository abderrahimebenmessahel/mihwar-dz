# Release roadmap — Amendment 8

| Phase | Status | Evidence |
|---|---|---|
| Seed authority | complete | 72 rows in `data/seed-catalogue.json`; exact seed checks pass |
| v4 archive boundary | complete | Rejected crawler records and publisher tooling under `docs/history/archive-v4/` |
| Static catalogue | complete | 72 product records, 69 wilayas, bilingual routes, pagination and search |
| Deterministic channels | complete | Opened receipts, exact title matching and explicit failed attempts |
| Visual and accessibility gates | running | Frozen screenshots, fixture/production contracts, browser budgets and Lighthouse |
| Hosted release gate | running | PR quality and visual jobs must pass on the release commit |
| v5.0.0 merge and tag | blocked until gates pass | No deployment, merge or tag is claimed before fresh evidence |

After release, discovery may produce human review proposals only. It cannot publish or
write to `content/` without a new owner supplied seed row.
