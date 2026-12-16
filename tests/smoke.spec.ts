import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const route of ['/', '/services/', '/services/acte-naissance-12s/', '/wilayas/', '/wilayas/69/', '/fr/', '/fr/services/acte-naissance-12s/', '/fr/wilayas/59/', '/fr/404/']) {
  test(`accessible static route ${route}`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', route.startsWith('/fr/') ? 'fr' : 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', route.startsWith('/fr/') ? 'ltr' : 'rtl');
    await expect(page.locator('h1')).toHaveCount(1);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  });
}
test('all wilaya destinations and language pairs exist', async ({ page }) => {
  await page.goto('/wilayas/');
  await expect(page.locator('.wilaya-list a')).toHaveCount(69);
  await page.locator('.wilaya-list a').last().click();
  await expect(page).toHaveURL(/\/wilayas\/69\/$/);
  await page.locator('.language').click();
  await expect(page).toHaveURL(/\/fr\/wilayas\/69\/$/);
});
test('keyboard skip link reaches content with visible focus', async ({ page }) => {
  await page.goto('/'); await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.locator('main')).toBeFocused();
});
test('works without JavaScript and never requests remote assets', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage(); const remote: string[] = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4321/')) remote.push(r.url()); });
  await page.goto('http://127.0.0.1:4321/fr/wilayas/');
  await expect(page.locator('.wilaya-list a')).toHaveCount(69);
  expect(remote).toEqual([]); await context.close();
});
test('draft procedural claims are absent from generated pages', async ({ page }) => {
  const response = await page.goto('/services/casnos-eservices/');
  expect(response?.status()).toBe(404);
});
test('press guidance and USSD preserve their limitations', async ({ page }) => {
  await page.goto('/fr/services/aadl-plateforme/');
  await expect(page.locator('main')).toContainText('11 mars 2025');
  await expect(page.locator('.evidence-meta')).toContainText('presse');
  await page.goto('/fr/services/arkami-sim-check/');
  await expect(page.locator('main')).toContainText('5 DA');
  await expect(page.locator('main .actions a[data-link-tier="service"]')).toHaveCount(0);
});
test('12S keeps separate statement and press badges', async ({ page }) => {
  await page.goto('/services/acte-naissance-12s/');
  await expect(page.locator('.evidence-meta')).toContainText('تصريح رسمي منشور');
  await expect(page.locator('.evidence-meta')).toContainText('حسب مصدر صحفي');
  await expect(page.locator('.citations a')).toHaveCount(5);
});
test('no horizontal overflow on a small Android viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const route of ['/', '/fr/', '/wilayas/69/']) {
    await page.goto(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});
