// Supplemental original-export variant contract. The BaridiMob fixture has a
// download CTA; production has only its authorized web URL. Compare like variants.
import fs from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {originalScreen,measure,settle,viewports} from './visual-contract.mjs';
const file='design/fixtures/web-button-contract.json';
try{await fs.access(file);throw Error('Web button contract already frozen');}catch(e){if(e.code!=='ENOENT')throw e;}
const browser=await chromium.launch();const rows={};
try{for(const lang of ['ar','fr'])for(const [width,height] of viewports){
 const page=await browser.newPage({viewport:{width,height}});
 await originalScreen(page,process.env.MIHWAR_ORIGINAL_URL||'http://127.0.0.1:3000',lang,'all-apps');
 await page.locator('main').getByRole('button').filter({hasText:/ECCP/}).first().click();
 await page.getByRole('dialog').waitFor();await settle(page);
 rows[`${lang}/${width}x${height}`]={source:'original-export/eccp/web-only-primary',styles:(await measure(page)).styles.button};
 await page.close();
}}finally{await browser.close();}
await fs.writeFile(file,JSON.stringify(rows,null,2)+'\n',{flag:'wx'});
