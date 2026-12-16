# Security and privacy

Mihwar has no accounts, identity forms or transactions. The only application write route is `/api/report`, protected by server-verified Turnstile. Its exact four-key body contains a known service ID, built path and two fixed enums; D1 adds an ID and timestamp. No free text, IP, user agent, token, email or name is stored or logged by application code. See docs/RECORDS.md.

Cloudflare/Turnstile and network providers may process connection metadata outside application control. This project never queries their edge logs or forwards an IP to Siteverify. Offline caches are local to the device, bounded and versioned; report requests and official transactions are never cached. Analytics is unconfigured.

Never send identity documents, credentials or card details in issues. For a vulnerability use GitHub private vulnerability reporting if enabled; do not publish sensitive data. Rendered external links pass the three-tier host audit; redirects are observed separately and availability is not editorial verification.
