import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const baseUrl = process.env.MIHWAR_ORIGINAL_URL ?? 'http://127.0.0.1:3000';
const root = process.cwd();
const baselineRoot = path.join(root, 'design', 'baseline');
const captureRoot = process.env.BASELINE_CAPTURE_DIR ?? baselineRoot;
const verify = process.argv.includes('--verify');
const viewports = [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
];
const locales = [
  { id: 'ar', lang: 'ar', wilayas: 'الولايات', apps: 'كل التطبيقات', notFound: 'معاينة صفحة 404' },
  { id: 'fr', lang: 'fr', wilayas: 'Wilayas', apps: 'Catalogue', notFound: 'Aperçu page 404' },
];

await mkdir(baselineRoot, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];

try {
  for (const locale of locales) {
    for (const viewport of viewports) {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
      await page.goto(baseUrl, { waitUntil: 'networkidle' });
      await page.evaluate(async () => document.fonts.ready);

      if (locale.id === 'fr') {
        await page.getByRole('button', { name: 'التبديل إلى اللغة الفرنسية' }).click();
        await page.waitForFunction(() => document.documentElement.lang === 'fr');
      }

      const capture = async (screen) => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(900);
        const output = path.join(captureRoot, locale.id, screen, `${viewport.name}.png`);
        await mkdir(path.dirname(output), { recursive: true });
        try {
          await readFile(output);
        } catch {
          await page.screenshot({ path: output, fullPage: true, animations: 'disabled' });
        }
      };

      await capture('home');

      await page.getByRole('button', { name: locale.wilayas, exact: true }).click();
      await capture('wilaya');

      await page.getByRole('button', { name: locale.apps, exact: true }).click();
      await capture('all-apps');

      await page.getByRole('button', { name: locale.wilayas, exact: true }).click();
      await page.getByRole('button', { name: locale.id === 'ar' ? 'الرئيسية' : 'Accueil', exact: true }).click();
      const appName = locale.id === 'ar' ? /بريدي موب|BaridiMob/ : /BaridiMob/;
      await page.locator('main').getByRole('button').filter({ hasText: appName }).first().click();
      await page.getByRole('dialog').waitFor();
      await capture('app-sheet');

      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: locale.apps, exact: true }).click();
      const search = page.locator('#mihwar-global-search').last();
      await search.fill('mihwar-empty-state-no-match-9841');
      await page.getByRole('status').waitFor();
      await capture('empty-state');

      await page.getByRole('button', { name: locale.notFound, exact: true }).click();
      await page.getByRole('alert').waitFor();
      await capture('404');

      await page.close();
    }
  }
} catch (error) {
  failures.push(error instanceof Error ? error.stack ?? error.message : String(error));
} finally {
  await browser.close();
}

const expected = locales.length * viewports.length * 6;
const present = [];
for (const locale of locales) {
  for (const screen of ['home', 'wilaya', 'all-apps', 'app-sheet', 'empty-state', '404']) {
    for (const viewport of viewports) {
      const file = path.join(captureRoot, locale.id, screen, `${viewport.name}.png`);
      try {
        await readFile(file);
        present.push(file);
      } catch {
        // Missing files are included in the final capture count.
      }
    }
  }
}

await writeFile(
  path.join(captureRoot, 'capture-report.json'),
  JSON.stringify({ baseUrl, expected, captured: present.length, failures }, null, 2) + '\n',
);

console.log(`Captured ${present.length}/${expected} immutable design baselines.`);
if (failures.length || present.length !== expected) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}

if (verify && present.length === expected) {
  const results = [];
  for (const locale of locales) {
    for (const screen of ['home', 'wilaya', 'all-apps', 'app-sheet', 'empty-state', '404']) {
      for (const viewport of viewports) {
        const relative = path.join(locale.id, screen, `${viewport.name}.png`);
        const baseline = PNG.sync.read(await readFile(path.join(baselineRoot, relative)));
        const actual = PNG.sync.read(await readFile(path.join(captureRoot, relative)));
        if (baseline.width !== actual.width || baseline.height !== actual.height) {
          results.push({ locale: locale.id, screen, viewport: viewport.name, error: 'dimension mismatch' });
          continue;
        }
        const diff = pixelmatch(baseline.data, actual.data, null, baseline.width, baseline.height, {
          threshold: 0.1,
          includeAA: true,
        });
        results.push({
          locale: locale.id,
          screen,
          viewport: viewport.name,
          diffPercent: Number((100 * diff / (baseline.width * baseline.height)).toFixed(4)),
        });
      }
    }
  }
  await writeFile(path.join(captureRoot, 'diff-report.json'), JSON.stringify(results, null, 2) + '\n');
  const nonzero = results.filter((result) => result.error || result.diffPercent !== 0);
  console.log(`Original export fidelity check: ${results.length - nonzero.length}/${results.length} screens are 0.00%.`);
  if (nonzero.length) {
    console.error(JSON.stringify(nonzero, null, 2));
    process.exitCode = 1;
  }
}
