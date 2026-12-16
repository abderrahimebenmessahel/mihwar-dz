import fs from 'node:fs';
import { spawn } from 'node:child_process';
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { chromium } from '@playwright/test';
import { createServer } from 'node:net';
const socket = createServer();
await new Promise(resolve => socket.listen(0, '127.0.0.1', resolve));
const port = socket.address().port;
await new Promise(resolve => socket.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['node_modules/astro/astro.js', 'preview', '--host', '127.0.0.1', '--port', String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
let serverOutput = '';
for (const stream of [server.stdout, server.stderr]) stream.on('data', chunk => { serverOutput = (serverOutput + chunk).slice(-3000); });
let chrome;
try {
  let ready = false;
  for (let i = 0; i < 150; i++) {
    if (server.exitCode !== null) break;
    try { if ((await fetch(origin)).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  if (!ready) throw new Error(`Preview server did not start: ${serverOutput}`);
  chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless', '--no-sandbox'] });
  fs.mkdirSync('artifacts/lighthouse', { recursive: true });
  for (const [index, route] of ['/', '/services/acte-naissance-12s/', '/fr/wilayas/69/'].entries()) {
    const result = await lighthouse(`${origin}${route}`, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility'], formFactor: 'mobile', throttlingMethod: 'simulate', throttling: { rttMs: 150, throughputKbps: 1638.4, cpuSlowdownMultiplier: 4 } });
    fs.writeFileSync(`artifacts/lighthouse/${index}.json`, result.report);
    const categories = result.lhr.categories;
    console.log(`${route}: performance ${categories.performance.score * 100}, accessibility ${categories.accessibility.score * 100}`);
    if (categories.accessibility.score < .95 || categories.performance.score < .9) process.exitCode = 1;
  }
} finally { if (chrome) chrome.kill(); server.kill(); }
