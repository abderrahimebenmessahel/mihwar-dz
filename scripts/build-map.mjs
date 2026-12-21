import fs from 'node:fs';
import {build} from 'vite';
import {optimize} from 'svgo';
const result=await build({
 configFile:false,
 esbuild:{jsx:'automatic'},
 build:{ssr:'scripts/map-poster-entry.mjs',write:false,rollupOptions:{output:{format:'es'}}},
});
const outputs=Array.isArray(result)?result.flatMap(item=>item.output):result.output;
const chunk=outputs.find(item=>item.type==='chunk'&&item.isEntry);
if(!chunk)throw Error('Vite did not emit the map poster renderer.');
fs.mkdirSync('artifacts',{recursive:true});
const rendererPath='artifacts/map-poster-renderer.mjs';
fs.writeFileSync(rendererPath,chunk.code);
const {renderMap,WILAYAS,APPS,countAppsByWilaya}=await import(`../artifacts/map-poster-renderer.mjs?v=${Date.now()}`);
const prod=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
fs.mkdirSync('public/maps',{recursive:true});const rows=[];
for(const fixture of [false,true])for(const selected of fixture?[null,31]:[null,...WILAYAS.map(w=>w.code)]){
 const html=renderMap(selected,countAppsByWilaya(fixture?APPS:prod,WILAYAS));
 let svg=html.match(/<svg viewBox="0 0 600 540"[\s\S]+?<\/svg>/)[0].replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="600" height="540" ').replace(/ (?:aria-[\w-]+|tabindex|role|data-[\w-]+|class|style)="[^"]*"/g,'');
 const optimized=optimize(svg,{multipass:true,floatPrecision:2,plugins:['preset-default','reusePaths']});
 const name=`${fixture?'fixture-':''}wilayas-69${selected===null?'':`-${selected}`}.svg`;if(Buffer.byteLength(optimized.data)>120*1024)throw Error('Map exceeds budget '+name);
 fs.writeFileSync(`public/maps/${name}`,optimized.data);rows.push({name,before:Buffer.byteLength(svg),after:Buffer.byteLength(optimized.data)});
}
fs.writeFileSync('artifacts/map-size.json',JSON.stringify(rows,null,2));console.log(`Map posters: ${rows.length}; home ${rows[0].after} bytes`);
