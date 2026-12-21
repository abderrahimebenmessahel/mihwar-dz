import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {releaseFingerprint} from './lib/release-inputs.mjs';

const version=JSON.parse(fs.readFileSync('package.json','utf8')).version;
if(!['5.0.0','5.1.0','5.2.0'].includes(version))throw Error('This verifier requires v5.0.0, v5.1.0 or v5.2.0');
fs.mkdirSync('artifacts',{recursive:true});
const prefix=version==='5.2.0'?'v52':version==='5.1.0'?'v51':'v5',fingerprint=releaseFingerprint(),target=`artifacts/${prefix}-gates.json`,resume=process.argv.includes('--resume');
const previous=resume&&fs.existsSync(target)?JSON.parse(fs.readFileSync(target,'utf8')):null;
if(previous&&previous.fingerprint!==fingerprint)throw Error('Release inputs changed. Run verify:release without --resume for fresh gates.');
const report=previous??{version,fingerprint,results:[]};
async function run(name,command){
  if(resume&&report.results.findLast(row=>row.name===name)?.code===0){console.log(`${name}: PASS (retained for identical inputs)`);return true;}
  const log=`artifacts/${prefix}-${name}.log`,out=fs.openSync(log,'w'),startedAt=new Date().toISOString();
  let code;try{code=await new Promise((resolve,reject)=>{const child=spawn(command,{shell:true,stdio:['ignore',out,out]});child.on('error',reject);child.on('exit',resolve);});}finally{fs.closeSync(out);}
  report.results.push({name,command,code,startedAt,finishedAt:new Date().toISOString(),log});fs.writeFileSync(target,JSON.stringify(report,null,2)+'\n');
  console.log(`${name}: ${code===0?'PASS':'FAIL'}`);if(code!==0)console.log(fs.readFileSync(log,'utf8').slice(-20000));return code===0;
}
if(!await run('build','pnpm build'))process.exit(1);
const independent=await Promise.all([run('typecheck','pnpm typecheck'),run('unit','pnpm test'),run('pages-404','node scripts/check-pages-404.mjs'),run('links','pnpm check:links')]);
if(independent.some(passed=>!passed))process.exit(1);
// Browser measurements are sequential to avoid competing Chrome workloads.
for(const [name,command] of [['e2e','pnpm test:e2e'],['browser','node scripts/measure-browser.mjs'],['visual','pnpm visual:diff --no-build'],['contract','pnpm visual:contract'],['contract-production','pnpm visual:contract --production'],['lighthouse','pnpm lighthouse --slug=baridimob']])if(!await run(name,command))process.exit(1);
console.log(`Local v${version} gates passed. Record hosted quality and visual CI before merging or tagging.`);
