# Product data model

`content/apps.json` contains the published product records. Each stable ASCII `id` represents one product; Arabic and French text fields belong to that same record. The Amendment 7 candidate snapshot, opened-entry receipts, editorial decisions and complete audit are retained under `data/curation-*.json`.

Required fields:

- `id`, `category`, and `owner` (`government`, `public_enterprise`, or `private`).
- `coverage`: `national` or a list of two-digit wilaya codes supported by a source.
- `platforms`: any confirmed values from `web`, `android`, `ios`, and `ussd`.
- `cost`: `free`, `freemium`, or `paid`, supported by a source; never infer a price from a working link.
- `arabicSupport`: `full`, `partial`, or `none`, based on the product interface or an official source.
- `channels`: verified destinations with a `kind` such as `web`, `android`, or `ios`, and exactly one primary channel; rendered CTA URLs must use the service allowlist tier.
- `sources`: source URLs actually opened; `evidenceUrl` and `evidenceSha256` identify the referring directory page and its retained receipt.
- `lastChecked`: ISO date when the source was fetched.
- `nameAr`/`nameFr`, `taglineAr`/`taglineFr`, `descriptionAr`/`descriptionFr`, `whoAr`/`whoFr`, and `howToStartAr`/`howToStartFr` provide both languages.
- `editorialStatus: reviewed` requires an opened entry URL and a written product confirmation. Gate E reclassifies the published records and rejects any disqualified entry.
- `costVerified`, `arabicSupportVerified` and `coverageVerified` distinguish observed facts from unknown values. A product-identity review does not verify those separate claims.

The build validates IDs, enums, translations, URLs, wilaya references, date shape, and all source/CTA host tiers with Zod and custom checks. Editorial copy stays neutral and concise. There are no fee, delay, legal-validity, evidence-level, provider, prerequisite or journey fields.
