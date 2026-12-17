import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4323'],{stdio:['ignore','pipe','pipe']});
await new Promise(resolve=>server.stdout.on('data',data=>{if(data.toString().includes('4323'))resolve();}));
const browser=await chromium.launch();
try {
  for(const [label,url] of [['original','http://127.0.0.1:3000'],['port','http://127.0.0.1:4323']]) {
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    await page.goto(url,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
    console.log(label,await page.evaluate(()=>[...document.querySelectorAll('header,main,main section,main form,main h1,footer')].map(el=>({tag:el.tagName,text:el.textContent?.slice(0,60),top:el.getBoundingClientRect().top,height:el.getBoundingClientRect().height,display:getComputedStyle(el).display,font:getComputedStyle(el).fontFamily,margin:getComputedStyle(el).marginBlockStart}))));
    console.log(label,'Fonts',await page.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>({family:f.family,weight:f.weight,status:f.status}))));
  }
} finally { await browser.close();server.kill(); }
