import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const sample=JSON.parse(readFileSync(new URL('../../content/apps.json',import.meta.url),'utf8'))[0] as {id:string};
test.use({serviceWorkers:'block'});
test('on-demand search cards append in batches of 48 and stop at the final result',async({page})=>{
  const card=await page.request.get(`/catalogue/fr/items/${sample.id}.json`);
  const {html}=await card.json();
  await page.route('**/pagefind/pagefind.js',route=>route.fulfill({contentType:'text/javascript',body:`export async function search(){return {results:Array.from({length:121},(_,i)=>({data:async()=>({url:'/fr/app/test-'+i+'/'})}))};}`}));
  await page.route('**/catalogue/fr/items/test-*.json',route=>route.fulfill({json:{html}}));
  await page.goto('/fr/apps/');
  const search=page.locator('#mihwar-global-search');
  await search.locator('xpath=ancestor::astro-island').evaluate(async el=>{if(el.hasAttribute('ssr'))await new Promise(resolve=>el.addEventListener('astro:hydrate',resolve,{once:true}));});
  await search.fill('test');
  await expect(page.locator('[data-results] article')).toHaveCount(48);
  await expect(page.locator('[data-result-count]')).toHaveText('121 applications');
  await page.locator('[data-load-more]').click();await expect(page.locator('[data-results] article')).toHaveCount(96);
  await page.locator('[data-load-more]').click();await expect(page.locator('[data-results] article')).toHaveCount(121);
  await expect(page.locator('[data-load-more]')).toBeHidden();
});
