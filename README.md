# مِحور DZ

دليل مستقل وغير حكومي للخدمات العمومية الرقمية الجزائرية، بالعربية والفرنسية.
أُضيفت 10 بطاقات موثقة في التعديل الثالث: المجموع 21 بطاقة منشورة ومسودتان غير موثقتين. الإصدار v0.2.0 محجوب لعدم اجتياز المقارنة البصرية بعد 12 دورة.
راجع المتطلبات لدى المصدر الرسمي؛ فحص الرابط ليس مراجعة بشرية للمحتوى.
البحث والفلاتر وخريطة 69 ولاية وثمانية مسارات تحضير والعمل دون اتصال متاحة في البناء المحلي.
لم يُنشر موقع على Cloudflare؛ الإبلاغ يحتاج إعداد Turnstile وD1. المسارات لا تغطي الملفات الإدارية كاملة.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

افتح `http://127.0.0.1:4321/`. لا حسابات ولا جمع لمعلومات شخصية ولا معاملات.
راجع [حالة التنفيذ](docs/STATUS.md) و[قرارات المشروع](docs/DECISIONS.md).

## Français

Mihwar DZ est un guide indépendant des services publics numériques algériens.
L’amendement 3 ajoute 10 fiches sourcées : 21 sont publiées et 2 restent inédites. La version v0.2.0 est bloquée par les écarts visuels après 12 itérations.
Les preuves sont graduées et les prérequis inconnus sont signalés. Interface française : `/fr/`.
Recherche, carte de 69 wilayas, huit listes de préparation et mode hors connexion sont implémentés. Aucun déploiement Cloudflare n’est configuré ; le signalement nécessite Turnstile et D1. Les procédures administratives restent incomplètes.

## Development

Astro 5, TypeScript, Tailwind 4, local OFL fonts, server-built RTL/LTR routes.
Node 22.12+ and pnpm 12.18.0 are required; CI uses Node 24. Three.js/React loads on map interaction, with a keyboard-accessible SVG poster for the initial render and reduced motion.

```sh
pnpm exec playwright install chromium
pnpm check
pnpm validate:release
pnpm check:licenses
pnpm check:links
pnpm visual:diff
```

`check` runs build, typecheck, unit/browser tests, content, link-tier, licence and Lighthouse gates.
`visual:diff` is a separate acceptance gate and currently exits 1. Its images and 12 measured reports are in `docs/design/diff/`; no v0.2.0 tag was created.
`check:links` performs bounded GET observations; unknown availability never demotes evidence.
See `docs/STATUS.md` for current progress; initial verification reports are historical.

Code: MIT. Original editorial content: CC BY 4.0. OSM-derived data: ODbL 1.0
(see `data/GEODATA-LICENSE.md`). Owner-supplied reference crops are retained as requested visual-test fixtures, outside the deployed app; no ownership or relicensing of that artwork is claimed.
