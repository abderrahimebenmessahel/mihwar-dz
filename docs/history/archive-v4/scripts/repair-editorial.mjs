// Rebuild editorial from existing observations; never refetch a platform or its proof.
import fs from 'node:fs';
import {generateEditorial,isBoilerplate} from './lib/platform-editorial.mjs';
import {normalise} from './lib/discovery.mjs';
import {coverage,noteUnverifiedCoverage,entryStatus,readSplits} from './promote.mjs';
const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const before=structuredClone(apps);
const platforms=JSON.parse(fs.readFileSync('data/platforms.json','utf8'));
const receipts=JSON.parse(fs.readFileSync('data/verification.json','utf8'));
const splits=readSplits();let index=0;
await Promise.all(Array.from({length:6},async()=>{
  while(index<apps.length){
    const app=apps[index++],platform=platforms.find(p=>p.key===app.platformKey);
    const receipt=receipts[normalise(app.channels.find(c=>c.primary).url)];
    const editorial=await generateEditorial(platform,receipt.document);
    if(!isBoilerplate(receipt.document)){editorial.nameAr=app.nameAr;editorial.nameFr=app.nameFr;}
    Object.assign(app,editorial,{
      descriptionAr:noteUnverifiedCoverage(editorial.descriptionAr,'ar'),
      descriptionFr:noteUnverifiedCoverage(editorial.descriptionFr,'fr'),
      whoAr:`تخاطب هذه الصفحة من يبحث عن معلومات حول «${editorial.nameAr}».`,
      whoFr:`Cette page s’adresse aux personnes qui recherchent des informations sur « ${editorial.nameFr} ».`,
      linkStatus:entryStatus(receipt,app.platformKey,splits),
    });
    if(index%100===0)console.log(`Editorial ${index}/${apps.length}`);
  }
}));
const invariant=app=>JSON.stringify({id:app.id,platformKey:app.platformKey,channels:app.channels,evidenceUrl:app.evidenceUrl,evidenceSha256:app.evidenceSha256,lastChecked:app.lastChecked,sources:app.sources,coverage:app.coverage});
if(apps.some((app,i)=>invariant(app)!==invariant(before[i])))throw Error('Editorial repair changed evidence, links, coverage or observation dates');
fs.writeFileSync('content/apps.json',JSON.stringify(apps,null,2)+'\n');
coverage(platforms,apps,JSON.parse(fs.readFileSync('data/discovery.json','utf8')));
const changed=apps.filter((app,i)=>JSON.stringify(app)!==JSON.stringify(before[i])).map(app=>app.id);
fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/editorial-repair.json',JSON.stringify({changed,boilerplate:apps.filter(app=>isBoilerplate(receipts[normalise(app.channels[0].url)].document)).map(app=>app.id),invariantsPreserved:true},null,2)+'\n');
console.log(`${changed.length} editorial records repaired; ${apps.length} platforms retained; evidence and observation dates unchanged.`);
