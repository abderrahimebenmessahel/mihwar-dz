import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {SEEDS,hostOf,rejection,normalise,digest} from './lib/discovery.mjs';
import {platformRequest} from './lib/platform-fetch.mjs';

export const DIRECTORY_SEEDS=['https://bawabatic.dz','https://services.interieur.gov.dz','https://www.mesrs.dz','https://www.arpce.dz','https://www.mtess.gov.dz'];
export function isDirectory(doc,url){return doc.links.filter(link=>!rejection(link.url)&&hostOf(link.url)!==hostOf(url)).length>=15;}
export function pagePriority(item){return item.role==='directory'?0:item.role==='root'?1:2;}
export async function crawl({budget=2000,delayMs=300,concurrency=6,output='data/discovery.json',fetchPage=platformRequest}={}){
  const old=fs.existsSync(output)?JSON.parse(fs.readFileSync(output,'utf8')):null;
  const previous=old?.schema===2?old.legacy:{pages:old?.pages??[],links:old?.links??[]};
  const legacy=previous??{pages:[],links:[]};
  const priorLinks=[...legacy.links,...(old?.schema===2?old.links:[])];
  const links=new Map(),pages=old?.schema===2?[...old.pages]:[],queue=[],seen=new Set(pages.map(page=>normalise(page.requested??page.url))),queued=new Set(),internalCounts={},rejected={...(old?.rejected??{})};
  const rawUrls=new Map((old?.schema===2?(old.rawUrls??old.links.map(link=>link.url)):[]).map(url=>[normalise(url),url]));
  const directorySet=new Set(DIRECTORY_SEEDS.map(normalise));
  for(const url of old?.schema===2?(old.directories??[]):[])directorySet.add(normalise(url));
  const byParent=new Map();for(const link of priorLinks){const key=normalise(link.parent);if(!byParent.has(key))byParent.set(key,[]);byParent.get(key).push(link);}
  for(const [parent,rows] of byParent)if(isDirectory({links:rows},parent))directorySet.add(parent);
  for(const page of pages){const host=hostOf(page.requested??page.url);if(new URL(page.requested??page.url).pathname!=='/')internalCounts[host]=(internalCounts[host]??0)+1;}
  let nextStart=0;
  function enqueue(url,role,depth,parent=null){
    if(rejection(url)||depth>2)return;const key=normalise(url);if(queued.has(key)||seen.has(key))return;
    queued.add(key);queue.push({url,role,depth,parent});
  }
  function addLink(link){const key=normalise(link.url);if(!links.has(key))links.set(key,link);}
  // Keep previously fetched proof, not the old URL-level publication decisions.
  const pageByUrl=new Map(pages.map(page=>[normalise(page.finalUrl??page.requested??page.url),page]));
  for(const link of priorLinks){if(rejection(link.url))continue;rawUrls.set(normalise(link.url),link.url);
    const parentIsDirectory=link.parentDirectory||directorySet.has(normalise(link.parent));
    if(parentIsDirectory){addLink({...link,parentDirectory:true});const root=new URL(link.url);root.pathname='/';root.search='';root.hash='';if(hostOf(root.href)!==hostOf(link.parent))enqueue(root.href,'root',1,link.parent);}
    const parentPage=pageByUrl.get(normalise(link.parent));
    if(parentPage&&hostOf(link.url)===hostOf(link.parent)&&new URL(link.url).pathname!=='/')enqueue(link.url,'service',parentPage.role==='directory'?0:2,link.parent);
  }
  for(const url of DIRECTORY_SEEDS)enqueue(url,'directory',0);
  for(const url of SEEDS)enqueue(url,directorySet.has(normalise(url))?'directory':'root',0);
  for(const url of [...directorySet].sort((a,b)=>a.length-b.length))enqueue(url,'directory',0);
  fs.mkdirSync('artifacts/discovery/pages',{recursive:true});
  function snapshot(){const report={schema:2,startedFrom:DIRECTORY_SEEDS,completedAt:new Date().toISOString(),limits:{depth:2,pages:budget,delayMs,internalPerHost:5},directories:[...directorySet],pages,links:[...links.values()],rawUrls:[...rawUrls.values()],legacy,rejected,pending:queue.length};const temporary=`${output}.${process.pid}.tmp`;fs.writeFileSync(temporary,JSON.stringify(report)+'\n');fs.renameSync(temporary,output);return report;}
  async function worker(){while(queue.length&&seen.size<budget){
    queue.sort((a,b)=>pagePriority(a)-pagePriority(b)||a.depth-b.depth||a.url.length-b.url.length||a.url.localeCompare(b.url));
    const item=queue.shift(),key=normalise(item.url),host=hostOf(item.url),internal=new URL(item.url).pathname!=='/';queued.delete(key);
    if(seen.has(key)||internal&&(internalCounts[host]??0)>=5)continue;
    seen.add(key);if(internal)internalCounts[host]=(internalCounts[host]??0)+1;
    const start=Math.max(Date.now(),nextStart);nextStart=start+delayMs;await new Promise(resolve=>setTimeout(resolve,Math.max(0,start-Date.now())));
    const response=await fetchPage(item.url),{bytes,document,...receipt}=response;
    const doc=document;const directory=doc&&(isDirectory(doc,response.finalUrl)||DIRECTORY_SEEDS.some(url=>hostOf(url)===hostOf(response.finalUrl)));
    const row={...item,...receipt,directory:Boolean(directory),...(doc?{document:{...doc,links:undefined}}:{})};pages.push(row);
    if(doc&&response.status===200){
      if(bytes)fs.writeFileSync(`artifacts/discovery/pages/${response.sha256??digest(bytes)}.html`,bytes);
      if(directory)directorySet.add(normalise(response.finalUrl));
      for(const link of doc.links){const reason=rejection(link.url);if(reason){rejected[reason]=(rejected[reason]??0)+1;continue;}
        const url=new URL(link.url);url.hash='';const external=hostOf(url.href)!==hostOf(response.finalUrl);
        rawUrls.set(normalise(url.href),url.href);
        if(directory)addLink({url:url.href,host:hostOf(url.href),path:url.pathname,anchor:link.anchor,pageTitle:doc.title,metaDescription:doc.description,parent:response.finalUrl,parentSha256:response.sha256,discoveredAt:response.fetchedAt,depth:item.depth,parentDirectory:true});
        if(directory&&external){const root=new URL(url);root.pathname='/';root.search='';root.hash='';enqueue(root.href,'root',1,response.finalUrl);}
        else if(!external){const nextRole=directorySet.has(normalise(url.href))?'directory':'service';enqueue(url.href,nextRole,item.role==='directory'?0:2,response.finalUrl);}
      }
    }
    console.log(pages.length,item.role,item.url,response.status??response.error,directory?'directory':'');
    if(pages.length%100===0)snapshot();
  }}
  await Promise.all(Array.from({length:concurrency},worker));const report=snapshot();console.log(`${pages.length} fetched pages; ${links.size} raw links; ${directorySet.size} directory pages; ${queue.length} queued.`);return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await crawl({output:process.argv.find(arg=>arg.startsWith('--output='))?.slice(9)??'data/discovery.json'});
