# Seed catalogue — Amendment 8

`data/seed-catalogue.json` is the only publication authority for v5.0.0. It contains
exactly 72 owner supplied rows with immutable IDs, names, URLs, owners, scopes,
platforms and one of the ten declared categories. `content/apps.json` is generated
from that file and the committed channel and receipt data.

The current catalogue has 26 Android, 17 iOS, 65 web and one USSD channel. Store
resolution uses known identifiers or the first exact normalized title in an opened
Play or Apple result. Four non app only store attempts remain unresolved and are
listed in [BACKLOG.md](BACKLOG.md); their seed products remain published. No app only
row failed resolution.

The old v4 crawler catalogue is historical material under
`docs/history/archive-v4/`. It cannot add records to the current build.
