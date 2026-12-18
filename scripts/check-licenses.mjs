import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const packages=JSON.parse(fs.readFileSync('artifacts/client-modules.json','utf8'));
for(const name of ['@fontsource/ibm-plex-sans-arabic','@fontsource-variable/plus-jakarta-sans','@fontsource/jetbrains-mono']) packages.push(path.dirname(require.resolve(`${name}/package.json`)));
packages.push(fs.realpathSync('node_modules/pagefind'));
fs.mkdirSync('dist/licences',{recursive:true});const rows=[];
for(const root of [...new Set(packages)]){
  const p=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  if(!/^(MIT|Apache-2\.0|ISC|OFL-1\.1|BSD-2-Clause|BSD-3-Clause|0BSD)$/.test(p.license))throw Error(`Non-permissive shipped dependency: ${p.name} ${p.license}`);
  const licence=fs.readdirSync(root).find(name=>/^LICEN[CS]E/i.test(name));if(!licence)throw Error(`Missing notice ${p.name}`);
  const source=path.join(root,licence),directory=fs.statSync(source).isDirectory();
  fs.cpSync(source,`dist/licences/${p.name.replaceAll('/','-')}${directory?'':'.txt'}`,{recursive:directory});
  rows.push(`| ${p.name} | ${p.version} | ${p.license} |`);
}
fs.copyFileSync('LICENSE','dist/licences/MIT.txt');fs.copyFileSync('CONTENT-LICENSE','dist/licences/CC-BY-4.0.txt');
fs.copyFileSync('NOTICE','dist/licences/PRODUCT-ICONS.txt');
fs.writeFileSync('docs/LICENCES.md','# Shipped dependency licences\n\nScope: browser modules captured from the Vite client bundle and the three self-hosted font packages. Build/test tools are exempt; none of their executables ship. Code is MIT; original editorial text CC-BY-4.0; OSM-derived geometry ODbL with visible footer attribution. The service worker is project code; Workbox injects a static manifest but no Workbox runtime is shipped. Notices are served under /licences/.\n\n| Package | Version | Licence |\n|---|---|---|\n'+rows.sort().join('\n')+'\n');
console.log(`Licence audit: ${rows.length} browser/font packages.`);
