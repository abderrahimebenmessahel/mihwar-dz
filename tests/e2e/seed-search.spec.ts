import {test,expect} from '@playwright/test';
const cases=[['بريدي','baridimob'],['barid','baridimob'],['موبيليس','mobilis'],['أوريدو','ooredoo'],['عدل','aadl'],['سكني','sakani'],['بروغرس','progres'],['ouedkniss','ouedkniss'],['jibayatic','jibayatic'],['جبايتيك','jibayatic'],['heetch','heetch']];
for(const prefix of ['','/fr'])test(`${prefix||'ar'}: Amendment 8 published search regressions`,async({page})=>{
  await page.goto(`${prefix}/apps/`);
  const input=page.locator('#mihwar-global-search');
  await input.locator('xpath=ancestor::astro-island').evaluate(async element=>{if(element.hasAttribute('ssr'))await new Promise(resolve=>element.addEventListener('astro:hydrate',resolve,{once:true}));});
  for(const [query,id] of cases){await input.fill(query);await expect(page.locator(`[data-results] [data-app="${id}"]`).first()).toBeVisible();}
});
test('Arkami renders the seed USSD code without an invented URL',async({page})=>{
  for(const prefix of ['','/fr']){await page.goto(`${prefix}/app/arkami/`);const code=page.locator('[data-channel="ussd"]');await expect(code).toContainText('*254#');await expect(code).not.toHaveAttribute('href',/./);}
});
