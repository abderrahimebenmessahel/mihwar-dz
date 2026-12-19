import fs from 'node:fs';
import sharp from 'sharp';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {parse} from 'parse5';
import {request,hostOf} from './lib/discovery.mjs';
import {platformRequest,tolerantFetch} from './lib/platform-fetch.mjs';
import {prepareIcon} from './lib/icon-image.mjs';
import {receiptKey} from './lib/seed-catalogue.mjs';

const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const receipts=JSON.parse(fs.readFileSync('data/seed-receipts.json','utf8'));
const require=createRequire(import.meta.url),fontfile='artifacts/fonts/jakarta-icons.ttf';
fs.mkdirSync('artifacts/fonts',{recursive:true});
if(!fs.existsSync(fontfile))execFileSync('python',['-c','from fontTools.ttLib import TTFont; import sys; f=TTFont(sys.argv[1]); f.flavor=None; f.save(sys.argv[2])',require.resolve('@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'),fontfile]);
const previousIcons=fs.existsSync('data/icons.json')?JSON.parse(fs.readFileSync('data/icons.json','utf8')):{};
const publishedIds=new Set(apps.map(app=>app.id));
const icons=Object.fromEntries(Object.entries(previousIcons).filter(([id])=>publishedIds.has(id)));
const palette=['#C4B5FD','#E9D5FF','#A78BFA','#F3E8FF'];
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const safeUrl=raw=>{
  try{
    const url=new URL(raw),host=url.hostname.toLowerCase();
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.port)return false;
    if(/^(localhost|.*\.localhost|.*\.local|127\.|10\.|192\.168\.|169\.254\.)/.test(host))return false;
    const match=host.match(/^172\.(\d+)\./);if(match&&Number(match[1])>=16&&Number(match[1])<=31)return false;
    if(host==='::1'||host.startsWith('fc')||host.startsWith('fd')||host.startsWith('fe80:'))return false;
    return true;
  }catch{return false;}
};
function entryImages(html,baseUrl,isStore){
  const root=parse(html),nodes=[];
  const visit=node=>{if(node.tagName)nodes.push(node);for(const child of node.childNodes??[])visit(child);};visit(root);
  const attrs=node=>Object.fromEntries((node.attrs??[]).map(item=>[item.name.toLowerCase(),item.value]));
  const resolve=raw=>{try{const url=new URL(raw,baseUrl);return safeUrl(url.href)?url.href:null;}catch{return null;}};
  const links=nodes.filter(node=>node.tagName==='link').map(node=>attrs(node));
  const iconLinks=links.filter(item=>(item.rel??'').toLowerCase().split(/\s+/).includes('icon')).map(item=>resolve(item.href)).filter(Boolean);
  const appleLinks=links.filter(item=>(item.rel??'').toLowerCase().split(/\s+/).includes('apple-touch-icon')).map(item=>resolve(item.href)).filter(Boolean);
  const ogImages=nodes.filter(node=>node.tagName==='meta').map(attrs).filter(item=>item.property?.toLowerCase()==='og:image').map(item=>resolve(item.content)).filter(Boolean);
  const base=new URL(baseUrl),fallback=['/favicon.ico','/favicon.png','/assets/favicon.ico'].map(path=>new URL(path,base.origin).href);
  return [...new Set(isStore?ogImages:[...appleLinks,...iconLinks,...fallback])];
}
async function monogram(app){
  const hash=[...app.id].reduce((value,char)=>(value*31+char.charCodeAt(0))>>>0,0);
  const initials=app.nameFr.split(/\s+/).filter(part=>/\p{L}/u.test(part)).slice(0,2).map(part=>[...part][0]).join('').toUpperCase();
  const text=await sharp({text:{text:`<span foreground="${palette[hash%palette.length]}">${esc(initials)}</span>`,font:'Plus Jakarta Sans 48',fontfile,width:104,height:76,align:'centre',rgba:true}}).png().toBuffer();
  return sharp({create:{width:128,height:128,channels:4,background:'#140A32'}}).composite([{input:text,gravity:'centre'}]).png().toBuffer();
}
async function fetchImage(url){
  let result=await request(url,{limit:2*1024*1024,timeout:10000,accept:safeUrl});
  if(result.error&&/CERT|SSL|TLS|SELF_SIGNED|UNABLE_TO_VERIFY|EXPIRED|HANDSHAKE/i.test(result.error))result=await request(url,{limit:2*1024*1024,timeout:15000,accept:safeUrl,fetcher:tolerantFetch});
  if(result.status!==200||!result.bytes)throw Object.assign(new Error(result.error??`http-${result.status}`),{status:result.status??null});
  const bytes=await prepareIcon(result.bytes,{status:result.status,contentType:result.contentType??''});
  return {bytes,url:result.finalUrl??url,status:result.status};
}

fs.mkdirSync('public/icons',{recursive:true});
let cursor=0;
await Promise.all(Array.from({length:5},async()=>{
  while(cursor<apps.length){
    const app=apps[cursor++],entryUrl=app.entryUrl,attempts=[];
    let sourcePage=entryUrl,iconImage=null,sourceUrl=null;
    const pages=[...new Set([...app.channels.filter(channel=>['android','ios'].includes(channel.kind)).map(channel=>channel.url),entryUrl])];
    for(const pageUrl of pages){
      if(iconImage)break;
      try{
        const saved=receipts[receiptKey(pageUrl)];
        const page=saved?.status===200&&saved.bodyFile&&fs.existsSync(saved.bodyFile)?{...saved,bytes:fs.readFileSync(saved.bodyFile)}:await platformRequest(pageUrl,{timeout:15000,limit:6*1024*1024});
        if(page.status!==200||!page.bytes||!/^text\/html|application\/xhtml\+xml/i.test(page.contentType??''))throw Object.assign(new Error(page.error??`entry-http-${page.status}`),{status:page.status??null});
        const base=page.finalUrl??pageUrl,store=['play.google.com','apps.apple.com'].includes(hostOf(base));
        const imageUrls=entryImages(page.bytes.toString('utf8'),base,store);
        if(!imageUrls.length)attempts.push({url:pageUrl,status:page.status,error:'no-product-og-image'});
        for(const url of imageUrls){
          try{const image=await fetchImage(url);iconImage=image.bytes;sourceUrl=image.url;sourcePage=pageUrl;break;}
          catch(error){attempts.push({url,sourcePage:pageUrl,status:error.status??null,error:error.message});}
        }
      }catch(error){attempts.push({url:pageUrl,status:error.status??null,error:`entry-page:${error.message}`});}
    }
    if(!iconImage)iconImage=await monogram(app);
    for(const size of [64,128]){
      let processor=sharp(iconImage,{limitInputPixels:16_000_000});
      if(sourceUrl)processor=processor.trim({threshold:10});
      await processor.resize(size,size,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).webp({quality:82}).toFile(`public/icons/${app.id}-${size}.webp`);
    }
    const record={src:`/icons/${app.id}-64.webp`,credit:sourceUrl?`${app.nameFr} — titulaire de la marque`:'Mihwar DZ — monogram',sourceUrl,sourcePage,kind:sourceUrl?'fetched':'monogram',fetchedAt:new Date().toISOString(),attempts};
    icons[app.id]=record;app.icon={src:record.src,credit:record.credit,sourceUrl};
    console.log(`${app.id}\t${record.kind}\t${attempts.length} failed attempts`);
  }
}));
fs.writeFileSync('data/icons.json',JSON.stringify(icons,null,2)+'\n');
fs.writeFileSync('content/apps.json',JSON.stringify(apps,null,2)+'\n');
await import('./report-icons.mjs');
