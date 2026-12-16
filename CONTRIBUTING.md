# Contributing

Read AGENTS.md, the superseding ADRs 011–018 and docs/STATUS.md.

1. Create `content/services/<immutable-id>.yaml` with `evidence_level: unverified`, empty evidence, null observed/review dates and both languages. Follow the current YAML schema; status is derived.
2. Supply two distinct claim-relevant sources when adding coverage, preferably the responsible official body. Existing press-only coverage is explicitly graded under Amendment 2. Record each URL, publisher, observed publication date, short exact quotation, level and claim. An inaccessible source keeps its citation with an empty quote; do not invent text or dates.
3. Use the service/evidence/attribution host tiers exactly. Lowercase and leading `www.` are canonicalized; arbitrary subdomains are not allowed. Unknown candidates go to BACKLOG before an explicit allowlist review.
4. Check requirements, fees, timing and legal claims separately. Unknown means unknown, never free or immediate. GET success is link availability only. Keep `reviewed_at: null` until an actual human review; do not fabricate a date during automated builds.
5. Supply official French institution names and both translations, or explicitly mark French pending. Limit each editorial field to two sentences. Do not include personal data.
6. Run `pnpm check`. The build excludes unverified records from pages, search, journeys and sitemap. Preserve licence notices and the local-asset policy.

Reports accept only predefined problem categories, not text or personal case files. Never attach identity documents or credentials to issues. Contributions carry the relevant MIT/CC BY 4.0/ODbL terms only for material you have the right to contribute. Owner-supplied reference crops are retained as Amendment 3 test fixtures and excluded from the deployed app; their inclusion does not relicense the artwork.
