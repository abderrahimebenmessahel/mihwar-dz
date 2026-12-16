# Append-only decisions

## 2026-12-16 — ADR 001: retain all 23 seeds

Decision: the table, not the mistaken total of 22, determines the candidate count.
Reason: Arkami is an explicit twenty-third row and must not disappear silently.
Alternative: discard the last row; rejected.

## 2026-12-16 — ADR 002: do not manufacture verification

Decision: retain all seed candidates as bilingual drafts with null verification dates.
Reason: the brief supplies claims, not evidence for prerequisites, cost, delay or legal
validity. A successful HEAD cannot establish acceptance of a digital 12S certificate.
Alternative: label every seed verified with today's date; rejected as misleading.
This prevents M0 acceptance and consequently M1–M6 under the ordered milestone rule.

## 2026-12-16 — ADR 003: exact-host matching

Decision: preserve the allowlist verbatim and reject wildcard/implicit www matching.
Normalize the two supplied draft entry URLs to the already-listed apex hosts
`poste.dz` and `ade.dz`; preserve the original URLs in SEED-SERVICES.md.
Reason: www.poste.dz and www.ade.dz are not actually in the allowlist. Check resulting
redirects independently before publication. Alternative: silently extend trust; rejected.

## 2026-12-16 — ADR 004: geodata provenance and attribution hold

Decision: import ODbL data at a pinned upstream revision, keep its licence, calculate
label centres explicitly and withhold the map until attribution and boundary review.
Reason: the footer requirement asks for an OSM attribution link, but the only permitted
hosts exclude openstreetmap.org and opendatacommons.org. A local credits page and
printed attribution references are prepared, but not claimed to satisfy that exact
external-link requirement. No exception is silently added to the allowlist.
Alternative: fake geometries or suppress required attribution; rejected.

## 2026-12-16 — ADR 005: reference retained, M0 neutral

Decision: keep the owner's image unchanged and out of public Git; extract its tokens
in DESIGN.md. Apply only a neutral accessible theme while M0 is blocked.
Reason: visual identity belongs to M2 and image redistribution rights are unknown.
Alternative: publish the image as a background or claim a finished M2; rejected.

## 2026-12-16 — ADR 006: no free-form personal-data sink

Decision: no report endpoint before M1 acceptance. Recommend a fixed localized reason
selector serialized into the optional note field, with strict server-side enumeration.
Reason: arbitrary text can contain personal data even when the form asks users not to
provide it. No logging of IPs or bodies should be introduced by application code.
Alternative: accept unrestricted notes and promise no PII; rejected.

## 2026-12-16 — ADR 007: licence and release gates are explicit

Decision: audit all transitive packages against the exact licence set and leave
publication blocked if the mandatory stack pulls additional licences. Do not quietly
reinterpret "dependencies" as direct dependencies or treat BSD as MIT.
Reason: this is a hard constraint; a licence may be permissive yet excluded by the brief.
Alternative: report compliance from only the root package manifests; rejected.

## 2026-12-16 — ADR 008: previews never imply deployment

Decision: use mihwar-dz.pages.dev only as a configurable, proposed canonical origin;
disable indexing, make no Pages API call, and do not claim the subdomain is allocated.
Reason: no government-facing release passes the editorial gates. Local development
remains usable and independently testable. No paid or trial service is introduced.

## 2026-12-16 — ADR 009: record measured compatibility failures

Decision: preserve the exact requested stack as an unpublished foundation and report
the failed licence gate. axe-core/its Playwright adapter and lightningcss are MPL-2.0;
the Windows sharp binary includes LGPL-3.0-or-later. These are concrete installed
manifest facts, not hypothetical concerns. No assertion of full compliance is made.
Alternative: remove mandated tests, relabel packages or silently broaden licences;
rejected. Government-facing publication remains held under ADR 002.

## 2026-12-16 — ADR 010: save a checkpoint, not an accepted milestone

Decision: commit the technically tested foundation with a `chore` checkpoint message,
not `feat(M0)` or a release tag. Publish source with the blocked status prominently
documented if authenticated GitHub creation succeeds, as the owner explicitly requested.
Reason: preserving reviewed work is distinct from claiming all acceptance gates passed.
Alternative: discard the foundation or tag v0.1.0 despite missing gates; rejected.
