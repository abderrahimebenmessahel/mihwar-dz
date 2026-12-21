import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import fsSync from 'node:fs';
import {settle} from './visual-contract.mjs';

const run=(file,args)=>new Promise((resolve,reject)=>{const child=spawn(file,args,{stdio:'inherit',shell:process.platform==='win32'});child.on('exit',code=>code?reject(new Error(`${file} exited ${code}`)):resolve());});
if(!process.argv.includes('--no-build')) await run('pnpm',['build']);
const server=spawn(process.execPath,['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4322'],{stdio:['ignore','pipe','pipe']});
await new Promise((resolve,reject)=>{server.stdout.on('data',data=>{if(data.toString().includes('4322'))resolve();});server.on('exit',code=>reject(new Error(`Preview exited ${code}`)));});
const browser=await chromium.launch();
const output='design/diff';
const rows=[];
const production=process.argv.includes('--production');
const apps=JSON.parse(fsSync.readFileSync('content/apps.json','utf8'));
const sheetSlug=production?(apps.find(app=>app.channels.some(channel=>channel.kind==='web'))??apps[0]).id:'baridimob';
try {
  for(const lang of ['ar','fr']) for(const [width,height] of [[1440,900],[768,1024],[390,844]]) {
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'});
    for(const screen of ['home','wilaya','all-apps','app-sheet','empty-state','404']) {
      const route={home:'',wilaya:'wilaya/31/','all-apps':'apps/','app-sheet':`?app=${sheetSlug}`,'empty-state':'apps/','404':'404/'}[screen];
      await page.goto(production?`http://127.0.0.1:4322/${lang==='fr'?'fr/':''}${route}`:`http://127.0.0.1:4322/__fixture/${lang}/${screen}/${screen==='app-sheet'?'?app=baridimob':''}`,{waitUntil:'networkidle'});
      await page.evaluate(()=>document.fonts.ready);
      if(screen==='app-sheet') await page.getByRole('dialog').waitFor();
      if(screen==='empty-state') { await page.locator('#mihwar-global-search').fill('mihwar-empty-state-no-match-9841'); await page.locator('[data-empty]:not([hidden])').waitFor(); }
      await settle(page);
      if(screen==='404'&&!production)await page.locator('#mihwar-header-search').evaluate(el=>el.value='mihwar-empty-state-no-match-9841');
      const relative=`${lang}/${screen}/${width}x${height}.png`;
      const actualPath=path.join(output,'actual',relative);
      await fs.mkdir(path.dirname(actualPath),{recursive:true});
      const actual=PNG.sync.read(await page.screenshot({path:actualPath,fullPage:true,animations:'disabled'}));
       const expected=PNG.sync.read(await fs.readFile(path.join('design/baseline-v3',relative)));
      const h=Math.max(expected.height,actual.height),w=Math.max(expected.width,actual.width);
      const pad=image=>{const canvas=new PNG({width:w,height:h});PNG.bitblt(image,canvas,0,0,image.width,image.height,0,0);return canvas;};
      const diff=new PNG({width:w,height:h});
      const count=pixelmatch(pad(expected).data,pad(actual).data,diff.data,w,h,{threshold:0.1,includeAA:true});
      const diffPath=path.join(output,relative);
      await fs.mkdir(path.dirname(diffPath),{recursive:true});await fs.writeFile(diffPath,PNG.sync.write(diff));
      rows.push({lang,screen,viewport:`${width}x${height}`,diffPercent:Number((100*count/(w*h)).toFixed(4)),expectedHeight:expected.height,actualHeight:actual.height,limit:width===390?2.5:width===768?1.75:1,...(screen==='app-sheet'?{baselineProduct:'baridimob',actualProduct:sheetSlug}: {})});
    }
    await page.close();
  }
} finally {await browser.close();server.kill();}
await fs.writeFile(path.join(output,'report.json'),JSON.stringify(rows,null,2)+'\n');
await fs.writeFile(path.join(output,'REPORT.md'),'| Language | Screen | Viewport | Diff % | Heights expected/actual |\n|---|---|---|---:|---|\n'+rows.map(r=>`| ${r.lang} | ${r.screen} | ${r.viewport} | ${r.diffPercent.toFixed(2)} | ${r.expectedHeight}/${r.actualHeight} |`).join('\n')+'\n');
console.table(rows);
if(!production&&rows.some(r=>r.diffPercent>r.limit)) process.exitCode=1;
await fs.mkdir(path.join(output,'iterations'),{recursive:true});
const iterations=(await fs.readdir(path.join(output,'iterations'))).filter(n=>n.endsWith('.json')).length;
await fs.writeFile(path.join(output,'iterations',`${String(iterations+1).padStart(2,'0')}.json`),JSON.stringify(rows,null,2)+'\n');
