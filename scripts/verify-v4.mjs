import fs from 'node:fs';
import {spawn} from 'node:child_process';

fs.mkdirSync('artifacts',{recursive:true});
const results=[];
async function run(name,command){
  const log=`artifacts/v4-${name}.log`,out=fs.openSync(log,'w'),startedAt=new Date().toISOString();
  const code=await new Promise((resolve,reject)=>{
    const child=spawn(command,{shell:true,stdio:['ignore',out,out]});
    child.on('error',reject);child.on('exit',resolve);
  });
  fs.closeSync(out);
  results.push({name,command,code,startedAt,finishedAt:new Date().toISOString(),log});
  fs.writeFileSync('artifacts/v4-gates.json',JSON.stringify(results,null,2)+'\n');
  console.log(`${name}: ${code===0?'PASS':'FAIL'}`);
  if(code!==0)console.log(fs.readFileSync(log,'utf8').slice(-20000));
  return code===0;
}
if(!await run('build','pnpm build'))process.exit(1);
const independent=await Promise.all([
  run('typecheck','pnpm typecheck'),run('unit','pnpm test'),
  run('links','pnpm check:links'),run('pages-404','node scripts/check-pages-404.mjs'),
]);
if(independent.some(passed=>!passed))process.exit(1);
for(const [name,command] of [
  ['e2e','pnpm test:e2e'],['browser','node scripts/measure-browser.mjs'],
  ['visual','pnpm visual:diff --no-build'],['contract','pnpm visual:contract'],
  ['contract-production','pnpm visual:contract --production'],['lighthouse','pnpm lighthouse'],
])if(!await run(name,command))process.exit(1);
console.log('Local v4 gates passed. Record hosted CI before tagging the release.');
