import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {spawn} from 'node:child_process';
import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4327'],{stdio:['ignore','pipe','pipe']});
await new Promise(resolve=>server.stdout.on('data',data=>{if(data.toString().includes('4327'))resolve();}));
const browser=await chromium.launch();const rows=[];
try {for(const lang of ['ar','fr']){
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const page=await context.newPage();const prefix=lang==='fr'?'/fr':'';
  const scripts=new Map();const pending=[];const external=[];page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1:4327')&&!request.url().startsWith('data:'))external.push(request.url());});page.on('response',response=>{if(response.ok()&&response.request().resourceType()==='script')pending.push(response.body().then(buffer=>scripts.set(response.url(),{bytes:buffer.length,gzip:gzipSync(buffer).length})).catch(()=>{}));});
  await page.goto(`http://127.0.0.1:4327${prefix}/`,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(1200);await Promise.all(pending);
  const js={rawBytes:[...scripts.values()].reduce((sum,row)=>sum+row.bytes,0),gzipBytes:[...scripts.values()].reduce((sum,row)=>sum+row.gzip,0),files:[...scripts].map(([url,sizes])=>({url,...sizes}))};
  const home=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  await page.goto(`http://127.0.0.1:4327${prefix}/apps/`,{waitUntil:'networkidle'});
  const catalogue=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  const row={lang,js,externalRequests:external,home:home.violations,catalogue:catalogue.violations};rows.push(row);
  console.log(lang,`${(js.gzipBytes/1024).toFixed(2)} KiB gzip JS`,home.violations.map(v=>({id:v.id,count:v.nodes.length})),catalogue.violations.map(v=>({id:v.id,count:v.nodes.length})));
  if(js.gzipBytes>150*1024||home.violations.length||catalogue.violations.length||external.length)process.exitCode=1;
  await context.close();
}}finally{await browser.close();server.kill();fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/browser-verification.json',JSON.stringify(rows,null,2));}
