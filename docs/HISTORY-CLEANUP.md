# Git history exposure and cleanup plan

Reviewed 2026-12-22: 52 commits reachable from local branches, remote-tracking branches and tags. **No history rewrite or force-push was performed.** If the key-shaped value is a real credential, its owner must revoke/rotate it first; ownership and validity are unverified. Never paste the value into an issue or this document. Current-file redaction is not revocation.

## Masked credential inventory

Each row contains one Google Static Maps URL, masked as `https://maps.google.com/maps/api/staticmap?...&key=[REDACTED]&signature=[REDACTED]`. The scan found 23 exposed commit/path occurrences across 14 commits (including pre-archive paths). These are occurrences of captured third-party credential-shaped data, not evidence that the credential belongs to this project or is usable.

| Commit | Path | Masked match |
|---|---|---|
| `7f52412aa269ee1fb4d048013e86ca859b50ad7c` | `docs/history/archive-v4/data/curation-entry-receipts.json` | `key=[REDACTED]&signature=[REDACTED]` |
| `7f52412aa269ee1fb4d048013e86ca859b50ad7c` | `docs/history/archive-v4/data/verification.json` | same |
| `dde6552ca8c5d06c2cdac948b47a32f98af6b99f` | `docs/history/archive-v4/data/curation-entry-receipts.json` | same |
| `dde6552ca8c5d06c2cdac948b47a32f98af6b99f` | `docs/history/archive-v4/data/verification.json` | same |
| `12ddec32258dcb5dfda51612f19083ea44214392` | `docs/history/archive-v4/data/curation-entry-receipts.json` | same |
| `12ddec32258dcb5dfda51612f19083ea44214392` | `docs/history/archive-v4/data/verification.json` | same |
| `68247f878310db242acb33d0f280913bfbf9bd7a` | `data/curation-entry-receipts.json` | same |
| `68247f878310db242acb33d0f280913bfbf9bd7a` | `data/verification.json` | same |
| `d0afb374705d81f099ae4242b208ff5942de211a` | `data/curation-entry-receipts.json` | same |
| `d0afb374705d81f099ae4242b208ff5942de211a` | `data/verification.json` | same |
| `72e8ea9268795a434190550aa90658a6e9c148ec` | `data/curation-entry-receipts.json` | same |
| `72e8ea9268795a434190550aa90658a6e9c148ec` | `data/verification.json` | same |
| `6e4ccb05e63e98dadc92c581dd46d1613192a8bb` | `data/curation-entry-receipts.json` | same |
| `6e4ccb05e63e98dadc92c581dd46d1613192a8bb` | `data/verification.json` | same |
| `5609f673e2120f51da6c88ecba08927ffcc9bc6e` | `data/curation-entry-receipts.json` | same |
| `5609f673e2120f51da6c88ecba08927ffcc9bc6e` | `data/verification.json` | same |
| `3adb409488fa33cdae36771a816b837b55fadd76` | `data/curation-entry-receipts.json` | same |
| `3adb409488fa33cdae36771a816b837b55fadd76` | `data/verification.json` | same |
| `fbc3409065fc4ff36bbc249b8208708034ece588` | `data/verification.json` | same |
| `e3bafba051d33f4c21cacf8173de215733eb562c` | `data/verification.json` | same |
| `cbcadce8c060541d1b7b4eddd86393d1da0c7fc3` | `data/verification.json` | same |
| `365510f0da6784b42298e87a9b594fa4d4ee6c68` | `data/verification.json` | same |
| `ae1b55913b6dcf5c1814258ed35960e8e0d17d9c` | `data/verification.json` | same |

`560d585c8d51801e3c0f2602e8d11dda6861ce56` redacted both archived files; `df62d0973fb225c2822c7e49d28a014a31075779` retains those redactions. These four redacted commit/path occurrences are not exposed-value matches. The 32 other query-pattern matches were `&&key===...` JavaScript comparisons in `scripts/promote.mjs` and its archived copy, not URL credentials. Targeted scanning also covered Google API-key-shaped strings, AWS access-key IDs and private-key PEM headers. This is not a comprehensive secret-scanner assurance; Gitleaks was unavailable. Ignored third-party captures under `artifacts/` remain untracked and must stay so.

## Reference artwork: all historical path aliases

Eight unlicensed reference images existed under both original and archived paths. Original references were added at `c4846afef4f437e6566802b827b9c685e664562d`; original crops at `9d4a7ad3ec3008eb734dc92d1a4e29df1c04755a`. They were renamed into the archive by both `e13011c3c8f1fb650d59bd12dbc3754d6b3feb9a` and `0a75c37a9eb5cbe8c3a232a52e4b602242464cfa` on different histories. Removal from the current tree was `560d585c8d51801e3c0f2602e8d11dda6861ce56`.

| Original path | Archived path |
|---|---|
| `docs/design/diff/desktop-reference.png` | `docs/history/v1/legacy-design/diff/desktop-reference.png` |
| `docs/design/diff/mobile-reference.png` | `docs/history/v1/legacy-design/diff/mobile-reference.png` |
| `docs/design/diff/tablet-reference.png` | `docs/history/v1/legacy-design/diff/tablet-reference.png` |
| `docs/design/regions/00-header.png` | `docs/history/v1/legacy-design/regions/00-header.png` |
| `docs/design/regions/01-hero.png` | `docs/history/v1/legacy-design/regions/01-hero.png` |
| `docs/design/regions/02-categories.png` | `docs/history/v1/legacy-design/regions/02-categories.png` |
| `docs/design/regions/03-panels.png` | `docs/history/v1/legacy-design/regions/03-panels.png` |
| `docs/design/regions/04-footer.png` | `docs/history/v1/legacy-design/regions/04-footer.png` |

## Rewrite procedure — not executed; explicit owner approval required

First confirm revocation/rotation with the credential owner if it was real, arrange a maintenance window, and stop collaborator pushes. Copy [`history-cleanup/replacements.txt`](history-cleanup/replacements.txt) outside the new clone. It uses patterns rather than recording exposed values and does not match the `&&key===` comparisons. This is an exact **proposed** command sequence for a new mirror clone, never this checkout; install `git-filter-repo` separately before use:

```sh
cp docs/history-cleanup/replacements.txt ../mihwar-history-replacements.txt
git clone --mirror https://github.com/abderrahimebenmessahel/mihwar-dz.git ../mihwar-dz-history-clean.git
cd ../mihwar-dz-history-clean.git
git show-ref > ../mihwar-history-old-refs.txt
git filter-repo --replace-text ../mihwar-history-replacements.txt --invert-paths --path docs/design/diff/desktop-reference.png --path docs/design/diff/mobile-reference.png --path docs/design/diff/tablet-reference.png --path docs/design/regions/00-header.png --path docs/design/regions/01-hero.png --path docs/design/regions/02-categories.png --path docs/design/regions/03-panels.png --path docs/design/regions/04-footer.png --path docs/history/v1/legacy-design/diff/desktop-reference.png --path docs/history/v1/legacy-design/diff/mobile-reference.png --path docs/history/v1/legacy-design/diff/tablet-reference.png --path docs/history/v1/legacy-design/regions/00-header.png --path docs/history/v1/legacy-design/regions/01-hero.png --path docs/history/v1/legacy-design/regions/02-categories.png --path docs/history/v1/legacy-design/regions/03-panels.png --path docs/history/v1/legacy-design/regions/04-footer.png
git remote add origin https://github.com/abderrahimebenmessahel/mihwar-dz.git
git ls-remote --refs origin > ../mihwar-history-current-refs.txt
```

`git-filter-repo` normally removes `origin`; use `git remote set-url origin ...` instead of `add` only if the remote still exists. Do not fetch old refs/tags back into the rewritten clone. Compare the saved old heads/tags with current remote heads/tags; **stop if they moved**. Review the filter-repo commit map and every branch/tag, scan the rewritten history, and test a separate working clone before pushing. No wildcard `--mirror` push is authorized by this plan.

Only after explicit approval and all those checks, substitute the verified old SHAs into individual leased pushes (examples, not executable until placeholders are replaced):

```sh
git push --force-with-lease=refs/heads/main:<OLD_MAIN_SHA> origin refs/heads/main:refs/heads/main
git push --force-with-lease=refs/tags/v5.2.0:<OLD_TAG_OBJECT_SHA> origin refs/tags/v5.2.0:refs/tags/v5.2.0
```

Repeat consistently for every affected published branch and tag using its saved expectation; never use unleased `--force`. In a mirror clone, unset `remote.origin.mirror` if present before any individual-ref push. Expect new commit and tag SHAs, invalidated commit/tag signatures, broken old links and PR bases, release/tag updates and mandatory collaborator re-clones. GitHub PR refs, forks, caches and existing clones may retain old objects; coordinate sensitive-data removal with GitHub Support after revocation and the approved rewrite. A rewrite cannot erase other people's copies. Keep the saved audit/ref files private; do not commit an unredacted backup.

Until approved and completed, public history retains the listed data/artwork. See [OPEN-SOURCE-AUDIT.md](OPEN-SOURCE-AUDIT.md).
