# Product data model

One YAML file under `content/apps/` represents one product. Its stable ASCII `id` is not reused. The same record contains Arabic and French content.

Required fields:

- `id`, `category`, and `owner` (`government`, `public_enterprise`, or `private`).
- `coverage`: `national` or a list of two-digit wilaya codes supported by a source.
- `platforms`: any confirmed values from `web`, `android`, `ios`, and `ussd`.
- `cost`: `free`, `freemium`, or `paid`, supported by a source; never infer a price from a working link.
- `arabicSupport`: `full`, `partial`, or `none`, based on the product interface or an official source.
- `links`: CTA URLs with a `kind` such as `web`, `android`, or `ios`; each must use the service allowlist tier.
- `sources`: URLs actually opened to support factual claims, with a tier and short claim description.
- `lastChecked`: ISO date when the source was fetched.
- `i18n.ar` and `i18n.fr`, each with `name`, `tagline`, `description`, `who`, and `howToStart`.

The build validates IDs, enums, translations, URLs, wilaya references, date shape, and all source/CTA host tiers with Zod and custom checks. Editorial copy stays neutral and concise. There are no fee, delay, legal-validity, evidence-level, provider, prerequisite or journey fields.
