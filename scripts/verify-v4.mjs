import fs from 'node:fs';
import {spawn} from 'node:child_process';

fs.mkdirSync('artifacts',{recursive:true});
const version=JSON.parse(fs.readFileSync('package.json','utf8')).version;
const prefix=version==='4.1.0'?'v41':'v4';
const resume=process.argv.includes('--resume');
const force=new Set((process.argv.find(arg=>arg.startsWith('--force='))?.slice(8)??'').split(','));
const results=resume&&fs.existsSync(`artifacts/${prefix}-gates.json`)?JSON.parse(fs.readFileSync(`artifacts/${prefix}-gates.json`,'utf8')):[];
async function run(name,command){
  if(resume&&!force.has(name)&&results.findLast(row=>row.name===name)?.code===0){console.log(`${name}: PASS (retained)`);return true;}
  const log=`artifacts/${prefix}-${name}.log`,out=fs.openSync(log,'w'),startedAt=new Date().toISOString();
  const code=await new Promise((resolve,reject)=>{
    const child=spawn(command,{shell:true,stdio:['ignore',out,out]});
    child.on('error',reject);child.on('exit',resolve);
  });
  fs.closeSync(out);
  results.push({name,command,code,startedAt,finishedAt:new Date().toISOString(),log});
  fs.writeFileSync(`artifacts/${prefix}-gates.json`,JSON.stringify(results,null,2)+'\n');
  console.log(`${name}: ${code===0?'PASS':'FAIL'}`);
  if(code!==0)console.log(fs.readFileSync(log,'utf8').slice(-20000));
  return code===0;
}
if((!resume||force.has('build')||results.findLast(row=>row.name==='build')?.code!==0)&&!await run('build','pnpm build'))process.exit(1);
const links=run('links','pnpm check:links');
const independent=await Promise.all([
  run('typecheck','pnpm typecheck'),run('unit','pnpm test'),
  run('pages-404','node scripts/check-pages-404.mjs'),
]);
if(independent.some(passed=>!passed))process.exit(1);
for(const [name,command] of [
  ['e2e','pnpm test:e2e'],['browser','node scripts/measure-browser.mjs'],
  ['visual','pnpm visual:diff --no-build'],['contract','pnpm visual:contract'],
  ['contract-production','pnpm visual:contract --production'],['lighthouse','pnpm lighthouse'],
])if(!await run(name,command))process.exit(1);
if(!await links)process.exit(1);
console.log(`Local v${version} gates passed. Record hosted CI before tagging the release.`);
