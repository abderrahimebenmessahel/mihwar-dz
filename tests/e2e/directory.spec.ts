import { test,expect } from '@playwright/test';
import {readFileSync} from 'node:fs';
const apps=JSON.parse(readFileSync(new URL('../../content/apps.json',import.meta.url),'utf8'));
for(const [lang,prefix] of [['ar',''],['fr','/fr']]) {
  test(`${lang}: search, sheet history and keyboard`,async({page})=>{
    await page.goto(`${prefix}/apps/`);
    await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
    const search=page.locator('#mihwar-global-search');
    await search.locator('xpath=ancestor::astro-island').evaluate(async el=>{if(!el.hasAttribute('ssr'))return;await new Promise(resolve=>el.addEventListener('astro:hydrate',resolve,{once:true}));});
    await search.fill('CNAS');
    await expect(page.locator('[data-results] article:visible')).toHaveCount(3);
    await search.press('ArrowDown');
    const link=page.locator('[data-results] a[data-app]').first();await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    const first=page.getByRole('dialog').locator('a').first();await expect(first).toBeFocused();
    await first.press('Shift+Tab');await expect(page.getByRole('dialog').locator('a').last()).toBeFocused();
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
    await expect(page.locator('[data-results] article')).toHaveCount(Math.min(apps.length,48));
    await page.locator('a[data-app="cnas-elhanaa"]').first().click();await expect(page).toHaveURL(/\/app\/cnas-elhanaa\//);
    await expect(page.locator('a[data-link-tier="service"]')).toHaveAttribute('href',/elhanaa\.cnas\.dz/);
    await page.goto(`http://127.0.0.1:4325${prefix}/apps/?q=CNAS`);
    await expect(page.locator('[data-results] article')).toHaveCount(Math.min(apps.length,48));
    const notice=page.locator('noscript p');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('48');
    await context.close();
  });
}
test('published product pages, fixture isolation and postal redirect',async({page})=>{
  for(const prefix of ['','/fr']){
    for(const slug of ['cnas-elhanaa','baridimob']){
      const response=await page.goto(`${prefix}/app/${slug}/`);expect(response?.status()).toBe(200);
    }
    // Astro preview does not apply Pages' _redirects. The Pages emulator gate
    // verifies the actual HTTP 301 response and destination in both locales.
    expect(readFileSync('dist/_redirects','utf8')).toContain(`${prefix}/app/baridiweb/ ${prefix}/app/baridimob/ 301`);
  }
  await page.goto('/__fixture/ar/home/');await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex,nofollow');
  const sitemap=await page.request.get('/sitemap.xml');expect(await sitemap.text()).not.toContain('__fixture');
});
