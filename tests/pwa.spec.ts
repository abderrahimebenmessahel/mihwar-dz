import { test, expect } from '@playwright/test';
test('install manifest and visited service work offline, uncached pages get French fallback', async ({ page, context }) => {
  await page.goto('/fr/services/acte-naissance-12s/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await expect.poll(() => page.evaluate(async () => !!(await caches.match(location.href)))).toBe(true);
  await page.waitForLoadState('networkidle');
  const title = await page.locator('h1').innerText();
  const manifest = await (await page.request.get('/manifest-fr.webmanifest')).json();
  expect(manifest.display).toBe('standalone'); expect(manifest.icons.map((i: any) => i.sizes)).toEqual(['192x192', '512x512']);
  await context.setOffline(true); await page.reload();
  await expect(page.locator('h1')).toHaveText(title); await expect(page.locator('[data-offline]')).toBeVisible();
  await page.goto('/fr/services/certificat-nationalite/'); await expect(page.locator('h1')).toContainText('pas enregistrée');
});
test('Pagefind continues to search offline after one search', async ({ page, context }) => {
  await page.goto('/services/'); await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.locator('input[name=q]').fill('naissance'); await page.locator('button[type=submit]').click();
  await expect(page.locator('[data-service-id=baridimob]')).toBeHidden(); await page.waitForLoadState('networkidle');
  await context.setOffline(true); await page.reload();
  await expect(page.locator('[data-service-id=acte-naissance-12s]')).toBeVisible(); await expect(page.locator('[data-service-id=baridimob]')).toBeHidden();
});
