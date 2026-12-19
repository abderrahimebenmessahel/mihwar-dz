import fs from 'node:fs';
import sharp from 'sharp';
import {request} from './lib/discovery.mjs';
import {prepareIcon} from './lib/icon-image.mjs';
import {extraIconSources,manifestIcons,sameIconHost} from './lib/first-party-icons.mjs';

const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8')),icons=JSON.parse(fs.readFileSync('data/icons.json','utf8'));
const targets=apps.filter(app=>icons[app.id]?.kind==='monogram'),rows=[];
let cursor=0;
await Promise.all(Array.from({length:4},async()=>{
  while(cursor<targets.length){
    const app=targets[cursor++],pageUrl=app.entryUrl,attempts=[],rejected=[];
    const get=async(url,limit)=>{
      const result=await request(url,{accept:value=>sameIconHost(value,pageUrl),limit,timeout:10000});
      attempts.push({url,finalUrl:result.finalUrl,status:result.status??null,fetchedAt:result.fetchedAt,...(result.error?{error:result.error}:{})});
      return result;
    };
    let recovered=null;
    const page=await get(pageUrl,6*1024*1024);
    if(page.status===200&&/html/i.test(page.contentType??'')){
      const sources=extraIconSources(page.bytes.toString('utf8'),page.finalUrl??pageUrl),imageUrls=[];
      rejected.push(...sources.rejected);
      for(const url of sources.manifests){
        const manifest=await get(url,1024*1024);
        if(manifest.status!==200)continue;
        try{imageUrls.push(...manifestIcons(JSON.parse(manifest.bytes.toString('utf8')),manifest.finalUrl??url,pageUrl));}catch{attempts.at(-1).error='invalid-manifest-json';}
      }
      imageUrls.push(...sources.images);
      for(const url of new Set(imageUrls)){
        const image=await get(url,2*1024*1024);if(image.status!==200||!image.bytes)continue;
        try{
          const bytes=await prepareIcon(image.bytes,{status:image.status,contentType:image.contentType});
          for(const size of [64,128])await sharp(bytes,{limitInputPixels:16_000_000}).trim({threshold:10}).resize(size,size,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({quality:82}).toFile(`public/icons/${app.id}-${size}.webp`);
          recovered={sourceUrl:image.finalUrl??url,fetchedAt:image.fetchedAt};break;
        }catch(error){attempts.at(-1).error=error.message;}
      }
      if(!imageUrls.length)attempts.push({url:pageUrl,status:page.status,error:'no-first-party-manifest-icons-or-og-image'});
    }
    const record=icons[app.id];record.attempts.push(...attempts);record.amendment9={checkedAt:new Date().toISOString(),rejectedThirdParty:rejected};
    if(recovered){Object.assign(record,recovered,{sourcePage:pageUrl,kind:'fetched',credit:`${app.nameFr} — titulaire de la marque`});app.icon={src:record.src,credit:record.credit,sourceUrl:record.sourceUrl};}
    rows.push({id:app.id,recovered:!!recovered,attempts,rejectedThirdParty:rejected});
    console.log(`${app.id}: ${recovered?'recovered':'monogram retained'}`);
  }
}));
rows.sort((a,b)=>targets.findIndex(app=>app.id===a.id)-targets.findIndex(app=>app.id===b.id));
fs.writeFileSync('data/icons.json',JSON.stringify(icons,null,2)+'\n');
fs.writeFileSync('content/apps.json',JSON.stringify(apps,null,2)+'\n');
fs.writeFileSync('data/icon-amendment9-report.json',JSON.stringify({attempted:targets.length,recovered:rows.filter(row=>row.recovered).length,rows},null,2)+'\n');
await import('./report-icons.mjs');
