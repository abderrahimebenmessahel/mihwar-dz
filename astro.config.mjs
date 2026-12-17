import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import clientLicences from './scripts/client-licences.mjs';
const reactIntegration=react();
const reactSetup=reactIntegration.hooks['astro:config:setup'];
reactIntegration.hooks['astro:config:setup']=context=>reactSetup({...context,addRenderer:renderer=>context.addRenderer({...renderer,clientEntrypoint:new URL('./src/lib/react-idle-client.js',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')})});

export default defineConfig({
  site: process.env.SITE_URL || 'https://mihwar-dz.pages.dev',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  trailingSlash: 'always',
  integrations: [reactIntegration],
  vite: { plugins: [tailwindcss({optimize:false}),clientLicences()], build:{assetsInlineLimit:0,cssMinify:false} },
  i18n: {
    locales: ['ar', 'fr'], defaultLocale: 'ar',
    routing: { prefixDefaultLocale: false, redirectToDefaultLocale: true },
    fallback: { fr: 'ar' },
  },
});
