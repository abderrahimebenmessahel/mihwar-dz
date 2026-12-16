import fs from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import sharp from 'sharp';
import pixelmatch from 'pixelmatch';
import { chromium } from '@playwright/test';
const contract = JSON.parse(fs.readFileSync('docs/design/CONTRACT.json','utf8'));
const output = 'docs/design/diff'; fs.mkdirSync(output,{recursive:true});
const reportOnly=process.argv.includes('--report-only');
const iteration=Number(process.argv.find(v=>v.startsWith('--iteration='))?.split('=')[1]||0);
const regionChanged=process.argv.find(v=>v.startsWith('--region='))?.split('=')[1]||null;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.wasm':'application/wasm','.png':'image/png'};
const server=createServer((req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://local').pathname);let file=path.resolve('dist','.'+name);if(!file.startsWith(path.resolve('dist')+path.sep)&&file!==path.resolve('dist'))throw Error('path');if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);}catch{res.writeHead(400);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
// Tracked crops reconstruct the original pixels; no browser ever receives them.
const reference=await sharp({create:{width:contract.canvas.width,height:contract.canvas.height,channels:3,background:'#030225'}}).composite(contract.regions.map(r=>({input:`docs/design/regions/${String(r.id).padStart(2,'0')}-${r.name}.png`,left:r.x,top:r.y}))).png().toBuffer();
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];
try{
 for(const [name,width,height,limit] of [['desktop',1440,900,1.5],['tablet',768,1024,3],['mobile',390,844,3]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'});const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(origin);await page.evaluate(()=>document.fonts.ready);
  await page.locator('.hero-map').dispatchEvent('pointerenter');
  const webgl=await page.waitForFunction(()=>['ready','fallback'].includes(document.querySelector('.hero-map .map-stage')?.getAttribute('data-webgl')),{},{timeout:25000}).then(()=>true,()=>false);
  await page.screenshot({path:`${output}/${name}-actual.png`,animations:'disabled'});
  await page.screenshot({path:`${output}/${name}-full.png`,fullPage:true,animations:'disabled'});
  const resized=await sharp(reference).resize({width}).png().toBuffer();const rh=(await sharp(resized).metadata()).height;
  const padded=await sharp({create:{width,height:Math.max(height,rh),channels:4,background:contract.samples.bg[0].hex}}).composite([{input:resized,top:0,left:0}]).png().toBuffer();
  const base=await sharp(padded).extract({left:0,top:0,width,height}).ensureAlpha().raw().toBuffer();
  await sharp(base,{raw:{width,height,channels:4}}).png().toFile(`${output}/${name}-reference.png`);
  const actual=await sharp(`${output}/${name}-actual.png`).ensureAlpha().raw().toBuffer();const diff=Buffer.alloc(width*height*4);
  const options={threshold:0.1,includeAA:false};const mismatch=pixelmatch(base,actual,diff,width,height,options);
  await sharp(diff,{raw:{width,height,channels:4}}).png().toFile(`${output}/${name}.png`);
  const regions=[];for(const r of contract.regions){const scale=width/contract.canvas.width;const top=Math.round(r.y*scale),bottom=Math.min(height,Math.round((r.y+r.h)*scale));if(bottom<=top)continue;const b=base.subarray(top*width*4,bottom*width*4),a=actual.subarray(top*width*4,bottom*width*4);const error=pixelmatch(b,a,null,width,bottom-top,options);regions.push({name:r.name,top,height:bottom-top,errorPixels:error,percent:100*error/(width*(bottom-top))});}
  const layout=await page.locator('[data-design-region]').evaluateAll(nodes=>nodes.map(n=>({name:n.getAttribute('data-design-region'),rect:n.getBoundingClientRect().toJSON()})));
  results.push({name,width,height,mismatchPixels:mismatch,percent:100*mismatch/(width*height),limit,passed:100*mismatch/(width*height)<=limit,mapState:await page.locator('.hero-map .map-stage').getAttribute('data-webgl'),webglWaitCompleted:webgl,errors,regions,layout});
  if(name==='desktop'){
   await page.locator('.hero-map .map-stage').screenshot({path:`${output}/map-webgl.png`,animations:'disabled'});
   await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await page.evaluate(()=>document.fonts.ready);
   await page.locator('.hero-map .map-stage').screenshot({path:`${output}/map-poster.png`,animations:'disabled'});
   const a=await sharp(`${output}/map-webgl.png`).ensureAlpha().raw().toBuffer({resolveWithObject:true});const b=await sharp(`${output}/map-poster.png`).resize(a.info.width,a.info.height).ensureAlpha().raw().toBuffer();const d=Buffer.alloc(a.data.length);const count=pixelmatch(a.data,b,d,a.info.width,a.info.height,options);await sharp(d,{raw:{width:a.info.width,height:a.info.height,channels:4}}).png().toFile(`${output}/map.png`);results.at(-1).posterPercent=100*count/(a.info.width*a.info.height);
  }
  await context.close();
 }
  const largestRegions=results[0].regions.toSorted((a,b)=>b.errorPixels-a.errorPixels).slice(0,5);
  const report={iteration,regionChanged,pixelmatch:{threshold:0.1,includeAA:false},baseline:'Source resized uniformly to viewport width, top aligned, padded with sampled background; no masks or reflow.',largestDesktopRegions:largestRegions,results};
 fs.writeFileSync(`${output}/report.json`,JSON.stringify(report,null,2)+'\n');
 if(iteration){fs.mkdirSync(`${output}/iterations`,{recursive:true});fs.writeFileSync(`${output}/iterations/${String(iteration).padStart(2,'0')}.json`,JSON.stringify(report,null,2)+'\n');}
 fs.writeFileSync(`${output}/REPORT.md`,'# Measured image differences\n\n'+report.baseline+'\n\n| Viewport | Mismatch | Limit | Pass |\n| --- | ---: | ---: | --- |\n'+results.map(r=>`| ${r.name} | ${r.percent.toFixed(3)}% | ${r.limit}% | ${r.passed} |`).join('\n')+'\n\n| Viewport | Region | Absolute pixel error | Region error |\n| --- | --- | ---: | ---: |\n'+results.flatMap(r=>r.regions.map(p=>`| ${r.name} | ${p.name} | ${p.errorPixels} | ${p.percent.toFixed(3)}% |`)).join('\n')+'\n');
 console.log(JSON.stringify(results.map(r=>({name:r.name,percent:r.percent,passed:r.passed,mapState:r.mapState,posterPercent:r.posterPercent,regions:r.regions})),null,2));
  if(!reportOnly&&(results.some(r=>!r.passed||r.mapState!=='ready'||r.errors.length)||results[0].posterPercent>3))process.exitCode=1;
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
