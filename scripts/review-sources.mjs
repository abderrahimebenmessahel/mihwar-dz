import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';
const browser=await chromium.launch();
const rows=JSON.parse(await fs.readFile('artifacts/sources/report.json','utf8'));
const candidates=rows.filter(r=>r.error||r.status!==200||['joradp','ouedkniss','sakani'].includes(r.id));
candidates.push(...['yassir','temtem'].map(id=>({id,url:`https://play.google.com/store/search?q=${id}&c=apps&hl=fr&gl=DZ`})));
const reviews=[];
try {
 for(let i=0;i<candidates.length;i+=4) await Promise.allSettled(candidates.slice(i,i+4).map(async r=>{
  const page=await browser.newPage();
  const row={id:r.id,requested:r.url,fetchedAt:new Date().toISOString()};
  try {
   const response=await page.goto(r.url,{waitUntil:'domcontentloaded',timeout:18000});
   await page.waitForLoadState('networkidle',{timeout:5000}).catch(()=>{});
   row.status=response?.status();row.url=page.url();row.title=await page.title();
   row.text=(await page.locator('body').innerText()).slice(0,18000);
   row.links=await page.locator('a[href]').evaluateAll(nodes=>[...new Set(nodes.map(a=>a.href))].filter(u=>u.includes('play.google.com/store/apps/details')||u.includes('apps.apple.com')||u.includes('joradp.dz')));
  }catch(e){row.error=e.message.split('\n')[0];}
  await page.close();reviews.push(row);
  console.log(JSON.stringify(row));
 }));
}finally{await browser.close();}
await fs.writeFile('artifacts/sources/browser-review.json',JSON.stringify(reviews,null,2)+'\n');
