import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import type {App} from '../../src/types/mihwar';
import {compareProducts,compareWilayaProducts,isMobileApp} from '../../src/lib/product-order.mjs';
const APPS=JSON.parse(readFileSync(new URL('../../content/apps.json',import.meta.url),'utf8')) as App[];
const hydrate=async(page:Page)=>page.locator('#mihwar-global-search').locator('xpath=ancestor::astro-island').evaluate(async element=>{if(element.hasAttribute('ssr'))await new Promise(resolve=>element.addEventListener('astro:hydrate',resolve,{once:true}));});
const resultIds=(page:Page)=>page.locator('[data-results] article > a[data-app]').evaluateAll(elements=>elements.map(element=>element.getAttribute('data-app')!));
const assertSorted=(ids:string[],code:number|null=null)=>{const products=ids.map(id=>APPS.find(app=>app.id===id)!);expect(products.every(Boolean)).toBe(true);for(let index=1;index<products.length;index++)expect(code===null?compareProducts(products[index-1],products[index]):compareWilayaProducts(products[index-1],products[index],code)).toBeLessThanOrEqual(0);};

for(const [lang,prefix] of [['ar',''],['fr','/fr']]){
  test(`${lang}: catalogue pages and home row are mobile-first`,async({page})=>{
    await page.goto(`${prefix}/apps/`);await hydrate(page);
    const ids=await resultIds(page);assertSorted(ids);expect(isMobileApp(APPS.find(app=>app.id===ids[0])!)).toBe(true);
    await page.goto(`${prefix}/apps/page/${Math.ceil(APPS.length/24)}/`);const last=await resultIds(page);assertSorted(last);expect(last.some(id=>!isMobileApp(APPS.find(app=>app.id===id)!))).toBe(true);
    await page.goto(`${prefix}/`);const home=await page.locator('main a[data-app]').first().getAttribute('data-app');expect(isMobileApp(APPS.find(app=>app.id===home)!)).toBe(true);
  });
  test(`${lang}: Oran local group follows the seed comparator before national products`,async({page})=>{
    await page.goto(`${prefix}/wilaya/31/`);await hydrate(page);
    const ids=await resultIds(page);expect(ids.slice(0,3)).toEqual(['heetch','indrive','seormob']);assertSorted(ids,31);
    expect(ids.indexOf('yassir')).toBeGreaterThan(ids.indexOf('seormob'));
  });
  test(`${lang}: searches and category filters use the same mobile-first order`,async({page})=>{
    for(const route of [`${prefix}/search/?q=oran`,`${prefix}/apps/?category=money`,`${prefix}/wilaya/31/?q=oran`]){
      await page.goto(route);await hydrate(page);
      await expect(page.locator('[data-results]')).toHaveAttribute('data-filtered','true');
      await expect(page.locator('[data-results]')).not.toHaveAttribute('aria-busy','true');
      const ids=await resultIds(page);expect(ids.length).toBeGreaterThan(0);assertSorted(ids,route.includes('/wilaya/')?31:null);
    }
  });
  test(`${lang}: BaridiMob sheet and card put stores before the outlined website`,async({page})=>{
    await page.goto(`${prefix}/apps/`);await hydrate(page);
    const card=page.locator('[data-results] article').filter({has:page.locator('a[data-app="baridimob"]')});
    await expect(card.locator('a[data-channel]')).toHaveAttribute('data-channel','android');
    await expect(card.locator('[data-channel-glyphs] > span').first()).toHaveAttribute('title',/.+/);
    const glyphs=await card.locator('[data-channel-glyphs] .sr-only').allTextContents();expect(glyphs).toEqual(lang==='ar'?['أندرويد','آيفون','ويب']:['Android','iOS','Web']);
    await page.locator('astro-island[component-export="default"][component-url*="SheetIsland"]').evaluate(async element=>{if(element.hasAttribute('ssr'))await new Promise(resolve=>element.addEventListener('astro:hydrate',resolve,{once:true}));});
    await card.locator('a[data-app]').first().click();const sheet=page.getByRole('dialog');await expect(sheet).toBeVisible();
    expect(await sheet.locator('[data-channel]').evaluateAll(elements=>elements.map(element=>element.getAttribute('data-channel')))).toEqual(['android','ios','web']);
    await expect(sheet.locator('[data-channel="android"]')).toHaveClass(/bg-\[image:var\(--gradient-cta\)\]/);
    await expect(sheet.locator('[data-channel="web"]')).not.toHaveClass(/bg-\[image:var\(--gradient-cta\)\]/);
    await expect(sheet.locator('[data-channel="web"]')).toHaveClass(/border-\[var\(--border-subtle\)\]/);
  });
  test(`${lang}: Jibayatic web-only sheet retains a single filled website action`,async({page})=>{
    await page.goto(`${prefix}/apps/?app=jibayatic`);const sheet=page.getByRole('dialog');await expect(sheet).toBeVisible();
    await expect(sheet.locator('[data-channel]')).toHaveCount(1);await expect(sheet.locator('[data-channel]')).toHaveAttribute('data-channel','web');
    await expect(sheet.locator('[data-channel]')).toHaveClass(/bg-\[image:var\(--gradient-cta\)\]/);
  });
}
