# Open-source publication audit

Reviewed 2026-12-21 before the public-source update.

## Environment files

- No `.env` file appears in reachable Git history.
- Historical `.env.example` versions contain `SITE_URL` and an empty `PUBLIC_TURNSTILE_SITE_KEY` example. No populated credential was found in those files.
- `docs/design/reference.png` is ignored by Git and is not tracked at the current revision.

## Credential-shaped data

Two archived v4 crawl receipt files contained the same Google Static Maps URL with a key-shaped query value and a signature. The key and signature query values have been replaced with `REDACTED` in the current tree. The values appear in earlier reachable Git commits, so this commit does not remove them from Git history. The audit could not establish who owns the Google key or whether it has been revoked; treat it as exposed until its owner confirms rotation or revocation.

## Reference artwork

Three reference canvases and five exact-source crops under `docs/history/v1/legacy-design/` reproduced owner-supplied reference artwork and had no licence grant recorded. They were removed from the current tree. Earlier Git commits still contain them, so full removal from public history would require a coordinated history rewrite and force-push.

## Scope

The source scan found no GitHub, AWS, Slack, Google API-key-shaped, private-key or Stripe credential in current tracked files after the redactions. Automated credential scanning with Gitleaks was unavailable in the environment; these results come from targeted pattern scans and manual review of the matches.

The local ignored `artifacts/` directory contains captured third-party pages with additional Google Maps key-shaped query values. `artifacts/` is ignored and none of those captures are tracked or included in this update. Keep these captures out of commits; their values were not independently checked for ownership or revocation.

Follow-up, 2026-12-22: [HISTORY-CLEANUP.md](HISTORY-CLEANUP.md) inventories all 52 reachable commits, including pre-archive paths, and proposes a coordinated cleanup. No rewrite is authorized or executed; credential revocation/rotation comes first if the value is real.
