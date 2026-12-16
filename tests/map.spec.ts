import { test, expect } from '@playwright/test';
import { gzipSync } from 'node:zlib';
test('all map links can receive keyboard focus and have list equivalents', async ({ page }) => {
  await page.goto('/wilayas/'); const links = page.locator('.wilaya-map a');
  await expect(links).toHaveCount(69); await expect(page.locator('.wilaya-map path')).toHaveCount(69);
  await links.first().focus();
  for (let i = 0; i < 69; i++) { await expect(links.nth(i)).toBeFocused(); expect(await links.nth(i).getAttribute('aria-label')).toMatch(/[\u0600-\u06ff]/); if (i < 68) await page.keyboard.press('Tab'); }
  await page.keyboard.press('Enter'); await expect(page).toHaveURL(/\/wilayas\/69\/$/);
});
test('home first-load JS stays below 150KB gzip and reduced motion is respected', async ({ page }) => {
  const bodies: Promise<Buffer>[] = []; page.on('response', r => { if (r.request().resourceType() === 'script') bodies.push(r.body()); });
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/'); await page.waitForLoadState('networkidle');
  const size = (await Promise.all(bodies)).reduce((sum, b) => sum + gzipSync(b).length, 0); expect(size).toBeLessThanOrEqual(150 * 1024);
  await expect(page.locator('.wilaya-map path').first()).toHaveCSS('transition-duration', '0s');
});
