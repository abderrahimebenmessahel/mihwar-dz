import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('eight printable journeys preserve language, prerequisites and source links', async ({ page }) => {
  await page.goto('/journeys/'); await expect(page.locator('.journey-grid a')).toHaveCount(8);
  await page.goto('/journeys/newborn/'); await expect(page.locator('.journey-step')).toHaveCount(4);
  await page.locator('.check-item input').first().check(); await expect(page.locator('.check-item input').first()).toBeChecked();
  await page.locator('.language').click(); await expect(page).toHaveURL(/\/fr\/journeys\/newborn\/$/);
  await expect(page.locator('.prerequisites a')).toHaveCount(3);
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
  await page.emulateMedia({ media: 'print' }); await expect(page.locator('.print-button')).toBeHidden(); await expect(page.locator('.check-item').first()).toBeVisible();
});
