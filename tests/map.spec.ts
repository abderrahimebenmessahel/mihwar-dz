import { test, expect } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import fs from 'node:fs';
test('all map links can receive keyboard focus and have list equivalents', async ({ page }) => {
  await page.goto('/wilayas/'); const links = page.locator('.wilaya-map a');
  await expect(links).toHaveCount(69); await expect(page.locator('.wilaya-map path')).toHaveCount(69);
  await links.first().focus();
  for (let i = 0; i < 69; i++) { await expect(links.nth(i)).toBeFocused(); expect(await links.nth(i).getAttribute('aria-label')).toMatch(/[\u0600-\u06ff]/); if (i < 68) await page.keyboard.press('Tab'); }
  await page.keyboard.press('Enter'); await expect(page).toHaveURL(/\/wilayas\/69\/$/);
});
test('home poster keeps 69 destinations and defers WebGL until requested', async ({ page }) => {
  const sceneRequests:string[]=[];
  page.on('request',r=>{if(/map-scene.*\.js/.test(r.url()))sceneRequests.push(r.url());});
  await page.goto('/');
  await expect(page.locator('.hero-map .wilaya-map a')).toHaveCount(69);
  expect(sceneRequests).toHaveLength(0);
  await page.locator('.hero-map .wilaya-map a').first().focus();
  await expect.poll(()=>sceneRequests.length).toBeGreaterThan(0);
  await expect(page.locator('.hero-map .map-stage')).toHaveAttribute('data-webgl',/ready|fallback/);
  await page.keyboard.press('Enter');await expect(page).toHaveURL(/\/wilayas\/01\/$/);
});
test('home first-load JS stays below 150KB gzip and reduced motion is respected', async ({ page }) => {
  const bodies: Promise<Buffer>[] = []; page.on('response', r => { if (r.request().resourceType() === 'script') bodies.push(r.body()); });
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/'); await page.waitForLoadState('networkidle');
  const inline = await page.locator('script:not([src])').allTextContents();
  const workerBytes = fs.readdirSync('dist').filter(name => name === 'sw.js' || name === 'cache-cleanup.js' || /^workbox-.*\.js$/.test(name)).reduce((sum, name) => sum + gzipSync(fs.readFileSync(`dist/${name}`)).length, 0);
  const size = (await Promise.all(bodies)).reduce((sum, b) => sum + gzipSync(b).length, 0) + inline.reduce((sum, code) => sum + gzipSync(Buffer.from(code)).length, 0) + workerBytes;
  expect(size).toBeLessThanOrEqual(150 * 1024);
  fs.mkdirSync('artifacts', { recursive: true }); fs.writeFileSync('artifacts/home-js.json', JSON.stringify({ gzipBytes: size, includes: 'external and inline page scripts plus all initial service-worker scripts' }, null, 2));
  await expect(page.locator('.wilaya-map path').first()).toHaveCSS('transition-duration', '0s');
});
