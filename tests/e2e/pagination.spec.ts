import {test,expect} from '@playwright/test';

const hydrate=async(page:import('@playwright/test').Page)=>{
  await page.locator('#mihwar-global-search').locator('xpath=ancestor::astro-island').evaluate(async element=>{
    if(element.hasAttribute('ssr'))await new Promise(resolve=>element.addEventListener('astro:hydrate',resolve,{once:true}));
  });
};

test('catalogue pages are numbered plain links with a self-canonical page and no append control',async({page})=>{
  await page.goto('/fr/apps/');
  await hydrate(page);
  await expect(page.locator('[data-results] article')).toHaveCount(24);
  const pagination=page.locator('[data-pagination]');
  const second=pagination.getByRole('link',{name:'2',exact:true});
  await expect(second).toHaveAttribute('href','/fr/apps/page/2/');
  await second.click();
  await expect(page).toHaveURL(/\/fr\/apps\/page\/2\/$/);
   await expect(page.locator('[data-results] article')).toHaveCount(24);
  await expect(page.locator('[data-pagination] [aria-current="page"]')).toHaveText('2');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href',/\/fr\/apps\/page\/2\/$/);
  await expect(page.locator('link[rel="prev"]')).toHaveAttribute('href',/\/fr\/apps\/page\/1\/$/);
  await expect(page.locator('[data-load-more]')).toHaveCount(0);
  await expect(page.getByText('Afficher plus',{exact:true})).toHaveCount(0);
});

test('search returns ranked matching records and supports arrow-key result navigation',async({page})=>{
  await page.goto('/fr/apps/');
  await hydrate(page);
  const input=page.locator('#mihwar-global-search');
  await input.fill('cnas');
   const cnas=page.locator('[data-results] article [data-app="cnas"]');
  await expect(cnas.first()).toBeVisible({timeout:10000});
  await input.press('ArrowDown');
  await expect(page.locator('[data-results] article > a[data-app]').first()).toBeFocused();
  await expect(page.locator('[data-search-pagination]')).toHaveCount(0);
});

test('production search uses lazy shards, Arabic in French, fuzzy deletions and AND terms',async({page})=>{
  const shards:string[]=[];
  page.on('request',request=>{if(/\/search-index\/(?!manifest)/.test(request.url()))shards.push(request.url());});
  await page.goto('/fr/apps/page/2/');await hydrate(page);
  const searchProps=await page.locator('astro-island[component-url*="SearchIsland"]').evaluateAll(elements=>elements.map(element=>JSON.parse(element.getAttribute('props')??'{}')));
  expect(searchProps).toHaveLength(2);
  for(const props of searchProps)expect(props).not.toHaveProperty('apps');
  expect(shards).toHaveLength(0);
  const input=page.locator('#mihwar-global-search'),cards=page.locator('[data-results] article');
   for(const query of ['cnas','سيانس','cnaxs','cnas sociale']){
    await input.fill(query);
    await expect.poll(()=>new URL(page.url()).searchParams.get('q')).toBe(query);
     await expect(page.locator('[data-results] [data-app="cnas"]').first()).toBeVisible();
    await expect(page.locator('[data-results]')).not.toHaveAttribute('aria-busy','true');
  }
  expect(shards.length).toBeGreaterThan(0);
  const matched=await page.locator('[data-results] [data-app]').evaluateAll(elements=>elements.map(element=>element.getAttribute('data-app')));
   expect(matched).toContain('cnas');
  await input.fill('oran');await expect.poll(()=>new URL(page.url()).searchParams.get('q')).toBe('oran');await expect(cards).toHaveCount(24);
  await expect(page.locator('[data-search-pagination]')).toBeVisible();
  const latin=await page.locator('[data-results] [data-app]').evaluateAll(elements=>elements.map(element=>element.getAttribute('data-app')));
  await input.fill('وهران');await expect.poll(()=>new URL(page.url()).searchParams.get('q')).toBe('وهران');await expect(cards).toHaveCount(24);
  await expect(page.locator('[data-results]')).not.toHaveAttribute('aria-busy','true');
  const arabic=await page.locator('[data-results] [data-app]').evaluateAll(elements=>elements.map(element=>element.getAttribute('data-app')));
  expect(arabic).toEqual(latin);
  await input.fill('missing-984751');await expect(page.locator('[data-empty]')).toBeVisible();
   await input.fill('');await expect(cards).toHaveCount(24);
  await expect(page).toHaveURL(/\/fr\/apps\/page\/2\/$/);
  await expect(page.locator('[data-pagination]')).toBeVisible();
});

test('numbered pagination remains usable without JavaScript in both languages',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  try{for(const prefix of ['','/fr']){
    await page.goto(`http://127.0.0.1:4325${prefix}/apps/page/1/`);
    await page.locator('[data-pagination]').getByRole('link',{name:'2',exact:true}).click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/apps/page/2/$`));
     await expect(page.locator('[data-results] article')).toHaveCount(24);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  }}finally{await context.close();}
});
