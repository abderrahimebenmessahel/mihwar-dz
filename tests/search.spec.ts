import { test, expect } from '@playwright/test';
for (const query of ['ميلاد', 'acte de naissance', 'naissance']) {
  test(`bilingual Pagefind search: ${query}`, async ({ page }) => {
    await page.goto('/services/'); await page.locator('input[name=q]').fill(query); await page.locator('button[type=submit]').click();
    await expect(page.locator('[data-results-status]')).toContainText('عدد النتائج');
    await expect(page.locator('[data-service-id=acte-naissance-12s]')).toBeVisible();
    await expect(page.locator('[data-service-id=baridimob]')).toBeHidden();
  });
}
test('filters combine and reset an empty result', async ({ page }) => {
  await page.goto('/fr/services/'); await page.locator('select[name=family]').selectOption('money_payments');
  await expect(page.locator('[data-service-id]:visible')).toHaveCount(2);
  await page.locator('select[name=scope]').selectOption('commune'); await expect(page.locator('[data-no-results]')).toBeVisible();
  await page.locator('button[type=reset]').click(); await expect(page.locator('[data-service-id]:visible')).toHaveCount(11);
});
