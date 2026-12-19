import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {documentInfo,request} from './lib/discovery.mjs';
import {seeds,receiptKey,KNOWN_STORES,storeUrl,seedHosts} from './lib/seed-catalogue.mjs';
import {googleResults,appleResults,firstExactTitle} from './lib/store-resolution.mjs';

export async function resolveSeeds({refresh=false}={}){
  const records=seeds(),hosts=seedHosts(records);
  const read=(file,fallback)=>fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):fallback;
  const receipts=refresh?{}:read('data/seed-receipts.json',{}),previous=refresh?{}:read('data/seed-channel-resolution.json',{}).resolved??{},resolved={};
  const titlePlans=read('data/seed-store-titles.json',{});
  fs.mkdirSync('artifacts/seed-pages',{recursive:true});
  const acceptable=url=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.has(u.hostname.toLowerCase().replace(/^www\./,''));}catch{return false;}};
  async function open(url){
    const key=receiptKey(url);if(receipts[key])return receipts[key];
    const {bytes,...receipt}=await request(url,{accept:acceptable,timeout:15000,limit:6*1024*1024});
    if(bytes){receipt.bodyFile=`artifacts/seed-pages/${receipt.sha256}.body`;fs.writeFileSync(receipt.bodyFile,bytes);if(/html|xhtml/i.test(receipt.contentType??''))receipt.document=documentInfo(bytes.toString('utf8'),receipt.finalUrl??url);}
    receipts[key]=receipt;return receipt;
  }
  const save=()=>{
    const failures=Object.values(resolved).flatMap(row=>row.failures.map(failure=>({...failure,id:row.id,appOnly:records.find(seed=>seed.id===row.id).url.startsWith('play:')})));
    fs.writeFileSync('data/seed-receipts.json',JSON.stringify(receipts,null,2)+'\n');fs.writeFileSync('data/seed-channel-resolution.json',JSON.stringify({checkedAt:new Date().toISOString(),seedRows:records.length,appOnlyFailures:failures.filter(row=>row.appOnly),nonAppFailures:failures.filter(row=>!row.appOnly),resolved},null,2)+'\n');
  };
  let cursor=0;
  await Promise.all(Array.from({length:4},async()=>{while(cursor<records.length){
    const seed=records[cursor++],plan=titlePlans[seed.id]??{},entry=seed.url.startsWith('play:')?null:seed.url,signature=JSON.stringify({seed,plan});
    if(previous[seed.id]?.signature===signature){resolved[seed.id]=previous[seed.id];continue;}
    if(entry)await open(entry);
    const row={id:seed.id,signature,entryUrl:entry,channels:[],searches:[],failures:[]};
    for(const kind of seed.platforms){
      if(kind==='web'){row.channels.push({kind,url:seed.url,source:'seed'});continue;}
      if(kind==='ussd'){row.channels.push({kind,code:'*254#',source:'seed'});continue;}
      const identifier=KNOWN_STORES[seed.id]?.[kind];
      if(identifier){const url=storeUrl(kind,identifier);await open(url);row.channels.push({kind,url,identifier,source:'known-identifier'});continue;}
      const title=plan[kind]?.title??(seed.url.startsWith('play:')?seed.url.slice(5):seed.nameFr),term=plan[kind]?.term??title;
      const queryUrl=kind==='android'?`https://play.google.com/store/search?q=${encodeURIComponent(term)}&c=apps&hl=fr&gl=dz`:`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=dz&entity=software&limit=5`;
      const receipt=await open(queryUrl),body=receipt.bodyFile&&fs.existsSync(receipt.bodyFile)?fs.readFileSync(receipt.bodyFile,'utf8'):'';
      const results=kind==='android'?googleResults(body):appleResults(body),match=firstExactTitle(results,title);
      row.searches.push({kind,term,expectedTitle:title,queryUrl,results,match});
      if(match){await open(match.url);row.channels.push({kind,url:match.url,title:match.title,source:kind==='android'?'google-search':'itunes-search',queryUrl});}
      else row.failures.push({kind,term,expectedTitle:title,queryUrl,reason:receipt.error??(receipt.status===200?'exact-title-not-found':`http-${receipt.status??'unknown'}`)});
    }
    if(!entry)row.entryUrl=row.channels.find(channel=>channel.kind==='android')?.url??null;
    resolved[seed.id]=row;save();console.log(`${seed.id}: ${row.channels.map(channel=>channel.kind).join(',')||'NONE'}; ${row.failures.length} unresolved`);
  }}));
  save();return resolved;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await resolveSeeds({refresh:process.argv.includes('--refresh')});
