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
   await page.addInitScript(()=>{window.__lcp=0;new PerformanceObserver(list=>{for(const entry of list.getEntries()){window.__lcp=entry.startTime;window.__lcpElement={tag:entry.element?.tagName,html:entry.element?.outerHTML.slice(0,1200),url:entry.url};}}).observe({type:'largest-contentful-paint',buffered:true});});
  const scripts=new Map();const pending=[];const external=[];page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1:4327')&&!request.url().startsWith('data:'))external.push(request.url());});page.on('response',response=>{if(response.ok()&&response.request().resourceType()==='script')pending.push(response.body().then(buffer=>scripts.set(response.url(),{bytes:buffer.length,gzip:gzipSync(buffer).length})).catch(()=>{}));});
  await page.goto(`http://127.0.0.1:4327${prefix}/`,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(1200);await Promise.all(pending);
   const timing=await page.evaluate(()=>({lcp:window.__lcp,lcpElement:window.__lcpElement,resources:performance.getEntriesByType('resource').map(r=>({url:r.name,start:r.startTime,end:r.responseEnd}))}));
   const inline=await page.locator('script:not([src]):not([type="application/ld+json"])').allTextContents();const inlineBytes=inline.reduce((sum,text)=>sum+Buffer.byteLength(text),0),inlineGzip=inline.reduce((sum,text)=>sum+gzipSync(text).length,0);
   const js={inlineBytes,inlineGzip,rawBytes:inlineBytes+[...scripts.values()].reduce((sum,row)=>sum+row.bytes,0),gzipBytes:inlineGzip+[...scripts.values()].reduce((sum,row)=>sum+row.gzip,0),criticalGzipBytes:inlineGzip+[...scripts].filter(([url])=>timing.resources.some(r=>r.url===url&&r.start<timing.lcp)).reduce((sum,[,row])=>sum+row.gzip,0),lcpMs:timing.lcp,files:[...scripts].map(([url,sizes])=>({url,...sizes,...timing.resources.find(r=>r.url===url)}))};
  const home=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  await page.goto(`http://127.0.0.1:4327${prefix}/apps/`,{waitUntil:'networkidle'});
  const catalogue=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
   const row={lang,js,lcpElement:timing.lcpElement,externalRequests:external,home:home.violations,catalogue:catalogue.violations};rows.push(row);
  console.log(lang,`${(js.gzipBytes/1024).toFixed(2)} KiB gzip JS; ${(js.criticalGzipBytes/1024).toFixed(2)} KiB before LCP`,home.violations.map(v=>({id:v.id,count:v.nodes.length})),catalogue.violations.map(v=>({id:v.id,count:v.nodes.length})),{externalRequests:external});
  if(js.gzipBytes>150*1024||js.criticalGzipBytes>60*1024||home.violations.length||catalogue.violations.length||external.length)process.exitCode=1;
  await context.close();
}}finally{await browser.close();server.kill();fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/browser-verification.json',JSON.stringify(rows,null,2));}
