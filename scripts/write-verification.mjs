import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {files} from './check-allowlist.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const gates=read('artifacts/v3-gates.json');
const latest=name=>gates.filter(g=>g.name===name).at(-1);
const visual=read('design/diff/report.json'),fixture=read('design/diff/contracts.json'),production=read('design/diff/contracts-production.json');
const lighthouse=read('artifacts/perf/final/report.json'),browser=read('artifacts/browser-verification.json');
const apps=read('content/apps.json'),icons=read('data/icons.json'),pwa=read('artifacts/pwa.json'),errors404=read('artifacts/pages-404.json'),redirects=read('artifacts/redirects.json'),audit=read('artifacts/audit-site.json'),links=read('artifacts/link-check.json');
const routes=files('dist').filter(p=>p.endsWith('index.html')).map(p=>path.relative('dist',p).replaceAll(path.sep,'/'));
const wilayas=routes.filter(p=>/^(fr\/)?wilaya\/\d+\/index.html$/.test(p)).length,products=routes.filter(p=>/^(fr\/)?app\//.test(p)&&!p.includes('baridiweb')).length;
const backlog=fs.readFileSync('docs/BACKLOG.md','utf8').split('\n').filter(l=>/^\| [a-z][a-z0-9-]+ \|/.test(l)).length;
const oldBaselineClean=execFileSync('git',['diff','0a75c37a9eb5cbe8c3a232a52e4b602242464cfa','--','design/baseline'],{encoding:'utf8'}).trim()==='';
const expectedGates=['build','typecheck','unit','e2e','pages-404','links','browser','visual','contract','contract-production','lighthouse'];
expectedGates.push('hosted-ci');
const hosted=read('artifacts/hosted-ci.json');
const hostedPassed=hosted.conclusion==='success'&&['quality','visual'].every(name=>hosted.jobs.some(job=>job.name===name&&job.conclusion==='success'&&job.steps.every(step=>['success','skipped'].includes(step.conclusion))));
if(!hostedPassed)throw Error('Both hosted CI jobs and their checks must pass before release.');
// Documentation and this report writer do not alter the tested application.
execFileSync('git',['diff','--exit-code',hosted.headSha,'--','.',':(exclude)docs/**',':(exclude)scripts/write-verification.mjs'],{stdio:'pipe'});
gates.push({name:'hosted-ci',command:`gh run view ${hosted.databaseId}`,code:0,startedAt:hosted.jobs.map(job=>job.startedAt).sort()[0],finishedAt:hosted.jobs.map(job=>job.completedAt).sort().at(-1),log:'artifacts/hosted-ci.json'});
fs.writeFileSync('artifacts/v3-gates.json',JSON.stringify(gates,null,2)+'\n');
const primary=lighthouse.filter(r=>r.profile==='default'),harsh=lighthouse.filter(r=>r.profile==='harsh');
const failedVisual=visual.filter(r=>r.diffPercent>r.limit).length;
const passed=expectedGates.every(name=>latest(name)?.code===0)&&oldBaselineClean&&visual.length===36&&!failedVisual&&fixture.rows.length===36&&production.rows.length===36&&!fixture.mismatches.length&&!production.mismatches.length&&wilayas===138&&products===apps.length*2&&primary.length===8&&harsh.length===8&&harsh.every(r=>r.performance>=75)&&primary.every(r=>r.performance>=90&&r.accessibility===100&&r['best-practices']>=95&&r.seo>=95)&&browser.length===2&&browser.every(r=>r.js.gzipBytes<=150*1024&&r.js.criticalGzipBytes<=60*1024&&!r.home.length&&!r.catalogue.length&&!r.externalRequests.length)&&!audit.errors.length&&redirects.length===4&&redirects.every(r=>r.status===301&&r.target===(r.route.startsWith('/fr/')?'/fr/app/baridimob/':'/app/baridimob/'))&&errors404.length===3&&errors404.every(r=>r.status===404&&r.lang===(r.route.startsWith('/fr/')?'fr':'ar'));
const date=new Date().toISOString().slice(0,10),fetchedIcons=apps.filter(a=>icons[a.id]?.kind==='fetched').length;
const version=read('package.json').version;
if(version!=='3.0.0'&&!fs.existsSync('docs/history/v3.0.0')){
  fs.mkdirSync('docs/history/v3.0.0',{recursive:true});
  const previousFiles=execFileSync('git',['ls-tree','-r','--name-only','v3.0.0','--','docs/VERIFICATION.md','docs/PERF-V3.md','docs/verification/v3'],{encoding:'utf8'}).trim().split('\n');
  for(const file of previousFiles){
    const target=path.join('docs/history/v3.0.0',file.replace(/^docs\//,''));
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,execFileSync('git',['show',`v3.0.0:${file.replaceAll(path.sep,'/')}`],{maxBuffer:20*1024*1024}));
  }
}
const screens=['home','wilaya','all-apps','app-sheet','empty-state','404'];
const perScreen=screens.map(screen=>({screen,...Object.fromEntries([['desktop','1440x900'],['tablet','768x1024'],['mobile','390x844']].map(([key,size])=>[key,Math.max(...visual.filter(r=>r.screen===screen&&r.viewport===size).map(r=>r.diffPercent))]))}));
fs.mkdirSync('docs/verification/v3',{recursive:true});
fs.copyFileSync('artifacts/hosted-ci.json','docs/verification/v3/hosted-ci.json');
for(const [source,target] of [['verification/artifacts/browser-verification.json','hosted-browser.json'],['verification/artifacts/perf/final/report.json','hosted-lighthouse.json'],['visual-diff/report.json','hosted-visual.json']])fs.copyFileSync(`artifacts/ci-${hosted.databaseId}/${source}`,`docs/verification/v3/${target}`);
fs.copyFileSync('artifacts/redirects.json','docs/verification/v3/redirects.json');
// Git may check JSON out with CRLF on Windows. Hash its canonical LF form;
// screenshot bytes are hashed unchanged on every platform.
const baselineHashes=Object.fromEntries(files('design/baseline-v2').sort().map(file=>[path.relative('design/baseline-v2',file).replaceAll(path.sep,'/'),createHash('sha256').update(file.endsWith('.json')?fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'):fs.readFileSync(file)).digest('hex')]));
const frozenHashes=read('docs/verification/v3/baseline-sha256.json');
if(Object.keys(baselineHashes).length!==Object.keys(frozenHashes).length||Object.entries(frozenHashes).some(([file,hash])=>baselineHashes[file]!==hash))throw Error('Immutable baseline-v2 checksum mismatch; release held.');
for(const [source,target] of [['artifacts/v3-gates.json','gates.json'],['design/diff/report.json','visual.json'],['design/diff/REPORT.md','VISUAL.md'],['design/diff/contracts.json','contracts.json'],['design/diff/contracts-production.json','contracts-production.json'],['artifacts/perf/final/report.json','lighthouse.json'],['artifacts/browser-verification.json','browser.json'],['artifacts/pwa.json','pwa.json'],['artifacts/pages-404.json','pages-404.json'],['artifacts/audit-site.json','audit-site.json'],['artifacts/link-check.json','links.json']])fs.copyFileSync(source,'docs/verification/v3/'+target);
const unit=fs.readFileSync(latest('unit').log,'utf8').replace(/\x1b\[[0-9;]*m/g,''),e2e=fs.readFileSync(latest('e2e').log,'utf8').replace(/\x1b\[[0-9;]*m/g,'');
const table='| Screen | Desktop % | Tablet % | Mobile % |\n|---|---:|---:|---:|\n'+perScreen.map(r=>`| ${r.screen} | ${r.desktop.toFixed(4)} | ${r.tablet.toFixed(4)} | ${r.mobile.toFixed(4)} |`).join('\n');
const perfTable='| Route | Performance | Accessibility | Best practices | SEO | LCP ms | Harsh performance |\n|---|---:|---:|---:|---:|---:|---:|\n'+primary.map(r=>`| ${r.route} | ${r.performance} | ${r.accessibility} | ${r['best-practices']} | ${r.seo} | ${Math.round(r.lcpMs)} | ${harsh.find(h=>h.route===r.route)?.performance??'unmeasured'} |`).join('\n');
const js=browser.map(r=>`${r.lang}: ${(r.js.gzipBytes/1024).toFixed(2)} KiB total / ${(r.js.criticalGzipBytes/1024).toFixed(2)} KiB before LCP`).join('; ');
const report=`# Verification — ${date} (Amendment 5)\n\nRelease gates: **${passed?'PASS':'HOLD'}**. Measurements use the local static build. Deployment status is recorded in DEPLOY.md.\n\n| Check | Observed result |\n|---|---|\n${expectedGates.map(name=>`| ${name} | ${latest(name)?.code===0?'PASS':'FAIL or missing'} |`).join('\n')}\n| Unit / browser tests | ${unit.match(/Tests\s+(\d+) passed/)?.[1]??'see log'} / ${e2e.match(/(\d+) passed/)?.[1]??'see log'} |\n| Published / held seeds | ${apps.length} / ${backlog} |\n| Source icons / monograms | ${fetchedIcons} / ${apps.length-fetchedIcons} |\n| Routes | ${wilayas} wilaya pages; ${products} product pages; postal redirects in both locales |\n| Immutable original baseline | ${oldBaselineClean?'unchanged':'CHANGED'} |\n| Pixel failures | ${failedVisual} of 36 |\n| Style / geometry mismatches | ${fixture.mismatches.length} fixture; ${production.mismatches.length} production |\n| JavaScript gzip | ${js} |\n| Site audit | ${audit.errors.length} failures |\n| PWA | ${pwa.precached} precached assets; version ${pwa.version} |\n| Weekly-style GET observations | ${links.results.filter(r=>r.status==='live'||r.status==='redirect').length} responding; ${links.results.filter(r=>r.status==='unknown').length} unknown; ${links.results.filter(r=>r.status==='broken').length} confirmed broken |\n\n## Visual matrix\n\n${table}\n\nGate A compares the shared-component frozen fixtures with the owner-authorized baseline-v2. Original screenshots remain unchanged. Limits are 1% desktop, 1.75% tablet and 2.5% mobile. Gate B checks computed styles; the secondary web CTA is exercised on the payment record because the published BaridiMob has verified store channels only. Gate C permits 2px geometry variance and requires identical grid column counts.\n\n## Lighthouse mobile\n\n${perfTable}\n\nDefault mobile is the Amendment 4/5 primary gate: 90/100/95/95. The secondary profile uses 300ms RTT, 700Kbit/s and 4× CPU slowdown; target 75. Resource lists and actual configurations are in verification/v3/lighthouse.json. JS budgets include inline scripts: 150KiB total and 60KiB before LCP.\n\n## Observed limits\n\nThe catalogue contains only successfully fetched, provenance-backed HTTPS channels; dates refer to those actual observations. A later unknown response is reported without inventing a broken status. Cost, Arabic interface support and local availability remain unverified where labeled.\n\nWithout JavaScript the catalogue is readable in pages of 48; GET queries do not filter static HTML. Search loads Pagefind and result chunks on demand. The keyboard walkthrough covers map arrows, the 69-item text list, result navigation, sheet focus trapping, Escape and history restoration. Offline checks cover previously visited wilaya/product pages and an unvisited-page fallback after service worker installation. A first-ever offline visit is unsupported.\n\nCitizen risks: external channels can become unavailable after checking; national classification does not establish local availability; public pages do not verify authenticated functions, costs or language coverage.\n`;
if(!fs.existsSync('docs/history/v2/VERIFICATION.md')){
  fs.mkdirSync('docs/history/v2',{recursive:true});
  fs.writeFileSync('docs/history/v2/VERIFICATION.md',execFileSync('git',['show','0a75c37a9eb5cbe8c3a232a52e4b602242464cfa:docs/VERIFICATION.md'],{encoding:'utf8'}));
}
fs.writeFileSync('docs/VERIFICATION.md',report.replace('(Amendment 5)',`(Amendment 5, v${version})`)+`\nHosted CI: ${hosted.url}. Both visual and quality jobs passed on ${hosted.headSha}; only documentation/report-generation changes are permitted after this source check. The earlier v3.0.0 tag is retained with its failed hosted checks; v${version} contains the CI corrections.\n`);
fs.writeFileSync('docs/verification/v3/summary.json',JSON.stringify({date,version,hostedCI:hosted.url,releaseEligible:passed,products:apps.length,backlogged:backlog,fetchedIcons,failedVisual,perScreen,wilayas,productPages:products,js:browser.map(r=>({lang:r.lang,gzipKiB:r.js.gzipBytes/1024,criticalGzipKiB:r.js.criticalGzipBytes/1024}))},null,2)+'\n');
fs.writeFileSync('docs/PERF-V3.md',`# Amendment 5 performance\n\n${perfTable}\n\n${js}. Full resource traces: verification/v3/lighthouse.json and browser.json. Historical v2 measurements remain in PERF.md.\n`);
console.log(report);if(!passed)process.exitCode=1;
