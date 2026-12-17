import {test,expect} from '@playwright/test';
for(const prefix of ['','/fr'])test(`offline ${prefix||'ar'}`,async({page,context})=>{
  await page.goto(`${prefix}/`);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));});
  await page.goto(`${prefix}/wilaya/31/`);
  await page.goto(`${prefix}/app/cnas/`);
  await context.setOffline(true);
  await page.goto(`${prefix}/wilaya/31/`);await expect(page.locator('[data-results] article')).toHaveCount(12);
  await page.goto(`${prefix}/app/cnas/`);await expect(page.locator('h1')).toContainText(prefix?'CNAS':'الصندوق');
  await page.goto(`${prefix}/wilaya/69/`);await expect(page.locator('main')).toContainText(prefix?'hors connexion':'غير متصل');
  await page.goto(`${prefix}/apps/`);await expect(page.locator('[data-results] article')).toHaveCount(12);
});
