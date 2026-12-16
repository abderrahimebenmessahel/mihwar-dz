import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { clientProvenance } from './scripts/client-provenance.mjs';

export default defineConfig({
  site: process.env.SITE_URL || 'https://mihwar-dz.pages.dev',
  output: 'static',
  trailingSlash: 'always',
  integrations: [],
  vite: { plugins: [tailwindcss(), clientProvenance()] },
  i18n: {
    locales: ['ar', 'fr'],
    defaultLocale: 'ar',
    routing: { prefixDefaultLocale: false, redirectToDefaultLocale: true },
    fallback: { fr: 'ar' },
  },
});
