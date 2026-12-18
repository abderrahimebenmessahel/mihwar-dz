import fs from 'node:fs';
import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {chromium} from '@playwright/test';
import {preview} from './browser-server.mjs';
const server=await preview();
const stage=process.argv.find(arg=>arg.startsWith('--stage='))?.split('=')[1]||'final';
const profiles=process.argv.includes('--default-only')?['default']:['default','harsh'];
const rows=[];let chrome;
fs.mkdirSync(`artifacts/perf/${stage}`,{recursive:true});
try{
  chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--no-sandbox']});
  const slug=process.argv.includes('--before')?'cnas':'baridimob';
  for(const profile of profiles)for(const route of ['/','/apps/','/wilaya/31/',`/app/${slug}/`,'/fr/','/fr/apps/','/fr/wilaya/31/',`/fr/app/${slug}/`]){
    const result=await lighthouse(server.origin+route,{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo'],formFactor:'mobile',throttlingMethod:'simulate',...(profile==='harsh'?{throttling:{rttMs:300,throughputKbps:700,cpuSlowdownMultiplier:4}}:{})});
    const audits=result.lhr.audits;
    const row={stage,profile,route,...Object.fromEntries(Object.entries(result.lhr.categories).map(([key,value])=>[key,Math.round(value.score*100)])),lcpMs:audits['largest-contentful-paint'].numericValue,lcpElement:audits['largest-contentful-paint-element']?.details?.items??audits['lcp-discovery-insight']?.details,lcpBreakdown:audits['lcp-breakdown-insight']?.details??audits['largest-contentful-paint-element']?.details,offenders:Object.values(audits).filter(a=>a.details?.overallSavingsMs>0).sort((a,b)=>b.details.overallSavingsMs-a.details.overallSavingsMs).slice(0,3).map(a=>({id:a.id,ms:a.details.overallSavingsMs,bytes:a.details.overallSavingsBytes})),requests:audits['network-requests'].details.items.map(r=>({url:r.url,bytes:r.resourceSize,transfer:r.transferSize,type:r.resourceType})),throttling:result.lhr.configSettings.throttling};
    rows.push(row);fs.writeFileSync(`artifacts/perf/${stage}/${profile}-${route.replaceAll('/','_')}.json`,result.report);
    console.log(stage,profile,route,row.performance,row.accessibility,row['best-practices'],row.seo,'LCP',Math.round(row.lcpMs));
    if(profile==='default'&&(row.performance<90||row.accessibility<100||row['best-practices']<95||row.seo<95))process.exitCode=1;
  }
}finally{if(chrome)chrome.kill();server.close();fs.writeFileSync(`artifacts/perf/${stage}/report.json`,JSON.stringify(rows,null,2));}
