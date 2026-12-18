import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import { pathToFileURL } from 'node:url';
import { allowed, readTiers } from '../src/lib/allowlist.mjs';
export function violations(html, tiers, origin) {
  const bad = [];
  function walk(node, context = '') {
    const attrs = Object.fromEntries((node.attrs || []).map(a => [a.name, a.value]));
    const area = attrs['data-link-context'] || context;
    for (const name of ['href', 'src', 'action', 'poster', 'srcset']) {
      if (!attrs[name]) continue;
      for (const raw of (name === 'srcset' ? attrs[name].split(',').map(x => x.trim().split(/\s+/)[0]) : [attrs[name]])) {
        let u; try { u = new URL(raw, origin); } catch { bad.push(raw); continue; }
        if (u.origin === origin && !u.username && !u.password) continue;
        if(node.tagName==='link'&&['canonical','alternate'].includes(attrs.rel)&&u.origin===origin)continue;
        const tier = attrs['data-link-tier'];
        const insecure=node.attrs?.some(attr=>attr.name==='data-insecure-link'&&attr.value==='true')??false;
        if (name !== 'href' || node.tagName !== 'a' || !['service', 'evidence', 'attribution','feedback'].includes(tier) || !allowed(u.href, tier, tiers,insecure)) { bad.push(raw); continue; }
        if (tier === 'evidence' && (area !== 'evidence' || !attrs.rel?.includes('nofollow') || !attrs.rel?.includes('noopener') || attrs.class?.includes('button') || attrs.role === 'button')) bad.push(raw);
        if (tier === 'attribution' && area !== 'attribution') bad.push(raw);
      }
    }
    for (const child of node.childNodes || []) walk(child, area);
    if (node.content) walk(node.content, area);
  }
  walk(parse(html)); return bad;
}
export function files(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]); }
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origin = new URL(process.env.SITE_URL || 'https://mihwar-dz.pages.dev').origin;
  const errors = files('dist').filter(f => f.endsWith('.html')).flatMap(f => violations(fs.readFileSync(f, 'utf8'), readTiers(), origin).map(v => `${f}: ${v}`));
  if (errors.length) throw new Error(`Forbidden rendered URLs:\n${errors.join('\n')}`);
  console.log('Rendered link tiers, restricted feedback and local asset audit passed.');
}
