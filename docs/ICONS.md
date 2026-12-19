# Product icon retrieval

50 source icons; 22 monograms; 69.44% of 72 published products. Amendment 9 makes coverage opportunistic, with no acceptance threshold.

The original pass used resolved store listing og:image, site apple-touch-icon, site icon and favicon paths. The Amendment 9 retry targets only the 22 original monograms, trying same-host manifest icons and then same-host og:image. Third-party URLs and redirects are rejected before fetching. Existing fetched icons and unsuccessful monogram image bytes stay unchanged. The retry report is data/icon-amendment9-report.json. ICO frames are decoded before Sharp validates dimensions; each accepted image is converted to committed 64/128 WebP files. Visitors never fetch external images.

Sub-32px defaults, non-image responses, images over 2 MB, and monochrome placeholders under 1 KB are rejected. The 16-million-pixel decode limit avoids allocating unbounded image buffers. Status 200 can therefore still mean an unusable icon. A missing HTTP status means no response arrived.

## Hosts with no accepted icon

The first ten rows are the requested top-ten report; the remaining rows explain every other monogram. All failure attempts and HTTP status codes are retained in data/icons.json and data/icon-fetch-report.json.

| Host | Products | Attempt status and cause |
|---|---:|---|
| ade.dz | 1 | 404: http-404; 404: http-404; 404: http-404; 200: response received; 200: no-first-party-manifest-icons-or-og-image |
| anem.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; no response: UNABLE_TO_VERIFY_LEAF_SIGNATURE |
| batolis.com | 1 | 404: http-404; 404: http-404; 404: http-404; 200: response received; 200: no-first-party-manifest-icons-or-og-image |
| bawabatic.dz | 1 | no response: entry-page:ENOTFOUND; no response: ENOTFOUND |
| circulaire.mesrs.dz | 1 | no response: entry-page:ERR_HTTP2_STREAM_ERROR; no response: ERR_HTTP2_STREAM_ERROR |
| cpa.dz | 1 | no response: entry-page:ENOTFOUND; no response: ENOTFOUND |
| epayement.elit.dz | 1 | 404: http-404; 404: http-404; 404: http-404; 200: response received; 200: no-first-party-manifest-icons-or-og-image |
| fnpos.dz | 1 | 200: under-32px; 200: under-32px; 404: http-404; 404: http-404; 200: response received; 200: no-first-party-manifest-icons-or-og-image |
| inscriptic.onefd.edu.dz | 1 | no response: entry-page:ECONNREFUSED; no response: ECONNREFUSED |
| jibayatic.mf.gov.dz | 1 | 503: http-503; 503: http-503; 503: http-503; no response: UNABLE_TO_VERIFY_LEAF_SIGNATURE |
| joradp.dz | 1 | 404: http-404; 404: http-404; 404: http-404; 404: http-404; 200: response received; 200: no-first-party-manifest-icons-or-og-image |
| moussahamatic.mfdgi.gov.dz | 1 | no response: entry-page:ECONNREFUSED; no response: ECONNREFUSED |
| nifenligne.mf.gov.dz | 1 | 404: http-404; 404: http-404; 404: http-404; no response: UNABLE_TO_VERIFY_LEAF_SIGNATURE |
| onec.dz | 1 | no response: entry-page:UND_ERR_CONNECT_TIMEOUT; no response: The operation was aborted due to timeout |
| onefd.edu.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404; no response: UNABLE_TO_VERIFY_LEAF_SIGNATURE |
| ons.dz | 1 | 404: http-404; 404: http-404; 404: http-404; 404: http-404; no response: UNABLE_TO_VERIFY_LEAF_SIGNATURE |
| paiement.algerietelecom.dz | 1 | 404: http-404; 404: http-404; 404: http-404; 200: response received; 200: no-first-party-manifest-icons-or-og-image |
| plateforme.mhuv.gov.dz | 1 | 200: Invalid DataView length 4; 404: http-404; 404: http-404; no response: UNABLE_TO_VERIFY_LEAF_SIGNATURE |
| poste.dz | 1 | no response: entry-page:UND_ERR_RES_CONTENT_LENGTH_MISMATCH; no response: UND_ERR_RES_CONTENT_LENGTH_MISMATCH |
| progres.mesrs.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 200: response received; 200: no-first-party-manifest-icons-or-og-image |
| sntf.dz | 1 | 200: under-32px; 404: http-404; 404: http-404; 404: http-404; 200: response received; 200: no-first-party-manifest-icons-or-og-image |
| zawwali.com | 1 | no response: entry-page:redirect-outside-scope; no response: redirect-outside-scope |

Entry-page review establishes product identity. It does not establish third-party icon ownership, authenticated features or current service availability. Source image URLs, source entry pages and fetch timestamps are retained in data/icons.json.
