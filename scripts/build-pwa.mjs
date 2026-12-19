import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { files } from './check-allowlist.mjs';
const require=createRequire(import.meta.url);
const {injectManifest}=createRequire(require.resolve('vite-plugin-pwa'))('workbox-build');
const hash=createHash('sha256');
// Cache policy and worker changes must invalidate existing installations too.
hash.update(fs.readFileSync(new URL(import.meta.url)));hash.update(fs.readFileSync('src/sw.js'));
for(const file of files('dist').sort()){hash.update(file.replaceAll(path.sep,'/'));hash.update(fs.readFileSync(file));}
const version=hash.digest('hex').slice(0,16);
fs.mkdirSync('artifacts',{recursive:true});
fs.writeFileSync('artifacts/sw-source.js',fs.readFileSync('src/sw.js','utf8').replace('__VERSION__',version));
const routes=['/','/fr/','/apps/','/fr/apps/','/search/','/fr/search/','/offline/','/fr/offline/'];
// Product WebP icons are cached on demand by src/sw.js, rather than at install.
const result=await injectManifest({swSrc:'artifacts/sw-source.js',swDest:'dist/sw.js',globDirectory:'dist',globPatterns:['_astro/*.{css,js,woff2}','fonts/*.woff2','maps/wilayas-69.svg','icons/*.png','favicon.svg','manifest*.webmanifest','search-index/manifest.json'],globIgnores:['_astro/FixturePage.*'],additionalManifestEntries:routes.map(url=>({url,revision:createHash('sha256').update(fs.readFileSync(`dist${url}index.html`)).digest('hex')}))});
if(result.warnings.length)throw Error(result.warnings.join('\n'));
fs.writeFileSync('artifacts/pwa.json',JSON.stringify({version,precached:result.count,bytes:result.size,routes},null,2));
console.log(`PWA: ${result.count} assets, ${result.size} bytes, version ${version}`);
