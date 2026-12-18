import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {preview} from './browser-server.mjs';
import {measure,settle,screens,viewports} from './visual-contract.mjs';
const target=process.argv.includes('--preflight')?'artifacts/baseline-v2-preflight':'design/baseline-v2';
if(!process.argv.includes('--preflight')){try{await fs.access(target);throw Error('Owner-authorised baseline already exists. No overwrite is permitted.');}catch(e){if(e.code!=='ENOENT')throw e;}}
const server=await preview(4343),browser=await chromium.launch(),captures=[],contract={};
try{for(const lang of ['ar','fr'])for(const [width,height] of viewports){const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'});
  for(const screen of screens){await page.goto(`${server.origin}/__fixture/${lang}/${screen}/${screen==='app-sheet'?'?app=baridimob':''}`,{waitUntil:'networkidle'});if(screen==='app-sheet')await page.getByRole('dialog').waitFor();if(screen==='empty-state'){await page.locator('#mihwar-global-search').fill('mihwar-empty-state-no-match-9841');await page.locator('[data-empty]:not([hidden])').waitFor();}await settle(page);if(screen==='404')await page.locator('#mihwar-header-search').evaluate(el=>el.value='mihwar-empty-state-no-match-9841');
    const key=`${lang}/${screen}/${width}x${height}`,data=await measure(page);contract[key]=data;
    if(data.styles.cardIcon&&(data.styles.cardIcon.width!=='40px'||data.styles.cardIcon.height!=='40px'))throw Error('Card icon geometry');
    if(screen==='app-sheet'&&(data.styles.sheetIcon.width!=='56px'||data.styles.sheetIcon.height!=='56px'))throw Error('Sheet icon geometry');
    captures.push({key,bytes:await page.screenshot({fullPage:true,animations:'disabled'})});
  }await page.close();}
}finally{await browser.close();server.close();}
await fs.mkdir(target,{recursive:true});for(const c of captures){const file=path.join(target,c.key+'.png');await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,c.bytes,{flag:process.argv.includes('--preflight')?'w':'wx'});}
await fs.writeFile(path.join(target,'style-contract.json'),JSON.stringify(contract,null,2)+'\n',{flag:process.argv.includes('--preflight')?'w':'wx'});
console.log(`${captures.length} captures written to ${target}. Authority: docs/ADR-017.md.`);
