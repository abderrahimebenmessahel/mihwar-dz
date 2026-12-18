import fs from 'node:fs';
import {createServer} from 'vite';
import {optimize} from 'svgo';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const vite=await createServer({configFile:false,server:{middlewareMode:true},appType:'custom',esbuild:{jsx:'automatic'},optimizeDeps:{noDiscovery:true,entries:[]}});
try{
 const {WilayaMap}=await vite.ssrLoadModule('/src/components/WilayaMap.tsx');
 const {WILAYAS}=await vite.ssrLoadModule('/src/data/wilayas.ts');
 const {APPS}=await vite.ssrLoadModule('/design/fixtures/apps.fixture.ts');
 const {countAppsByWilaya}=await vite.ssrLoadModule('/src/utils/directory.ts');
 const prod=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
 fs.mkdirSync('public/maps',{recursive:true});const rows=[];
 for(const fixture of [false,true])for(const selected of fixture?[null,31]:[null,...WILAYAS.map(w=>w.code)]){
  const html=renderToStaticMarkup(createElement(WilayaMap,{wilayas:WILAYAS,selected,appCounts:countAppsByWilaya(fixture?APPS:prod,WILAYAS),onSelect:()=>{}}));
  let svg=html.match(/<svg viewBox="0 0 600 540"[\s\S]+?<\/svg>/)[0].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="600" height="540" ').replace(/ (?:aria-[\w-]+|tabindex|role|data-[\w-]+|class|style)="[^"]*"/g,'');
  const result=optimize(svg,{multipass:true,floatPrecision:2,plugins:['preset-default','reusePaths']});
  const name=`${fixture?'fixture-':''}wilayas-69${selected===null?'':`-${selected}`}.svg`;if(Buffer.byteLength(result.data)>120*1024)throw Error('Map exceeds budget '+name);
  fs.writeFileSync(`public/maps/${name}`,result.data);rows.push({name,before:Buffer.byteLength(svg),after:Buffer.byteLength(result.data)});
 }
 fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/map-size.json',JSON.stringify(rows,null,2));console.log(`Map posters: ${rows.length}; home ${rows[0].after} bytes`);
}finally{await vite.close();}
