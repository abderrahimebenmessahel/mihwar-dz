import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {preview} from './browser-server.mjs';
import {measure,settle,screens,viewports} from './visual-contract.mjs';

const target='design/baseline-v3';
try{await fs.access(target);throw Error('Owner-authorised baseline-v3 already exists. Refusing to overwrite it.');}catch(error){if(error.code!=='ENOENT')throw error;}
const server=await preview(4353),browser=await chromium.launch(),captures=[],contract={};
try{
  for(const lang of ['ar','fr'])for(const [width,height] of viewports){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'});
    for(const screen of screens){
      await page.goto(`${server.origin}/__fixture/${lang}/${screen}/${screen==='app-sheet'?'?app=baridimob':''}`,{waitUntil:'networkidle'});
      if(screen==='app-sheet')await page.getByRole('dialog').waitFor();
      if(screen==='empty-state'){await page.locator('#mihwar-global-search').fill('mihwar-empty-state-no-match-9841');await page.locator('[data-empty]:not([hidden])').waitFor();}
      await settle(page);
      if(screen==='404')await page.locator('#mihwar-header-search').evaluate(el=>el.value='mihwar-empty-state-no-match-9841');
      const key=`${lang}/${screen}/${width}x${height}`,data=await measure(page);
      if(!data.styles.ownerLine)throw Error(`Gate B: owner line missing on ${key}`);
      if(['home','wilaya'].includes(screen)&&(!data.styles.zoomControls||!data.styles.zoomControl||data.geometry.zoomControlsInside!==true))throw Error(`Gate B/C: zoom control contract missing or out of bounds on ${key}`);
      contract[key]=data;
      captures.push({key,bytes:await page.screenshot({fullPage:true,animations:'disabled'})});
    }
    await page.close();
  }
}finally{await browser.close();server.close();}
await fs.mkdir(target,{recursive:false});
for(const capture of captures){const file=path.join(target,capture.key+'.png');await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,capture.bytes,{flag:'wx'});}
await fs.writeFile(path.join(target,'style-contract.json'),JSON.stringify(contract,null,2)+'\n',{flag:'wx'});
console.log(`${captures.length} baseline-v3 screenshots and Gate B/C contract frozen. Authority: docs/ADR-018.md.`);
