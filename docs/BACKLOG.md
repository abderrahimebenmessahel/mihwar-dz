# Platform backlog

No platform found through the 2,000-page directory crawl is held from publication. The
780 discovered platform identities are represented in `content/apps.json`, each with the
directory page URL and SHA-256 receipt recorded in the catalogue and crawl data.

These store-only candidates remain out of the v4 catalogue because the crawl did not
record a qualifying directory referral to their exact store listing:

| Candidate | Evidence currently available | Missing publication evidence |
|---|---|---|
| BaridiMob | Google Play and Apple App Store receipts from earlier work | A qualifying directory page linking to either exact listing |
| Yassir | Known store listing candidate | A qualifying directory referral and exact listing confirmation |
| temtem | Known store listing candidate | A qualifying directory referral and exact listing confirmation |

Do not promote a candidate based on a store receipt alone. Add its exact listing route to
`data/platform-splits.yaml` only when the crawl records that listing from a qualifying
directory page; then retain the referring page URL, SHA-256 and an observed fetch receipt.

Coverage gaps by sector are recorded in [COVERAGE.md](COVERAGE.md). In this crawl, no
platform links were captured in housing, transport or money. This reports crawl evidence,
not a claim that those sectors have no digital products.
