# Data model

Service YAML is validated by strict Zod schemas. Immutable ASCII IDs match filenames; scope, family, wilayas and providers are checked across collections. Arabic is required and French can be pending only with an explicit flag and visible fallback notice.

`evidence_level`: official_page, official_statement, press or unverified. `evidence[]`: URL, publisher, observed publication date (nullable), short quotation, claim and source level. Multiple claim levels render separately, particularly 12S acceptance versus availability. Unknown costs remain null; editorial prerequisites state uncertainty.

`link_checked_at` is the last successful HTTP observation, nullable. `link_status` is live, redirect, unknown or broken. `reviewed_at` is a human editorial review date, null until a human records a review. Status is derived: unverified => draft; evidenced => published; evidenced with broken link => published_with_notice. Neither link failures nor age remove evidence-backed content.

All 23 seed records are retained. The three host tiers govern rendered CTAs, citations and attribution. Data coordinates are boundary bounding-box centres, not office locations. Codes 01–69 are unique and stable.
