import fs from 'node:fs/promises';
import {SEEDS,officialHosts,hostOf,rejection,normalise,request,documentInfo} from './lib/discovery.mjs';
import {renderedSource,closeSourceBrowser} from './lib/browser-source.mjs';
const queue=SEEDS.map(url=>({url,depth:0,parent:null})),seen=new Set(),pages=[],links=[],rejected={},perHost={};
await fs.mkdir('artifacts/discovery/pages',{recursive:true});await fs.mkdir('data',{recursive:true});
let nextStart=0;
async function worker(){while(queue.length&&seen.size<400){
  queue.sort((a,b)=>a.depth-b.depth||(perHost[hostOf(a.url)]??0)-(perHost[hostOf(b.url)]??0));
  const item=queue.shift(),key=normalise(item.url);if(seen.has(key))continue;seen.add(key);perHost[hostOf(item.url)]=(perHost[hostOf(item.url)]??0)+1;
  const start=Math.max(Date.now(),nextStart);nextStart=start+300;await new Promise(r=>setTimeout(r,Math.max(0,start-Date.now())));
  let response=await request(item.url,{accept:u=>officialHosts.has(hostOf(u))&&!rejection(u)});
  if(process.argv.includes('--browser')&&(response.error||hostOf(item.url)==='dzds.dz')){const attempt={...response};delete attempt.bytes;const rendered=await renderedSource(item.url);response=rendered.status===200?{...rendered,previousAttempt:attempt}:{...response,browserAttempt:rendered};}
  const {bytes,...receipt}=response;const row={...item,...receipt};
  if(response.status===200&&/html/i.test(response.contentType)&&bytes){
    const doc=documentInfo(bytes.toString('utf8'),response.finalUrl);Object.assign(row,{title:doc.title,description:doc.description,headings:doc.headings,paragraphs:doc.paragraphs,lang:doc.lang});
    await fs.writeFile(`artifacts/discovery/pages/${response.sha256}.html`,bytes);
    for(const l of doc.links){const reason=rejection(l.url);if(reason){rejected[reason]=(rejected[reason]??0)+1;continue;}
      const url=new URL(l.url);url.hash='';
      links.push({url:url.href,host:hostOf(url.href),path:url.pathname,anchor:l.anchor,pageTitle:doc.title,metaDescription:doc.description,parent:response.finalUrl,parentSha256:response.sha256,discoveredAt:response.fetchedAt,depth:item.depth});
      if(item.depth<2&&officialHosts.has(hostOf(url.href))&&!seen.has(normalise(url.href)))queue.push({url:url.href,depth:item.depth+1,parent:response.finalUrl});
    }
  }
  pages.push(row);console.log(pages.length,item.depth,item.url,response.status??response.error);
}}
// One request start per 300 ms; separate hosts may finish concurrently.
await Promise.all(Array.from({length:6},worker));
await closeSourceBrowser();
const report={schema:1,startedFrom:SEEDS,completedAt:new Date().toISOString(),limits:{depth:2,pages:400,delayMs:300},pages,links,rejected,pending:queue.length};
await fs.writeFile(process.argv.find(a=>a.startsWith('--output='))?.slice(9)??'data/discovery.json',JSON.stringify(report,null,2)+'\n');
console.log(`Discovered ${links.length} eligible links on ${pages.length} pages; ${queue.length} frontier entries left.`);
