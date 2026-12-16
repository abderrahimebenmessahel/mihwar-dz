# Data model

`src/lib/schema.mjs` contains executable Zod schemas. `loadContent()` validates
unique immutable IDs, filename/ID consistency, cross-references, twelve families,
69 ordered wilaya codes, exact URL hosts, bilingual content and alternative channels.

Each service is one YAML file containing `i18n.ar` and `i18n.fr`. JSON-shaped YAML
is not required. Markdown/MDX has no editorial need yet; the brief's explicit YAML
entity layout takes priority at M0. Internal notes are never passed to the HTML.

`verified_at` is null **only for unpublished drafts**. This is a deliberate deviation
from the brief's unconditional ISO requirement: inventing a verification date would
misrepresent an editorial review. Published records require a real ISO date and
two distinct source URLs; review still needs human/editorial evidence beyond schema.
`cost_dzd: null` means unknown, never free. Verified records age to a visible stale
notice after 90 days without rewriting the historical verification date.

`data/wilayas.yaml` contains OSM-derived labels and geographic bounding-box centres,
not government-office addresses or official capital coordinates. Original boundary
features remain intact in `data/wilayas-69.geojson`; checksums, pinned source revision
and upstream metadata are in `data/provenance.json`. Both datasets remain ODbL.

The provider IDs currently identify candidate portal hosts. They do not claim an
official institutional name; those names must be sourced before publication.
