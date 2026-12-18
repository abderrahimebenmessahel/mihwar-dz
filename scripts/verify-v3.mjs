import fs from 'node:fs';
import {spawn} from 'node:child_process';
fs.mkdirSync('artifacts',{recursive:true});
const resume=process.argv.includes('--resume');
const results=resume?JSON.parse(fs.readFileSync('artifacts/v3-gates.json','utf8')):[];
async function run(name,command){
  const log=`artifacts/v3-${name}.log`,out=fs.openSync(log,'w'),startedAt=new Date().toISOString();
  const code=await new Promise((resolve,reject)=>{const child=spawn(command,{shell:true,stdio:['ignore',out,out]});child.on('error',reject);child.on('exit',resolve);});
  fs.closeSync(out);results.push({name,command,code,startedAt,finishedAt:new Date().toISOString(),log});
  fs.writeFileSync('artifacts/v3-gates.json',JSON.stringify(results,null,2)+'\n');
  console.log(`${name}: ${code===0?'PASS':'FAIL'}`);if(code!==0)console.log(fs.readFileSync(log,'utf8').slice(-20000));
  return code===0;
}
if(!resume&&!await run('build','pnpm build'))process.exit(1);
if(!resume&&!await run('typecheck','pnpm typecheck'))process.exit(1);
const tests=await Promise.all([
  run('e2e','pnpm test:e2e'),...(resume?[]:[run('unit','pnpm test'),run('links','pnpm check:links'),run('pages-404','node scripts/check-pages-404.mjs')]),
]);
if(tests.some(passed=>!passed))process.exit(1);
if(!await run('browser','node scripts/measure-browser.mjs'))process.exit(1);
console.log('Functional gates passed. Visual baseline and performance gates remain.');
