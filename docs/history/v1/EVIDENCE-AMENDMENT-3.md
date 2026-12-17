# Amendment 3 source observations — 2026-12-16

The table contains 12 services. Ten now have publishable evidence; two remain excluded. The evidence schema, derived publication rules, allowlist tiers and null human review dates are unchanged. Quotes are stored alongside claims in each bilingual YAML record. Successful GET observations establish page access, not completion of a government transaction.

| Record | Evidence retained | Limit |
| --- | --- | --- |
| ade-water-bill | ADE payment page: both 25-character and 7-digit keys, fields, payment and receipt | No fee or duration inferred |
| algie-telecom-payment | Payment navigation and official MY IDOOM page | No universal account prerequisite inferred |
| arkami-sim-check | ARPCE communiqué dated 2025-12-01 | Count at current operator only; 5 DA per successful request; USSD, no transaction URL |
| housing-e-portals | Ministry portal | e-Housing is “Bientôt disponible”; professional approvals are listed separately |
| progres-orientation | Ministry Progres directory | No current application window inferred |
| interieur-etat-civil | Ministry portal, including French page | Portal links to extraction tools; the supplied host is retained; no extraction tested |
| aadl-plateforme | Radio Algérienne, 2025-03-11 | Press label and historical context; no claim of current enrollment |
| bac-registration | Fibladi guide, 2025-11-17 | Press label; describes session 2026, no current dates or fees inferred |
| sakani | Official login page, French version also fetched | Existence and login only; FNPOS guide concerns a different host |
| edahabia-adhesion | Poste FAQ retrieved in browser | Card ordering only; supplied BaridiMob path redirects to /404; current FAQ gives 350 DA for card creation |
| bawabatic-catalogue | No usable retrieval | DNS failure with and without www; remains unverified |
| casnos-eservices | No usable retrieval | TLS hostname mismatch; remains unverified |

Unknown fields use the exact amendment wording in both languages. No source was upgraded from press to official. The required `official_url` field remains source metadata on Arkami, while its web transaction button is omitted; this avoids changing the evidence model to represent a USSD service.
