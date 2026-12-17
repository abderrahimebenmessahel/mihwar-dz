import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
// Run once. Never reads production data and never overwrites a frozen fixture.
fs.mkdirSync('design/fixtures',{recursive:true});
for(const name of ['apps','i18n','categories']){
  const target=`design/fixtures/${name}.fixture.ts`;
  if(fs.existsSync(target))continue;
  const source=execFileSync('git',['show',`b6080b9:design/ai-studio/src/data/${name}.ts`],{encoding:'utf8'});
  fs.writeFileSync(target,source.replaceAll("'../types/mihwar'","'../ai-studio/src/types/mihwar'"));
}
