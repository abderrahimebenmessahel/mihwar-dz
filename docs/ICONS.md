# Product icon retrieval

50 source icons; 22 monograms; 69.44% of 72 published products. The 85% expectation is not met.

Priority: resolved store listing og:image, site apple-touch-icon, site icon, favicon paths, then monogram. Generic store favicons and website social preview banners are not product icons. Opened authoring receipts are reused when their HTML bytes remain available. ICO frames are decoded before Sharp validates dimensions; each accepted image is converted to committed 64/128 WebP files. Visitors never fetch external images.

Sub-32px defaults, non-image responses, images over 2 MB, and monochrome placeholders under 1 KB are rejected. The 16-million-pixel decode limit avoids allocating unbounded image buffers. Status 200 can therefore still mean an unusable icon. A missing HTTP status means no response arrived.

## Hosts with no accepted icon

The first ten rows are the requested top-ten report; the remaining rows explain every other monogram. All failure attempts and HTTP status codes are retained in data/icons.json and data/icon-fetch-report.json.

| Host | Products | Attempt status and cause |
|---|---:|---|
| ade.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| anem.dz | 1 | 200: under-32px; 404: http-404; 404: http-404 |
| batolis.com | 1 | 404: http-404; 404: http-404; 404: http-404 |
| bawabatic.dz | 1 | no response: entry-page:ENOTFOUND |
| circulaire.mesrs.dz | 1 | no response: entry-page:ERR_HTTP2_STREAM_ERROR |
| cpa.dz | 1 | no response: entry-page:ENOTFOUND |
| epayement.elit.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| fnpos.dz | 1 | 200: under-32px; 200: under-32px; 404: http-404; 404: http-404 |
| inscriptic.onefd.edu.dz | 1 | no response: entry-page:ECONNREFUSED |
| jibayatic.mf.gov.dz | 1 | 503: http-503; 503: http-503; 503: http-503 |
| joradp.dz | 1 | 404: http-404; 404: http-404; 404: http-404; 404: http-404 |
| moussahamatic.mfdgi.gov.dz | 1 | no response: entry-page:ECONNREFUSED |
| nifenligne.mf.gov.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| onec.dz | 1 | no response: entry-page:UND_ERR_CONNECT_TIMEOUT |
| onefd.edu.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404 |
| ons.dz | 1 | 404: http-404; 404: http-404; 404: http-404; 404: http-404 |
| paiement.algerietelecom.dz | 1 | 404: http-404; 404: http-404; 404: http-404 |
| plateforme.mhuv.gov.dz | 1 | 200: Invalid DataView length 4; 404: http-404; 404: http-404 |
| poste.dz | 1 | no response: entry-page:UND_ERR_RES_CONTENT_LENGTH_MISMATCH |
| progres.mesrs.dz | 1 | 200: under-32px; 404: http-404; 404: http-404 |
| sntf.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404 |
| zawwali.com | 1 | no response: entry-page:redirect-outside-scope |

Entry-page review establishes product identity. It does not establish third-party icon ownership, authenticated features or current service availability. Source image URLs, source entry pages and fetch timestamps are retained in data/icons.json.
