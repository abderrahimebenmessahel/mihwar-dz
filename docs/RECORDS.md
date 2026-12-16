# Report records

The application stores only id, service_id, path, reason, field and created_at. The request body has exactly service_id, path, reason and field; the Turnstile token travels in the X-Turnstile-Token header and is never stored. Unknown fields and enum values are rejected with 400. There is no free text, account, email, user agent or IP field. Application code never logs request bodies or identifiers.

Cloudflare's own edge logs are outside application control and are not queried by this project. Turnstile performs its own browser verification; submitting a report contacts Cloudflare. The application does not forward an IP to Siteverify. Reports describe fixed service problems, not individual administrative cases. Retention: delete records older than 90 days during scheduled maintenance.
