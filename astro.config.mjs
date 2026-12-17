import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import clientLicences from './scripts/client-licences.mjs';

export default defineConfig({
  site: process.env.SITE_URL || 'https://mihwar-dz.pages.dev',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  trailingSlash: 'always',
  integrations: [react(), { name:'mihwar-islands', hooks:{'astro:config:setup':({addClientDirective})=>{
    addClientDirective({name:'visible-idle',entrypoint:new URL('./src/lib/visible-idle.js',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')});
    addClientDirective({name:'interaction',entrypoint:new URL('./src/lib/interaction.js',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')});
  }}}],
  vite: { plugins: [tailwindcss(),clientLicences()], build:{assetsInlineLimit:0} },
  i18n: {
    locales: ['ar', 'fr'], defaultLocale: 'ar',
    routing: { prefixDefaultLocale: false, redirectToDefaultLocale: true },
    fallback: { fr: 'ar' },
  },
});
