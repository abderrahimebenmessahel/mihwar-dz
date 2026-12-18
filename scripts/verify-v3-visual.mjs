import fs from 'node:fs';
import {spawn} from 'node:child_process';
const results=JSON.parse(fs.readFileSync('artifacts/v3-gates.json','utf8'));
async function run(name,command){
  const log=`artifacts/v3-${name}.log`,out=fs.openSync(log,'w'),startedAt=new Date().toISOString();
  const code=await new Promise((resolve,reject)=>{const child=spawn(command,{shell:true,stdio:['ignore',out,out]});child.on('error',reject);child.on('exit',resolve);});
  fs.closeSync(out);results.push({name,command,code,startedAt,finishedAt:new Date().toISOString(),log});
  fs.writeFileSync('artifacts/v3-gates.json',JSON.stringify(results,null,2)+'\n');
  console.log(`${name}: ${code===0?'PASS':'FAIL'}`);if(code!==0)console.log(fs.readFileSync(log,'utf8').slice(-20000));
  return code===0;
}
if(!fs.existsSync('design/baseline-v2')){
  if(!await run('preflight','node scripts/freeze-baseline-v2.mjs --preflight'))process.exit(1);
  if(!await run('production-preflight','node scripts/style-contract.mjs --production --preflight'))process.exit(1);
  if(!await run('baseline-v2','node scripts/freeze-baseline-v2.mjs'))process.exit(1);
}
for(const [name,command] of [
  ['visual','pnpm visual:diff --no-build'],['contract','pnpm visual:contract'],
  ['contract-production','pnpm visual:contract --production'],['lighthouse','pnpm lighthouse'],
])if(!await run(name,command))process.exit(1);
