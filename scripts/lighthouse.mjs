import fs from 'node:fs';
import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {chromium} from '@playwright/test';
import {preview} from './browser-server.mjs';
const server=await preview();
const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const stage=process.argv.find(arg=>arg.startsWith('--stage='))?.split('=')[1]||'final';
const profiles=process.argv.includes('--default-only')?['default']:['default','harsh'];
const rows=[];let chrome;
// Use the same compositor on local Windows and hosted Linux. The host GPU's
// first-frame initialization otherwise appears as an unattributed renderer task.
const chromeFlags=['--headless','--no-sandbox','--disable-gpu'];
fs.mkdirSync(`artifacts/perf/${stage}`,{recursive:true});
try{
  chrome=await launch({chromePath:chromium.executablePath(),chromeFlags});
  const slug=process.argv.find(arg=>arg.startsWith('--slug='))?.slice(7)??(apps.find(app=>app.linkStatus==='live'&&app.channels.some(channel=>channel.kind==='web'&&!channel.insecure&&channel.tls!=='invalid'))??apps[0]).id;
  for(const profile of profiles)for(const route of ['/','/apps/page/2/','/wilaya/31/',`/app/${slug}/`,'/fr/','/fr/apps/page/2/','/fr/wilaya/31/',`/fr/app/${slug}/`]){
    const result=await lighthouse(server.origin+route,{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo'],formFactor:'mobile',throttlingMethod:'simulate',...(profile==='harsh'?{throttling:{rttMs:300,throughputKbps:700,cpuSlowdownMultiplier:4}}:{})});
    const audits=result.lhr.audits;
    const row={stage,profile,route,...Object.fromEntries(Object.entries(result.lhr.categories).map(([key,value])=>[key,Math.round(value.score*100)])),lcpMs:audits['largest-contentful-paint'].numericValue,lcpElement:audits['largest-contentful-paint-element']?.details?.items??audits['lcp-discovery-insight']?.details,lcpBreakdown:audits['lcp-breakdown-insight']?.details??audits['largest-contentful-paint-element']?.details,offenders:Object.values(audits).filter(a=>a.details?.overallSavingsMs>0).sort((a,b)=>b.details.overallSavingsMs-a.details.overallSavingsMs).slice(0,3).map(a=>({id:a.id,ms:a.details.overallSavingsMs,bytes:a.details.overallSavingsBytes})),requests:audits['network-requests'].details.items.map(r=>({url:r.url,bytes:r.resourceSize,transfer:r.transferSize,type:r.resourceType})),throttling:result.lhr.configSettings.throttling};
    Object.assign(row,{chromeFlags,tbtMs:audits['total-blocking-time'].numericValue});
    rows.push(row);fs.writeFileSync(`artifacts/perf/${stage}/${profile}-${route.replaceAll('/','_')}.json`,result.report);
    console.log(stage,profile,route,row.performance,row.accessibility,row['best-practices'],row.seo,'LCP',Math.round(row.lcpMs));
    if(profile==='default'&&(row.performance<90||row.accessibility<100||row['best-practices']<95||row.seo<95))process.exitCode=1;
  }
}finally{if(chrome)chrome.kill();server.close();fs.writeFileSync(`artifacts/perf/${stage}/report.json`,JSON.stringify(rows,null,2));}
