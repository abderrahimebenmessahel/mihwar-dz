import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: process.env.SITE_URL || 'https://mihwar-dz.pages.dev',
  output: 'static',
  trailingSlash: 'always',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  i18n: {
    locales: ['ar', 'fr'],
    defaultLocale: 'ar',
    routing: { prefixDefaultLocale: false, redirectToDefaultLocale: true },
    fallback: { fr: 'ar' },
  },
});
