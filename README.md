# مِحور DZ

دليل مستقل وغير حكومي للخدمات العمومية الرقمية الجزائرية، بالعربية والفرنسية.
المشروع في مرحلة **M0 غير المكتملة**. التطبيق المحلي يعمل، لكن بطاقات الخدمات الـ23
مسودات غير منشورة؛ لا تعتمد عليه حاليًا لتحضير ملف إداري.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

افتح `http://127.0.0.1:4321/`. لا حسابات ولا جمع لمعلومات شخصية ولا معاملات.
راجع [حالة التنفيذ](docs/STATUS.md) و[قرارات المشروع](docs/DECISIONS.md).

## Français

Mihwar DZ est un guide indépendant des services publics numériques algériens.
Le jalon **M0 reste incomplet** : 23 fiches bilingues sont conservées comme brouillons,
sans publication de conditions administratives non vérifiées. Ne préparez pas un
dossier administratif à partir de cette version. Interface française : `/fr/`.

## Development

Astro 5, TypeScript, Tailwind 4, local OFL fonts, server-built RTL/LTR routes.
Node 22.12+ and pnpm 12.18.0 are required. React integration is configured; M0 needs no islands.

```sh
pnpm exec playwright install chromium
pnpm check
pnpm validate:release
pnpm check:licenses
pnpm check:links
```

`check` verifies the technical foundation. `validate:release` deliberately fails until
the documented publication blockers are resolved; a passing static build is not a
release approval. `check:links` performs bounded public HEAD requests and can fail on
unavailable hosts or out-of-allowlist redirects. See `docs/VERIFICATION.md` for actual results.

Code: MIT. Original editorial content: CC BY 4.0. OSM-derived data: ODbL 1.0
(see `data/GEODATA-LICENSE.md`). Owner-supplied reference image is not redistributed.
