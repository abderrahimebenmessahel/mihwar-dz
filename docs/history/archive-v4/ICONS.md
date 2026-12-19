# Product icon retrieval

29 source icons; 14 monograms; 67.44% of 43 published products. The 70% target is not met.

Every entry URL was requested before inspecting icon, apple-touch-icon and OpenGraph links, followed by the three favicon paths. Store listings use OpenGraph first. ICO frames are decoded before Sharp validates dimensions; each accepted image is converted to committed 64/128 WebP files. Images are never fetched from external hosts by visitors.

Sub-32px defaults, non-image responses, images over 2 MB, and monochrome placeholders under 1 KB are rejected. The 16-million-pixel decode limit avoids allocating unbounded image buffers. Status 200 can therefore still mean an unusable icon. A missing HTTP status means no response arrived.

## Hosts with no accepted icon

The first ten rows are the requested top-ten report; the remaining rows explain every other monogram. All failure attempts and HTTP status codes are retained in data/icons.json and data/icon-fetch-report.json.

| Host | Products | Attempt status and cause |
|---|---:|---|
| bib.univ-constantine3.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404 |
| biblio.estin.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404 |
| bibliouniv.cerist.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| documentation.univ-biskra.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404 |
| droit.mjustice.gov.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404 |
| dspace.univ-batna2.dz | 1 | no response: entry-page:The operation was aborted due to timeout |
| dz.cnr.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| e-learning.lagh-univ.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404 |
| e-learning.univ-constantine2.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| e-nyaba.mjustice.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| paiement.algerietelecom.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| safqatic.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| solidarite-nazaha.dz | 1 | 200: Input image exceeds pixel limit; 404: http-404; 404: http-404; 404: http-404 |
| tawdif-solidarite.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |

Entry-page review establishes product identity. It does not establish third-party icon ownership, authenticated features or current service availability. Source image URLs, source entry pages and fetch timestamps are retained in data/icons.json.
