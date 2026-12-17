import fs from 'node:fs';
import path from 'node:path';
export default function clientLicences(){let ssr=false;return {name:'client-licences',configResolved(config){ssr=!!config.build.ssr;},generateBundle(_options,bundle){
  if(ssr)return;const roots=new Set();
  for(const chunk of Object.values(bundle)){if(chunk.type!=='chunk')continue;for(const id of Object.keys(chunk.modules)){
    if(!id.includes('node_modules'))continue;
    let root=path.dirname(id.replace(/^\0/,'').split('?')[0]);
    while(root!==path.dirname(root)&&!fs.existsSync(path.join(root,'package.json')))root=path.dirname(root);
    if(fs.existsSync(path.join(root,'package.json')))roots.add(root);
  }}
  fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/client-modules.json',JSON.stringify([...roots],null,2));
}};}
