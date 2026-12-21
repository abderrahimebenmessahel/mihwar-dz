import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import {chromium} from '@playwright/test';
import {preview} from './browser-server.mjs';
import {measure,originalScreen,settle,screens,viewports,channelSamples} from './visual-contract.mjs';
const freeze=process.argv.includes('--freeze-original');
const production=process.argv.includes('--production');
const apps=JSON.parse(fsSync.readFileSync('content/apps.json','utf8'));
const productionSheet=apps.find(app=>app.channels.some(channel=>channel.kind==='web'))??apps[0];
const target=process.argv.includes('--preflight')?'artifacts/baseline-v3-preflight/style-contract.json':'design/baseline-v3/style-contract.json';
if(freeze){try{await fs.access(target);throw Error('Contract already frozen; refusing overwrite');}catch(e){if(e.code!=='ENOENT')throw e;}}
const expected=freeze?{}:JSON.parse(await fs.readFile(target,'utf8'));
const previous=freeze?{}:JSON.parse(await fs.readFile('design/baseline-v2/style-contract.json','utf8'));
const server=freeze?null:await preview(production?4333:4323);const browser=await chromium.launch();const rows=[];const mismatches=[];
try{for(const lang of ['ar','fr'])for(const [width,height] of viewports){const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
  for(const screen of screens){const key=`${lang}/${screen}/${width}x${height}`;
    if(freeze)await originalScreen(page,process.env.MIHWAR_ORIGINAL_URL||'http://127.0.0.1:3000',lang,screen);
    else{const route={home:'',wilaya:'wilaya/31/','all-apps':'apps/','app-sheet':`?app=${productionSheet.id}`,'empty-state':'apps/?q=mihwar-empty-state-no-match-9841','404':'404/'}[screen];await page.goto(production?`${server.origin}/${lang==='fr'?'fr/':''}${route}`:`${server.origin}/__fixture/${lang}/${screen}/${screen==='app-sheet'?'?app=baridimob':''}`,{waitUntil:'networkidle'});if(screen==='empty-state'||screen==='404'){const input=page.locator('#mihwar-global-search');if(await input.count())await input.fill('mihwar-empty-state-no-match-9841');}await settle(page);}
    const actual=await measure(page);if(freeze){expected[key]=actual;continue;}
    const expectedStyles={...expected[key].styles};
     if(production&&screen==='app-sheet'){
        // Compare actual channel roles against frozen primary/secondary styles.
        // Some catalogues have only secondary iOS channels; still measure those.
        const primaryStyle=expected[key].styles.channelAndroid;
        for(const [component,kind] of [['channelWeb','web'],['channelAndroid','android'],['channelIos','ios']]){
          const {primary:sample,secondary}=channelSamples(apps,kind);
          if(!sample&&!secondary)continue;
          const channelPage=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
          await channelPage.goto(`${server.origin}/${lang==='fr'?'fr/':''}?app=${(sample??secondary).id}`,{waitUntil:'networkidle'});
          await channelPage.getByRole('dialog').waitFor();await settle(channelPage);
          actual.styles[component]=await channelPage.locator(`.sheet-panel-enter [data-channel="${kind}"]`).evaluate((el,keys)=>{const c=getComputedStyle(el);return Object.fromEntries(keys.map(p=>[p,c[p]]));},Object.keys(primaryStyle));
          expectedStyles[component]=sample?primaryStyle:expected[key].styles.channelWeb;
          await channelPage.close();
          if(secondary){
           const secondaryPage=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});
           await secondaryPage.goto(`${server.origin}/${lang==='fr'?'fr/':''}?app=${secondary.id}`,{waitUntil:'networkidle'});
           await secondaryPage.getByRole('dialog').waitFor();await settle(secondaryPage);
           const reference=expected[key].styles.channelWeb,secondaryComponent=`${component}Secondary`;
           actual.styles[secondaryComponent]=await secondaryPage.locator(`.sheet-panel-enter [data-channel="${kind}"]`).evaluate((el,keys)=>{const c=getComputedStyle(el);return Object.fromEntries(keys.map(p=>[p,c[p]]));},Object.keys(reference));
           expectedStyles[secondaryComponent]=reference;
           await secondaryPage.close();
         }
       }
     }
     for(const [component,styles] of Object.entries(expectedStyles))for(const [property,value] of Object.entries(styles))if(actual.styles[component]?.[property]!==value)mismatches.push({gate:'B',key,component,property,expected:value,actual:actual.styles[component]?.[property]});
     if(!actual.styles.ownerLine)mismatches.push({gate:'B',key,component:'ownerLine',property:'presence',expected:'one styled owner line',actual:'missing'});
     if(expectedStyles.zoomControls&&(!actual.styles.zoomControls||!actual.styles.zoomControl))mismatches.push({gate:'B',key,component:'zoomControls',property:'presence',expected:'controls and zoom button',actual:'missing'});
     const a=actual.geometry,e=expected[key].geometry;if(!production){for(const part of ['hero','card','columns'])if(e[part]!==null&&(a[part]===null||Math.abs(a[part]-e[part])>(part==='columns'?0:2)))mismatches.push({gate:'C',key,part,expected:e[part],actual:a[part]});
     if(e.map)for(const part of ['x','y','width','height'])if(!a.map||Math.abs(a.map[part]-e.map[part])>2)mismatches.push({gate:'C',key,part:`map.${part}`,expected:e.map[part],actual:a.map?.[part]});
     if(e.zoomContainer){for(const part of ['x','y','width','height'])if(!a.zoomContainer||Math.abs(a.zoomContainer[part]-e.zoomContainer[part])>2)mismatches.push({gate:'C',key,part:`zoomContainer.${part}`,expected:e.zoomContainer[part],actual:a.zoomContainer?.[part]});if(a.zoomControlsInside!==true)mismatches.push({gate:'C',key,part:'zoomControlsInside',expected:true,actual:a.zoomControlsInside});}
     const prior=previous[key]?.geometry?.map;if(prior&&a.map)for(const part of ['x','y','width','height'])if(Math.abs(a.map[part]-prior[part])>2)mismatches.push({gate:'C',key,part:`mapSizeFromV2.${part}`,expected:prior[part],actual:a.map[part]});}
    rows.push({key,...actual});
  }await page.close();}
}finally{await browser.close();server?.close();}
if(freeze)await fs.writeFile(target,JSON.stringify(expected,null,2)+'\n',{flag:'wx'});
else{await fs.mkdir('design/diff',{recursive:true});await fs.writeFile(`design/diff/contracts${production?'-production':''}.json`,JSON.stringify({rows,mismatches},null,2));console.table(mismatches);console.log(`B: ${mismatches.filter(m=>m.gate==='B').length} style mismatches; C: ${mismatches.filter(m=>m.gate==='C').length} geometry mismatches`);if(mismatches.length)process.exitCode=1;}
