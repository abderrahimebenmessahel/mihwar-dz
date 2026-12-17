import {chromium} from '@playwright/test';
import {preview} from './browser-server.mjs';
const server=await preview(4330),browser=await chromium.launch();
try{const page=await browser.newPage({viewport:{width:412,height:823},serviceWorkers:'block'});await page.goto(server.origin+'/wilaya/31/');await page.evaluate(()=>document.fonts.ready);
console.log(await page.evaluate(()=>{const ctx=document.createElement('canvas').getContext('2d');return ['الجزائر','وهران','قسنطينة','سطيف','عنابة','ورقلة','آفلو','31 — وهران'].map(text=>Object.fromEntries(['text',...['IBM Plex Sans Arabic','Arial','Tahoma','Segoe UI']].map(font=>{if(font==='text')return [font,text];ctx.font=`600 11px "${font}"`;return [font,ctx.measureText(text).width];})));}));
}finally{await browser.close();server.close();}
