// Gate D: text-masked production comparison. Informational, never a release gate.
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {PNG} from 'pngjs';
import pixelmatch from 'pixelmatch';
import {preview} from './browser-server.mjs';
import {originalScreen,settle,screens,viewports} from './visual-contract.mjs';
import fsSync from 'node:fs';
const apps=JSON.parse(fsSync.readFileSync('content/apps.json','utf8'));
const sheetSlug=(apps.find(app=>app.channels.some(channel=>channel.kind==='web'))??apps[0]).id;
const rectangles=page=>page.evaluate(()=>{
 const out=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
 while(node=walker.nextNode()){if(!node.textContent.trim()||node.parentElement.closest('script,style,noscript,option'))continue;const range=document.createRange();range.selectNodeContents(node);for(const r of range.getClientRects())if(r.width&&r.height)out.push({x:r.x+scrollX-2,y:r.y+scrollY-2,width:r.width+4,height:r.height+4});}
 for(const el of document.querySelectorAll('input,select')){const r=el.getBoundingClientRect();if(r.width&&r.height)out.push({x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height});}return out;
});
const server=await preview(4324);const browser=await chromium.launch();const rows=[];
try{for(const lang of ['ar','fr'])for(const [width,height] of viewports){
 const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'}),reference=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
 for(const screen of screens){
  await originalScreen(reference,process.env.MIHWAR_ORIGINAL_URL||'http://127.0.0.1:3000',lang,screen);const before=await rectangles(reference);
   const route={home:'',wilaya:'wilaya/31/','all-apps':'apps/','app-sheet':`?app=${sheetSlug}`,'empty-state':'apps/?q=mihwar-empty-state-no-match-9841','404':'404/'}[screen];
  await page.goto(`${server.origin}/${lang==='fr'?'fr/':''}${route}`,{waitUntil:'networkidle'});await settle(page);
  const after=await rectangles(page);const relative=`${lang}/${screen}/${width}x${height}.png`;
  const actual=PNG.sync.read(await page.screenshot({fullPage:true,animations:'disabled'})),expected=PNG.sync.read(await fs.readFile(`design/baseline/${relative}`));
  const w=Math.max(actual.width,expected.width),h=Math.max(actual.height,expected.height);
  const pad=image=>{const canvas=new PNG({width:w,height:h});PNG.bitblt(image,canvas,0,0,image.width,image.height,0,0);return canvas;};const a=pad(actual),e=pad(expected);
  const masks=[...before,...after];const mask=new Uint8Array(w*h);
  for(const r of masks)for(let y=Math.max(0,Math.floor(r.y));y<Math.min(h,Math.ceil(r.y+r.height));y++)for(let x=Math.max(0,Math.floor(r.x));x<Math.min(w,Math.ceil(r.x+r.width));x++){mask[y*w+x]=1;for(const img of [a,e])img.data.fill(0,(y*w+x)*4,(y*w+x)*4+4);}
  const diff=new PNG({width:w,height:h});const pixels=pixelmatch(e.data,a.data,diff.data,w,h,{threshold:0.1,includeAA:true});const compared=mask.reduce((sum,n)=>sum+1-n,0);
  const output=`design/diff/production/${relative}`;await fs.mkdir(path.dirname(output),{recursive:true});await fs.writeFile(output,PNG.sync.write(diff));rows.push({lang,screen,viewport:`${width}x${height}`,diffPercent:100*pixels/compared,maskedPixels:w*h-compared,comparedPixels:compared,informational:true});
 }await page.close();await reference.close();}
}finally{await browser.close();server.close();}
await fs.writeFile('design/diff/production/report.json',JSON.stringify(rows,null,2));console.table(rows);
