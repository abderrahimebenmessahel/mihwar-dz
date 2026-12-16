import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import { pathToFileURL } from 'node:url';
import { isAllowedUrl } from '../src/lib/schema.mjs';

export function violations(html, hosts, origin) {
  const bad = [];
  function walk(node) {
    for (const attr of node.attrs || []) {
      if (!['href', 'src', 'action', 'poster', 'srcset', 'data-src'].includes(attr.name)) continue;
      const values = attr.name === 'srcset' ? attr.value.split(',').map(s => s.trim().split(/\s+/)[0]) : [attr.value];
      for (const value of values) {
        const raw = value.trim();
        if (!raw || raw.startsWith('#')) continue;
        let u;
        try { u = new URL(raw, origin); } catch { bad.push(raw); continue; }
        if (u.origin === origin && !u.username && !u.password) continue;
        // External assets are prohibited even if their host is in the link allowlist.
        if (attr.name !== 'href' || node.tagName !== 'a' || !isAllowedUrl(u.href, hosts)) bad.push(raw);
      }
    }
    for (const child of node.childNodes || []) walk(child);
    if (node.content) walk(node.content);
  }
  walk(parse(html));
  return bad;
}
function files(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]); }
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const hosts = new Set(fs.readFileSync('data/urls.allowlist.txt', 'utf8').trim().split(/\r?\n/));
  const origin = new URL(process.env.SITE_URL || 'https://mihwar-dz.pages.dev').origin;
  const errors = files('dist').filter(f => f.endsWith('.html')).flatMap(f => violations(fs.readFileSync(f, 'utf8'), hosts, origin).map(v => `${f}: ${v}`));
  if (errors.length) throw new Error(`Forbidden rendered URLs:\n${errors.join('\n')}`);
  console.log('Rendered external links and assets pass the exact-host allowlist.');
}
