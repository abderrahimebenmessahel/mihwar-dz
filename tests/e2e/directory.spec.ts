import { test,expect } from '@playwright/test';
for(const [lang,prefix] of [['ar',''],['fr','/fr']]) {
  test(`${lang}: search, sheet history and keyboard`,async({page})=>{
    await page.goto(`${prefix}/apps/`);
    await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
    const search=page.locator('#mihwar-global-search');
    await search.locator('xpath=ancestor::astro-island').evaluate(async el=>{if(!el.hasAttribute('ssr'))return;await new Promise(resolve=>el.addEventListener('astro:hydrate',resolve,{once:true}));});
    await search.fill('CNAS');
    await expect(page.locator('[data-results] article:visible')).toHaveCount(3);
    await search.press('ArrowDown');
    const link=page.locator('a[data-app="cnas"]').first();await expect(link).toBeFocused();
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
    await page.locator('astro-island[component-export="default"][client="visible-idle"]').evaluate(async el=>{if(!el.hasAttribute('ssr'))return;await new Promise(resolve=>el.addEventListener('astro:hydrate',resolve,{once:true}));});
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
    await expect(page.locator('[data-results] article')).toHaveCount(12);
    await page.locator('a[data-app="cnas"]').first().click();await expect(page).toHaveURL(/\/app\/cnas\//);
    await expect(page.locator('a[data-link-tier="service"]')).toHaveAttribute('href',/cnas\.dz/);
    await context.close();
  });
}
