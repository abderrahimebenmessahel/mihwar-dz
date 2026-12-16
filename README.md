# مِحور DZ

دليل مستقل وغير حكومي للخدمات العمومية الرقمية الجزائرية، بالعربية والفرنسية.
طُبّق التعديل الثاني: 11 بطاقة منشورة بمصادر ومستويات دليل واضحة، و12 مسودة غير موثقة.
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
Le jalon M0 amendé est validé : 11 fiches sourcées sont publiées et 12 restent inédites.
Les preuves sont graduées et les prérequis inconnus sont signalés. Interface française : `/fr/`.
Recherche, carte de 69 wilayas, huit listes de préparation et mode hors connexion sont implémentés. Aucun déploiement Cloudflare n’est configuré ; le signalement nécessite Turnstile et D1. Les procédures administratives restent incomplètes.

## Development

Astro 5, TypeScript, Tailwind 4, local OFL fonts, server-built RTL/LTR routes.
Node 22.12+ and pnpm 12.18.0 are required. No React runtime is shipped without an island.

```sh
pnpm exec playwright install chromium
pnpm check
pnpm validate:release
pnpm check:licenses
pnpm check:links
```

`check` runs build, typecheck, unit/browser tests, content, link-tier, licence and Lighthouse gates.
`check:links` performs bounded GET observations; unknown availability never demotes evidence.
See `docs/STATUS.md` for current progress; initial verification reports are historical.

Code: MIT. Original editorial content: CC BY 4.0. OSM-derived data: ODbL 1.0
(see `data/GEODATA-LICENSE.md`). Owner-supplied reference image is not redistributed.
