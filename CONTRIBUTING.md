# Contributing

Read AGENTS.md and docs/STATUS.md before changing publication policy.

1. Create `content/services/<immutable-id>.yaml`, initially `status: draft` and
   `verified_at: null`. Follow an existing bilingual record.
2. Supply two distinct, accessible sources that actually substantiate the claims.
   A home page and a duplicate URL are not two independent confirmations. At least
   one source must be the responsible official body. Keep dates, short quotations
   and a claim-to-source mapping in internal notes. Never copy personal information.
3. Use only exact hosts in `data/urls.allowlist.txt`. Unknown hosts go to BACKLOG;
   neither `www` nor arbitrary subdomains receive implicit permission.
4. Verify identity activation, eligibility, documents, fees, delay, channels,
   and legal validity individually. Use explicit unknowns, never invented zero fees.
   A successful HEAD request is a link-health signal, not editorial verification.
5. Use the official French institution name, not an improvised translation. Supply
   both languages, or set `translation_status: pending` with no French content.
6. Only after review, change status and record the actual ISO verification date.
   Keep each field to two sentences. Do not put contributor or citizen PII in YAML.
7. Run `pnpm check`, `pnpm validate:release` and `pnpm check:licenses`.

Submitting a contribution grants the relevant code/content/data licence only for
material you have the right to contribute. Do not redistribute the design image.

The repository currently contains no write endpoint. M1 must use Turnstile with
server-side token verification and D1. Free-form report notes are incompatible with
an unconditional no-PII guarantee; this unresolved detail is recorded in DECISIONS.
