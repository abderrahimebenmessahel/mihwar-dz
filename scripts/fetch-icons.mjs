import fs from 'node:fs';
import sharp from 'sharp';
import ts from 'typescript';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {request,documentInfo,normalise} from './lib/discovery.mjs';
const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const fixtureSource=ts.transpileModule(fs.readFileSync('design/fixtures/apps.fixture.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const fixtures=(await import('data:text/javascript;base64,'+Buffer.from(fixtureSource).toString('base64'))).APPS.filter(a=>!apps.some(p=>p.id===a.id)).map(a=>({...a,channels:[]}));
const require=createRequire(import.meta.url);
fs.mkdirSync('artifacts/fonts',{recursive:true});
const fontfile='artifacts/fonts/jakarta-icons.ttf';
if(!fs.existsSync(fontfile))execFileSync('python',['-c','from fontTools.ttLib import TTFont; import sys; f=TTFont(sys.argv[1]); f.flavor=None; f.save(sys.argv[2])',require.resolve('@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'),fontfile]);
const receipts=fs.existsSync('data/verification.json')?JSON.parse(fs.readFileSync('data/verification.json','utf8')):{};
const icons=fs.existsSync('data/icons.json')?JSON.parse(fs.readFileSync('data/icons.json','utf8')):{};
const palette=['#C4B5FD','#E9D5FF','#A78BFA','#F3E8FF'];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
fs.mkdirSync('public/icons',{recursive:true});
async function monogram(app){
  const hash=[...app.id].reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,0);
  const initials=app.nameFr.split(/\s+/).filter(s=>/\p{L}/u.test(s)).slice(0,2).map(s=>[...s][0]).join('').toUpperCase();
  const text=await sharp({text:{text:`<span foreground="${palette[hash%palette.length]}">${esc(initials)}</span>`,font:'Plus Jakarta Sans 48',fontfile,width:104,height:76,align:'centre',rgba:true}}).png().toBuffer();
  return sharp({create:{width:128,height:128,channels:4,background:'#140A32'}}).composite([{input:text,gravity:'centre'}]).png().toBuffer();
}
for(const app of [...apps,...fixtures]){
  if(icons[app.id]&&['fetched','monogram'].includes(icons[app.id].kind)&&fs.existsSync('public'+icons[app.id].src)&&fs.existsSync(`public/icons/${app.id}-128.webp`)&&!process.argv.includes('--refresh')){app.icon={src:icons[app.id].src,credit:icons[app.id].credit,sourceUrl:icons[app.id].sourceUrl};continue;}
  let image,sourceUrl=null,sourcePage=null;const attempts=[];
  const channels=[...app.channels].sort((a,b)=>(a.kind==='web'?0:1)-(b.kind==='web'?0:1));
  if(!process.argv.includes('--monograms-only'))for(const ch of channels){
    let doc=receipts[normalise(ch.url)]?.document;
    if(!doc){const page=await request(ch.url);if(page.status===200&&page.bytes)doc=documentInfo(page.bytes.toString('utf8'),page.finalUrl);}
    for(const url of doc?.icons??[]){
      const r=await request(url,{accept:u=>{try{const x=new URL(u);return ['http:','https:'].includes(x.protocol)&&!x.username&&!x.password&&!x.port&&!/^(localhost|127\.|10\.|192\.168\.|169\.254\.)/.test(x.hostname);}catch{return false;}}});
      if(r.status!==200||!r.bytes){attempts.push({url,error:r.error??`http-${r.status}`});continue;}
      try{const meta=await sharp(r.bytes,{limitInputPixels:16_000_000}).metadata();if((meta.width??0)<32||(meta.height??0)<32)throw Error('under-32px');image=r.bytes;sourceUrl=r.finalUrl;sourcePage=ch.url;break;}catch(e){attempts.push({url,error:e.message});}
    }
    if(image)break;
  }
  if(!image)image=await monogram(app);
  for(const size of [64,128]){let processor=sharp(image,{limitInputPixels:16_000_000});if(sourceUrl)processor=processor.trim({threshold:10});await processor.resize(size,size,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({quality:82}).toFile(`public/icons/${app.id}-${size}.webp`);}
  const record={src:`/icons/${app.id}-64.webp`,credit:sourceUrl?app.nameFr+' — titulaire de la marque':'Mihwar DZ — monogram',sourceUrl,sourcePage,kind:sourceUrl?'fetched':'monogram',fetchedAt:new Date().toISOString(),attempts};icons[app.id]=record;app.icon={src:record.src,credit:record.credit,sourceUrl};console.log(app.id,record.kind);
}
fs.writeFileSync('data/icons.json',JSON.stringify(icons,null,2)+'\n');fs.writeFileSync('content/apps.json',JSON.stringify(apps,null,2)+'\n');
