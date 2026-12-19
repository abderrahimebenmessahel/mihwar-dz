import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { allowed,readTiers } from '../src/lib/allowlist.mjs';
export function classifyCheck(http,redirected,previous,checkedAt=new Date().toISOString()){
  if(http>=200&&http<300)return redirected?'redirect':'live';
  if([404,410].includes(http)&&[404,410].includes(previous?.http)&&Date.parse(checkedAt)-Date.parse(previous.checkedAt)>=6*86400000)return 'broken';
  return 'unknown';
}
export async function checkUrl(url,tier,tiers,fetcher=fetch,{allowHttp=false}={}){
  let current=url;const hops=[];const signal=AbortSignal.timeout(10000);
  try {for(let hop=0;hop<=5;hop++){
    if(!allowed(current,tier,tiers,allowHttp))return {http:null,hops,reason:'Redirect outside tier'};
    const response=await fetcher(current,{method:'GET',redirect:'manual',signal,headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'}});
    await response.body?.cancel();hops.push({url:current,http:response.status});
    if([301,302,303,307,308].includes(response.status)&&response.headers.has('location')){const next=new URL(response.headers.get('location'),current).href;if(!allowed(next,tier,tiers,allowHttp))return {http:null,hops,reason:'Redirect outside tier'};current=next;continue;}
    return {http:response.status,hops,final:current};
  }return {http:null,hops,reason:'Redirect limit'};}catch(error){return {http:null,hops,reason:error.name};}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const tiers=readTiers();const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));const weekly=process.argv.includes('--weekly');
  const stateFile='artifacts/link-history.json';const history=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile,'utf8')):{};
  const tasks=new Map();const add=(url,tier,allowHttp=false)=>tasks.set(`${tier}:${url}`,{url,tier,allowHttp});
  for(const [tier,hosts] of Object.entries(tiers))if(tier!=='feedback')for(const host of hosts)add(`https://${host}`,tier);
  for(const app of apps)for(const channel of app.channels){if(channel.kind==='ussd')continue;const key=`service:${channel.url}`;tasks.set(key,{url:channel.url,tier:'service',allowHttp:!!channel.insecure});}
  const queue=[...tasks.entries()];const results=[];const checkedAt=new Date().toISOString();
  await Promise.all(Array.from({length:8},async()=>{while(queue.length){const [key,task]=queue.shift();const result=await checkUrl(task.url,task.tier,tiers,fetch,{allowHttp:task.allowHttp});results.push({...task,...result,status:classifyCheck(result.http,result.hops.length>1,weekly?(history[key]?.observations?.at(-1)??history[key]):null,checkedAt)});if(weekly){const prior=history[key]?.observations??(history[key]?[history[key]]:[]);history[key]={observations:[...prior,{http:result.http,checkedAt}].slice(-2)};}}}));
  fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/link-check.json',JSON.stringify({checkedAt,weekly,results},null,2));
  if(weekly)fs.writeFileSync(stateFile,JSON.stringify(history,null,2));
  console.log(`${results.length} GET checks: ${['live','redirect','unknown','broken'].map(status=>`${status}=${results.filter(r=>r.status===status).length}`).join(', ')}.`);
}
