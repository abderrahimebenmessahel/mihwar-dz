import {spawn} from 'node:child_process';
import fs from 'node:fs';
const child=spawn(process.execPath,['node_modules/wrangler/bin/wrangler.js','pages','dev','dist','--ip','127.0.0.1','--port','4331'],{stdio:['ignore','pipe','pipe'],env:{...process.env,WRANGLER_SEND_METRICS:'false'}});
const rows=[];
try{
 await new Promise((resolve,reject)=>{const ready=chunk=>{if(chunk.toString().includes('127.0.0.1:4331'))resolve();};child.stdout.on('data',ready);child.stderr.on('data',ready);child.on('exit',code=>reject(Error(`Pages emulator exited ${code}`)));});
 for(const [route,lang] of [['/missing-page/','ar'],['/fr/missing-page/','fr'],['/fr/nested/missing-page/','fr']]){const response=await fetch('http://127.0.0.1:4331'+route);const body=await response.text();const row={route,status:response.status,lang:body.match(/<html[^>]*lang="([^"]+)"/)?.[1]};rows.push(row);if(row.status!==404||row.lang!==lang)process.exitCode=1;}
}finally{child.kill();fs.writeFileSync('artifacts/pages-404.json',JSON.stringify(rows,null,2));console.table(rows);}
