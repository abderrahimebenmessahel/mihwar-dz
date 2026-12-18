import fs from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {preview} from './browser-server.mjs';
import {measure,originalScreen,settle,screens,viewports} from './visual-contract.mjs';
const freeze=process.argv.includes('--freeze-original');
const production=process.argv.includes('--production');
const target=process.argv.includes('--preflight')?'artifacts/baseline-v2-preflight/style-contract.json':'design/baseline-v2/style-contract.json';
if(freeze){try{await fs.access(target);throw Error('Contract already frozen; refusing overwrite');}catch(e){if(e.code!=='ENOENT')throw e;}}
const expected=freeze?{}:JSON.parse(await fs.readFile(target,'utf8'));
const server=freeze?null:await preview(production?4333:4323);const browser=await chromium.launch();const rows=[];const mismatches=[];
try{for(const lang of ['ar','fr'])for(const [width,height] of viewports){const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
  for(const screen of screens){const key=`${lang}/${screen}/${width}x${height}`;
    if(freeze)await originalScreen(page,process.env.MIHWAR_ORIGINAL_URL||'http://127.0.0.1:3000',lang,screen);
    else{const route={home:'',wilaya:'wilaya/31/','all-apps':'apps/','app-sheet':'?app=baridimob','empty-state':'apps/?q=mihwar-empty-state-no-match-9841','404':'404/'}[screen];await page.goto(production?`${server.origin}/${lang==='fr'?'fr/':''}${route}`:`${server.origin}/__fixture/${lang}/${screen}/${screen==='app-sheet'?'?app=baridimob':''}`,{waitUntil:'networkidle'});if(screen==='empty-state'||screen==='404'){const input=page.locator('#mihwar-global-search');if(await input.count())await input.fill('mihwar-empty-state-no-match-9841');}await settle(page);}
    const actual=await measure(page);if(freeze){expected[key]=actual;continue;}
    // BaridiMob is store-only. Exercise the same secondary web CTA on the
    // verified payment product, whose second language channel is secondary.
    if(production&&screen==='app-sheet'&&expected[key].styles.channelWeb&&!actual.styles.channelWeb){
      const web=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
      await web.goto(`${server.origin}/${lang==='fr'?'fr/':''}?app=at-payment`,{waitUntil:'networkidle'});
      await web.getByRole('dialog').waitFor();await settle(web);
      actual.styles.channelWeb=await web.locator('.sheet-panel-enter [data-channel="web"]').nth(1).evaluate((el,keys)=>{const c=getComputedStyle(el);return Object.fromEntries(keys.map(p=>[p,c[p]]));},Object.keys(expected[key].styles.channelWeb));
      await web.close();
    }
    const expectedStyles={...expected[key].styles};
    for(const [component,styles] of Object.entries(expectedStyles))for(const [property,value] of Object.entries(styles))if(actual.styles[component]?.[property]!==value)mismatches.push({gate:'B',key,component,property,expected:value,actual:actual.styles[component]?.[property]});
    const a=actual.geometry,e=expected[key].geometry;if(!production){for(const part of ['hero','card','columns'])if(e[part]!==null&&(a[part]===null||Math.abs(a[part]-e[part])>(part==='columns'?0:2)))mismatches.push({gate:'C',key,part,expected:e[part],actual:a[part]});
    if(e.map)for(const part of ['x','y','width','height'])if(!a.map||Math.abs(a.map[part]-e.map[part])>2)mismatches.push({gate:'C',key,part:`map.${part}`,expected:e.map[part],actual:a.map?.[part]});}
    rows.push({key,...actual});
  }await page.close();}
}finally{await browser.close();server?.close();}
if(freeze)await fs.writeFile(target,JSON.stringify(expected,null,2)+'\n',{flag:'wx'});
else{await fs.mkdir('design/diff',{recursive:true});await fs.writeFile(`design/diff/contracts${production?'-production':''}.json`,JSON.stringify({rows,mismatches},null,2));console.table(mismatches);console.log(`B: ${mismatches.filter(m=>m.gate==='B').length} style mismatches; C: ${mismatches.filter(m=>m.gate==='C').length} geometry mismatches`);if(mismatches.length)process.exitCode=1;}
