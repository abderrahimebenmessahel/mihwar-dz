import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
// One-time preservation of existing fixture assets; never changes a baseline image.
const ids=[...fs.readFileSync('design/fixtures/apps.fixture.ts','utf8').matchAll(/\bid:\s*['"]([^'"]+)['"]/g)].map(match=>match[1]);
const icons=JSON.parse(execFileSync('git',['show','v4.0.0:data/icons.json'],{encoding:'utf8'}));
const target='design/fixtures/icons.fixture.json';
if(fs.existsSync(target))throw Error('Fixture icon metadata already frozen');
fs.writeFileSync(target,JSON.stringify(Object.fromEntries(ids.filter(id=>icons[id]).map(id=>[id,icons[id]])),null,2)+'\n',{flag:'wx'});
for(const id of ids)for(const size of [64,128]){
  const file=`public/icons/${id}-${size}.webp`;
  if(!fs.existsSync(file))fs.writeFileSync(file,execFileSync('git',['show',`v4.0.0:${file}`]));
}
console.log(`Preserved ${ids.length} fixture products' existing icon assets.`);
