import { test,expect } from '@playwright/test';
import {readFileSync,existsSync} from 'node:fs';
import type {App} from '../../src/types/mihwar';
const apps=JSON.parse(readFileSync(new URL('../../content/apps.json',import.meta.url),'utf8')) as App[];
const sample=apps.find(app=>app.id==='at-payment')??apps.find(app=>app.channels.some(channel=>channel.kind==='web'))??apps[0];
for(const [lang,prefix] of [['ar',''],['fr','/fr']]) {
  test(`${lang}: search, sheet history and keyboard`,async({page})=>{
    await page.goto(`${prefix}/apps/`);
    await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
    const search=page.locator('#mihwar-global-search');
    await search.locator('xpath=ancestor::astro-island').evaluate(async el=>{if(!el.hasAttribute('ssr'))return;await new Promise(resolve=>el.addEventListener('astro:hydrate',resolve,{once:true}));});
    await search.fill(sample.nameFr);
    await expect.poll(()=>new URL(page.url()).searchParams.get('q')).toBe(sample.nameFr);
     await expect(page.locator('[data-results] article:visible').first()).toBeVisible();
    await search.press('ArrowDown');
    const link=page.locator('[data-results] a[data-app]').first();await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    const first=page.getByRole('dialog').locator('a').first();await expect(first).toBeFocused();
    await first.press('Shift+Tab');await expect(page.getByRole('dialog').locator('a').last()).toBeFocused();
    await link.evaluate(element=>element.replaceWith(element.cloneNode(true)));
    await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await expect(link).toBeFocused();
    await link.click();await expect(page.getByRole('dialog')).toBeVisible();
    await page.goBack();await expect(page.getByRole('dialog')).toHaveCount(0);
    await search.fill('unmatched-9841');await expect(page.locator('[data-empty]')).toBeVisible();
  });
  test(`${lang}: map list and arrow navigation`,async({page})=>{
    await page.goto(`${prefix}/`);
    const map=page.locator('[data-wilaya-code="1"]');await map.scrollIntoViewIfNeeded();
    await map.locator('xpath=ancestor::astro-island').evaluate(async el=>{if(!el.hasAttribute('ssr'))return;await new Promise(resolve=>el.addEventListener('astro:hydrate',resolve,{once:true}));});
    await map.focus();await map.press('ArrowRight');await expect(page.locator('[data-wilaya-code="2"]')).toBeFocused();
    await page.locator('[data-wilaya-list] summary').click();
    await expect(page.locator('[data-wilaya-list] a')).toHaveCount(69);
    await page.locator('#wilaya-list-filter').fill('oran');
    await expect(page.locator('[data-wilaya-list] a')).toHaveCount(1);
    await page.locator('[data-wilaya-list] a').click();await expect(page).toHaveURL(new RegExp(`${prefix}/wilaya/31/`));
  });
  test(`${lang}: catalogue and map work without JavaScript`,async({browser})=>{
    const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
    await page.goto(`http://127.0.0.1:4325${prefix}/`);await page.locator('[data-wilaya-list] summary').click();
    await expect(page.locator('[data-wilaya-list] a')).toHaveCount(69);await page.locator('[data-wilaya-list] a[href$="/31/"]').click();
     await expect(page.locator('[data-results] article')).toHaveCount(Math.min(apps.length,24));
    const firstResult=page.locator('[data-results] a[data-app]').first(),firstId=await firstResult.getAttribute('data-app'),firstApp=apps.find(app=>app.id===firstId);
    expect(firstApp).toBeTruthy();
     await firstResult.click();await expect(page).toHaveURL(new RegExp(`/app/${firstId}/`));
     const firstChannel=firstApp!.channels.find(channel=>channel.primary);expect(firstChannel?.kind).not.toBe('ussd');
      await expect(page.locator(`a[data-link-tier="service"][data-channel="${firstChannel!.kind}"]`)).toHaveAttribute('href',(firstChannel as {url:string}).url);
    await page.goto(`http://127.0.0.1:4325${prefix}/apps/?q=CNAS`);
     await expect(page.locator('[data-results] article')).toHaveCount(Math.min(apps.length,24));
    const notice=page.locator('noscript p');
    await expect(notice).toBeVisible();
     await expect(notice).toContainText('24');
    await context.close();
  });
}
test('published product pages, fixture isolation and postal redirect',async({page})=>{
  const slugs=[...new Set(['cnas-elhanaa',sample.id].filter(id=>apps.some(app=>app.id===id)))];
  const redirectText=existsSync('dist/_redirects')?readFileSync('dist/_redirects','utf8'):'';
  for(const prefix of ['','/fr']){
    for(const slug of slugs){
      const response=await page.goto(`${prefix}/app/${slug}/`);expect(response?.status()).toBe(200);
    }
    // Astro preview does not apply Pages' _redirects. The Pages emulator gate
    // verifies the actual HTTP 301 response and destination in both locales.
    if(apps.some(app=>app.id==='baridimob'))expect(redirectText).toContain(`${prefix}/app/baridiweb/ ${prefix}/app/baridimob/ 301`);
    else expect(redirectText).not.toContain(`${prefix}/app/baridiweb/`);
  }
  await page.goto('/__fixture/ar/home/');await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex,nofollow');
  const sitemap=await page.request.get('/sitemap.xml');expect(await sitemap.text()).not.toContain('__fixture');
});
