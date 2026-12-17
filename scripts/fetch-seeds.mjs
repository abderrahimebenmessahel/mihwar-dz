import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
const text=await fs.readFile('docs/SEED-SERVICES.md','utf8');
const seeds=[...text.matchAll(/^\| ([a-z0-9-]+) \| ([a-z]+) \| (https:\/\/[^\s]+) \|$/gm)].map(([,id,category,url])=>({id,category,url}));
const allow=new Set((await fs.readFile('data/urls.allowlist.txt','utf8')).split(/\r?\n/).filter(l=>l&&!l.startsWith('[')));
const normalize=u=>new URL(u).hostname.toLowerCase().replace(/^www\./,'');
const dir='artifacts/sources';await fs.mkdir(dir,{recursive:true});
const results=[];
for(let i=0;i<seeds.length;i+=6) await Promise.allSettled(seeds.slice(i,i+6).map(async seed=>{
  const row={...seed,fetchedAt:new Date().toISOString(),redirects:[]};
  let url=seed.url;
  try {
    let response;
    for(let hop=0;hop<6;hop++) {
      response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'user-agent':'Mozilla/5.0 (compatible; Mihwar source review)'}});
      if(response.status>=300&&response.status<400&&response.headers.has('location')) {
        const next=new URL(response.headers.get('location'),url).href;
        row.redirects.push(next);
        if(!allow.has(normalize(next))) throw new Error('Redirect outside allowlist: '+next);
        url=next;continue;
      }
      break;
    }
    row.finalUrl=url;row.status=response.status;
    const html=await response.text();row.sha256=createHash('sha256').update(html).digest('hex');
    const clean=html.replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    row.excerpt=clean.slice(0,16000);
    await fs.writeFile(`${dir}/${seed.id}.html`,html);
    await fs.writeFile(`${dir}/${seed.id}.txt`,clean);
  } catch(e) {row.error=e.message;}
  results.push(row);console.log(seed.id,row.status??row.error);
}));
await fs.writeFile(`${dir}/report.json`,JSON.stringify(results,null,2)+'\n');
