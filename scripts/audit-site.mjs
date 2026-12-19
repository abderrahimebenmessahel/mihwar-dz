import fs from 'node:fs';
import path from 'node:path';
import {parse} from 'parse5';
import {chromium} from '@playwright/test';
import {files} from './check-allowlist.mjs';
import {validate} from './validate-content.mjs';
import {preview} from './browser-server.mjs';
import {checkPublishedListings} from './check-product-order.mjs';
const errors=[],apps=validate(JSON.parse(fs.readFileSync('content/apps.json','utf8'))),origin=new URL(process.env.SITE_URL||'https://mihwar-dz.pages.dev').origin;
checkPublishedListings(apps);
const redirects=fs.existsSync('dist/_redirects')?fs.readFileSync('dist/_redirects','utf8').split(/\r?\n/).map(l=>l.split(/\s+/)[0]):[];
const exists=url=>{const pathname=decodeURIComponent(new URL(url,origin).pathname),p=path.join('dist',pathname);return redirects.includes(pathname)||fs.existsSync(p)&&fs.statSync(p).isFile()||fs.existsSync(path.join(p,'index.html'));};
for(const file of files('dist').filter(f=>f.endsWith('.html'))){
  const base=origin+'/'+path.relative('dist',file).replaceAll(path.sep,'/'),ids=new Set();
  const walk=node=>{
    const a=Object.fromEntries((node.attrs??[]).map(x=>[x.name,x.value]));
    if(a.id){if(ids.has(a.id))errors.push(`${file}: duplicate DOM id ${a.id}`);ids.add(a.id);}
    if(a.href){const u=new URL(a.href,base);if(u.origin===origin&&!exists(u.href))errors.push(`${file}: unresolved href ${a.href}`);}
    if(node.tagName==='img'){
      if(!Number(a.width)||!Number(a.height))errors.push(`${file}: missing image dimensions ${a.src}`);
      for(const src of [a.src,...(a.srcset??'').split(',').map(s=>s.trim().split(/\s+/)[0])].filter(Boolean))if(!exists(new URL(src,base).href))errors.push(`${file}: missing image ${src}`);
    }
    for(const child of node.childNodes??[])walk(child);if(node.content)walk(node.content);
  };walk(parse(fs.readFileSync(file,'utf8')));
}
const server=await preview(4341),browser=await chromium.launch();
const auditProduct=apps.find(app=>app.linkStatus==='live'&&app.channels.some(channel=>channel.kind==='web'&&!channel.insecure&&channel.tls!=='invalid'))??apps[0];
const routes=['/','/apps/','/wilaya/31/',`/app/${auditProduct.id}/`];
try{for(const prefix of ['','/fr'])for(const route of routes){const page=await browser.newPage({serviceWorkers:'block'});page.on('pageerror',e=>errors.push(`${prefix+route}: ${e.message}`));page.on('console',m=>{if(m.type()==='error')errors.push(`${prefix+route}: ${m.text()}`);});const r=await page.goto(server.origin+prefix+route,{waitUntil:'networkidle'});if(r.status()!==200)errors.push(`${prefix+route}: HTTP ${r.status()}`);await page.waitForTimeout(1500);await page.close();}}finally{await browser.close();server.close();}
fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/audit-site.json',JSON.stringify({products:apps.length,routes:routes.flatMap(r=>[r,'/fr'+r]),errors},null,2));
if(errors.length)throw Error(`Site audit: ${errors.length} failures\n${errors.slice(0,40).join('\n')}`);
console.log('Site audit: zero unresolved internal links, missing images, duplicate IDs, unverified channels or browser console errors.');
