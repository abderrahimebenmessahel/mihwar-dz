import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const apps=JSON.parse(readFileSync(new URL('../../content/apps.json',import.meta.url),'utf8'));
for(const prefix of ['','/fr'])test(`offline ${prefix||'ar'}`,async({page,context})=>{
  await page.goto(`${prefix}/`);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));});
  await page.goto(`${prefix}/wilaya/31/`);
  await page.goto(`${prefix}/app/cnas-elhanaa/`);
  await context.setOffline(true);
  await page.goto(`${prefix}/wilaya/31/`);await expect(page.locator('[data-results] article')).toHaveCount(Math.min(apps.length,48));
  await page.goto(`${prefix}/app/cnas-elhanaa/`);await expect(page.locator('h1')).toContainText(prefix?'El Hanaa':'الهناء');
  await page.goto(`${prefix}/wilaya/69/`);await expect(page.locator('main')).toContainText(prefix?'hors connexion':'غير متصل');
  await page.goto(`${prefix}/apps/`);await expect(page.locator('[data-results] article')).toHaveCount(Math.min(apps.length,48));
});
