import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
test('a second deployment removes old runtime pages and reloads controlled clients', async ({ browser }) => {
  const original = JSON.parse(fs.readFileSync('artifacts/pwa.json', 'utf8')).version;
  let release = 'one';
  const root = path.resolve('dist');
  const server = createServer((req, res) => {
    const pathname = new URL(req.url!, 'http://localhost').pathname;
    const file = path.resolve(root, `.${pathname}${pathname.endsWith('/') ? 'index.html' : ''}`);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    let body: Buffer | string = fs.readFileSync(file);
    if (file.endsWith('.js')) {
      res.setHeader('Content-Type', 'text/javascript');
      if (release === 'two' && ['sw.js', 'cache-cleanup.js'].includes(path.basename(file))) body = body.toString().replaceAll(original, 'ffffffffffffffff');
    } else if (file.endsWith('.html')) { res.setHeader('Content-Type', 'text/html; charset=utf-8'); body = body.toString().replace('<html ', `<html data-release="${release}" `); }
    else if (file.endsWith('.css')) res.setHeader('Content-Type', 'text/css');
    res.setHeader('Cache-Control', 'no-store'); res.end(body);
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as { port: number };
  const context = await browser.newContext(); const page = await context.newPage();
  try {
    await page.goto(`http://127.0.0.1:${address.port}/services/acte-naissance-12s/`);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await expect.poll(() => page.evaluate(async () => !!(await caches.match(location.href)))).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('data-release', 'one');
    release = 'two';
    await page.evaluate(async () => { const registration = await navigator.serviceWorker.getRegistration(); await registration!.update(); });
    await expect(page.locator('html')).toHaveAttribute('data-release', 'two');
    const keys = await page.evaluate(() => caches.keys());
    expect(keys.some(k => k.startsWith('mihwar-runtime-') && k.endsWith(original))).toBe(false);
    await expect.poll(() => page.evaluate(async () => !!(await caches.match(location.href)))).toBe(true);
    await context.setOffline(true); await page.reload(); await expect(page.locator('html')).toHaveAttribute('data-release', 'two');
  } finally { await context.close(); await new Promise<void>(resolve => server.close(() => resolve())); }
});
