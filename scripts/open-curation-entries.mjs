import fs from 'node:fs';
import {platformRequest} from './lib/platform-fetch.mjs';
import {normalise,hostOf} from './lib/discovery.mjs';
// Immutable input to the Amendment 7 audit. Never derive the denominator from survivors.
const path='data/curation-candidates.json';
if(!fs.existsSync(path))fs.copyFileSync('content/apps.json',path);
const apps=JSON.parse(fs.readFileSync(path,'utf8'));
const output='data/curation-entry-receipts.json';
const receipts=fs.existsSync(output)?JSON.parse(fs.readFileSync(output,'utf8')):{};
fs.mkdirSync('artifacts/curation-html',{recursive:true});
let position=0,completed=0;
const save=()=>fs.writeFileSync(output,JSON.stringify(receipts,null,2)+'\n');
await Promise.all(Array.from({length:12},async()=>{
  while(position<apps.length){
    const app=apps[position++],url=app.channels.find(c=>c.primary).url,key=normalise(url);
    if(receipts[key])continue;
    const {bytes,...receipt}=await platformRequest(url,{timeout:8000,limit:3*1024*1024});
    receipts[key]=receipt;
    if(bytes&&receipt.status===200&&/html|xhtml/i.test(receipt.contentType))fs.writeFileSync(`artifacts/curation-html/${app.id}.html`,bytes);
    completed++;if(completed%25===0){save();console.log(`Opened ${completed}/${apps.length}: ${hostOf(url)} ${receipt.status??receipt.error}`);}
  }
}));
save();
console.log(`Opened ${Object.keys(receipts).length} entry URLs; ${Object.values(receipts).filter(r=>r.status===200&&r.document?.title&&!r.error).length} titled HTML responses. No catalogue edits.`);
