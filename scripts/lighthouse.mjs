import fs from 'node:fs';
import {spawn} from 'node:child_process';
import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {chromium} from '@playwright/test';
const origin='http://127.0.0.1:4328';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4328'],{stdio:['ignore','pipe','pipe']});
await new Promise((resolve,reject)=>{server.stdout.on('data',data=>{if(data.toString().includes('4328'))resolve();});server.on('exit',code=>reject(Error(`Preview ${code}`)));});
let chrome;const rows=[];
try{
  chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--no-sandbox']});fs.mkdirSync('artifacts/lighthouse',{recursive:true});
  for(const route of ['/','/wilaya/31/','/app/baridimob/','/fr/','/fr/wilaya/31/','/fr/app/baridimob/','/app/cnas/','/fr/app/cnas/']){
    const response=await fetch(origin+route);
    if(!response.ok){rows.push({route,status:response.status,result:'unpublished'});console.log(route,response.status);continue;}
    const result=await lighthouse(origin+route,{port:chrome.port,output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo'],formFactor:'mobile',throttlingMethod:'simulate',throttling:{rttMs:300,throughputKbps:700,cpuSlowdownMultiplier:4}});
    const row={route,status:response.status,...Object.fromEntries(Object.entries(result.lhr.categories).map(([key,value])=>[key,Math.round(value.score*100)]))};rows.push(row);
    fs.writeFileSync(`artifacts/lighthouse/${route.replaceAll('/','_')||'home'}.json`,result.report);console.log(row);
    if(row.performance<95||row.accessibility<100||row['best-practices']<95||row.seo<95)process.exitCode=1;
  }
}finally{if(chrome)await chrome.kill();server.kill();fs.writeFileSync('artifacts/lighthouse/report.json',JSON.stringify({throttling:{rttMs:300,throughputKbps:700,cpuSlowdownMultiplier:4},rows},null,2));}
