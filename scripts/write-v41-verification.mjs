import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {files} from './check-allowlist.mjs';

const read=(file,fallback=null)=>fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')):fallback;
const version=read('package.json').version;
if(version!=='4.1.0')throw Error('This report requires v4.1.0');
const gates=read('artifacts/v41-gates.json',[]),apps=read('content/apps.json');
const runStart=Date.parse(gates.find(row=>row.name==='build')?.startedAt??'');
const isCurrent=file=>fs.existsSync(file)&&fs.statSync(file).mtimeMs>=runStart;
const current=(file,fallback)=>isCurrent(file)?read(file):fallback;
const visual=current('design/diff/report.json',[]),fixture=current('design/diff/contracts.json',{}),production=current('design/diff/contracts-production.json',{});
const lighthouse=current('artifacts/perf/final/report.json',[]),browser=current('artifacts/browser-verification.json',[]);
const audit=current('artifacts/audit-site.json',{}),pwa=current('artifacts/pwa.json',{}),curation=read('data/curation-audit.json');
const iconReport=read('data/icon-fetch-report.json'),hosted=read('artifacts/v41-hosted-ci.json',{});
const expected=['build','typecheck','unit','e2e','pages-404','links','browser','visual','contract','contract-production','lighthouse'];
const checks=Object.fromEntries(expected.map(name=>[name,gates.findLast(row=>row.name===name)?.code===0]));
const unchanged=(ref,paths)=>execFileSync('git',['diff','--exit-code',ref,'--',...paths],{stdio:'pipe'});
let baselineClean=false,hostedSourceClean=false;
try{unchanged('v4.0.0',['design/baseline','design/baseline-v2']);baselineClean=true;}catch{}
if(hosted.headSha)try{unchanged(hosted.headSha,['.',':(exclude)docs/**',':(exclude)scripts/write-v41-verification.mjs']);hostedSourceClean=true;}catch{}
const primary=lighthouse.filter(row=>row.profile==='default');
const frozenGeometry=read('design/baseline-v2/style-contract.json',{}),geometryDeltas=[];
for(const row of fixture.rows??[]){
  const expected=frozenGeometry[row.key]?.geometry,actual=row.geometry;if(!expected||!actual)continue;
  for(const key of ['hero','card'])if(expected[key]!==null&&actual[key]!==null)geometryDeltas.push(Math.abs(actual[key]-expected[key]));
  if(expected.map&&actual.map)for(const key of ['x','y','width','height'])geometryDeltas.push(Math.abs(actual.map[key]-expected.map[key]));
}
const geometryMaxDeltaPx=geometryDeltas.length?Math.max(...geometryDeltas):null;
Object.assign(checks,{
  'gate-a':visual.length===36&&visual.every(row=>row.diffPercent<=row.limit),
  'gate-b-c':fixture.rows?.length===36&&production.rows?.length===36&&fixture.mismatches?.length===0&&production.mismatches?.length===0,
  'baseline-integrity':baselineClean,
  'lighthouse-scores':primary.length===8&&primary.every(row=>row.performance>=90&&row.accessibility===100&&row['best-practices']>=95&&row.seo>=95)&&primary.every(row=>!row.route.includes('/apps/')||row.route.includes('/apps/page/2/')),
  'browser-budgets':browser.length===2&&browser.every(row=>row.js.gzipBytes<=150*1024&&row.js.criticalGzipBytes<=60*1024&&!row.home.length&&!row.catalogue.length&&!row.externalRequests.length),
  'site-audit':audit.errors?.length===0&&audit.products===apps.length,
  'hosted-ci':hostedSourceClean&&hosted.conclusion==='success'&&['quality','visual'].every(name=>hosted.jobs?.some(job=>job.name===name&&job.conclusion==='success'&&job.steps.every(step=>['success','skipped'].includes(step.conclusion)))),
});
try{execFileSync(process.execPath,['scripts/check-curation.mjs'],{stdio:'pipe'});checks['gate-e']=true;}catch{checks['gate-e']=false;}
const routes=files('dist').filter(file=>file.endsWith('index.html')).map(file=>path.relative('dist',file).replaceAll(path.sep,'/'));
const routeCounts={wilaya:routes.filter(route=>/^(fr\/)?wilaya\/\d+\/index.html$/.test(route)).length,product:routes.filter(route=>/^(fr\/)?app\/[^/]+\/index.html$/.test(route)).length,pagination:routes.filter(route=>/^(fr\/)?(?:apps|wilaya\/\d+)\/page\/\d+\/index.html$/.test(route)).length};
checks.routes=routeCounts.wilaya===138&&routeCounts.product===apps.length*2&&routeCounts.pagination===280;
const indexFiles=files('dist/search-index'),index={files:indexFiles.length,rawBytes:0,gzipBytes:0};
for(const file of indexFiles){const bytes=fs.readFileSync(file);index.rawBytes+=bytes.length;index.gzipBytes+=gzipSync(bytes,{level:9}).length;}
checks['search-index-size']=index.rawBytes<=80*1024;
const perScreen=['home','wilaya','all-apps','app-sheet','empty-state','404'].map(screen=>({screen,...Object.fromEntries([['desktop','1440x900'],['tablet','768x1024'],['mobile','390x844']].map(([key,size])=>{const rows=visual.filter(row=>row.screen===screen&&row.viewport===size);return [key,rows.length?Math.max(...rows.map(row=>row.diffPercent)):null];}))}));
const percent=value=>value===null?'unmeasured':value.toFixed(4);
const passed=Object.values(checks).every(Boolean),date=new Date().toISOString().slice(0,10);
const target='docs/verification/v4.1';fs.mkdirSync(target,{recursive:true});
for(const [source,name] of [['artifacts/ci-v41-quality/browser-verification.json','hosted-browser.json'],['artifacts/ci-v41-quality/perf/final/report.json','hosted-lighthouse.json'],['artifacts/ci-v41-visual/report.json','hosted-visual.json']])if(fs.existsSync(source))fs.copyFileSync(source,`${target}/${name}`);
for(const [source,name] of [['artifacts/v41-gates.json','gates.json'],['design/diff/report.json','visual.json'],['design/diff/contracts.json','contracts.json'],['design/diff/contracts-production.json','contracts-production.json'],['artifacts/perf/final/report.json','lighthouse.json'],['artifacts/browser-verification.json','browser.json'],['artifacts/audit-site.json','audit-site.json'],['artifacts/pwa.json','pwa.json'],['artifacts/pages-404.json','pages-404.json'],['artifacts/redirects.json','redirects.json'],['artifacts/link-check.json','links.json'],['artifacts/v41-hosted-ci.json','hosted-ci.json']]){
  if(isCurrent(source)||source==='artifacts/v41-hosted-ci.json'&&fs.existsSync(source))fs.copyFileSync(source,`${target}/${name}`);
  else fs.rmSync(`${target}/${name}`,{force:true});
}
const tests=Object.fromEntries(['unit','e2e'].map(name=>{const gate=gates.findLast(row=>row.name===name);const log=gate&&fs.existsSync(gate.log)?fs.readFileSync(gate.log,'utf8'):'';return [name,Number(log.match(name==='unit'?/Tests\s+(\d+) passed/:/(\d+) passed/)?.[1]??0)];}));
const summary={date,version,releaseEligible:passed,checks,tests,geometryMaxDeltaPx,products:apps.length,demoted:curation.summary.demoted,routeCounts,index,icons:{fetched:iconReport.fetched,monogram:iconReport.monogram,percentage:iconReport.percentage},perScreen,hostedCI:hosted.url??null};
fs.writeFileSync(`${target}/summary.json`,JSON.stringify(summary,null,2)+'\n');
fs.mkdirSync('docs/history/v4.0.0',{recursive:true});
if(!fs.existsSync('docs/history/v4.0.0/VERIFICATION.md'))fs.writeFileSync('docs/history/v4.0.0/VERIFICATION.md',execFileSync('git',['show','v4.0.0:docs/VERIFICATION.md']));
const lines=[`# Verification — ${date} (Amendment 7, v${version})`,'',`Release status: **${passed?'PASS':'HOLD'}**. This report contains current branch measurements. Earlier release results remain in docs/history and docs/verification/v4.`,
  '','| Check | Result |','|---|---|',...Object.entries(checks).map(([name,ok])=>`| ${name} | ${ok?'PASS':'FAIL or missing'} |`),
  '',`Test results: ${tests.unit} unit tests; ${tests.e2e} browser tests. Four named audit regressions: rejects-university-activities-page, rejects-legislation-subpage, rejects-client-at-home-section and rejects-ccomptes-news-heading. Production browser tests cover lazy shards, Arabic queries in French, one-edit matching, AND terms, query clearing, keyboard focus and no-JavaScript pagination.`,
  '',`Catalogue: ${apps.length} kept; ${curation.summary.demoted} demoted from ${curation.records.length} candidates. Every decision and rule is in [CURATION.md](CURATION.md). Gate E reclassifies published entries from opened-page receipts, checks directory evidence and requires the written review. Review of identity does not verify authenticated features, owner, cost, Arabic support or local coverage.`,
  '',`Routes: ${routeCounts.wilaya} base wilaya pages, ${routeCounts.product} product pages, ${routeCounts.pagination} numbered pages; both languages. Catalogue and wilaya pages contain at most 24 cards; each numbered page is self-canonical. Pagination works without JavaScript. Static GET queries require JavaScript for filtering.`,
  '',`Icons: ${iconReport.fetched} fetched, ${iconReport.monogram} monograms (${iconReport.percentage}%). The 70% target is missed. Failed attempts were mostly HTTP 404 (39), then under-32px images (5), one entry timeout and one image above the decode pixel cap. [ICONS.md](ICONS.md) records every remaining host and attempt status. ICO decoding is tested; 16px defaults stay rejected. Frozen visual-fixture icon metadata and assets are preserved separately from production data.`,
  '',`Search: ${indexFiles.length-1} lazy posting shards plus a shared vocabulary/manifest; ${index.rawBytes} bytes raw and ${index.gzipBytes} bytes gzip across all files. No posting shard is precached. Exact, prefix, one-edit fuzzy and substring discovery use the same normalization as the tests. Multi-token queries intersect results. BaridiMob and Poste are absent from the candidate snapshot; their specified examples are isolated unit fixtures, not published products.`,
  '','## Visual gates','',
  '| Screen | Desktop % | Tablet % | Mobile % |','|---|---:|---:|---:|',...perScreen.map(row=>`| ${row.screen} | ${percent(row.desktop)} | ${percent(row.tablet)} | ${percent(row.mobile)} |`),
  '',`Gate B/C mismatches: ${fixture.mismatches?.length??'unmeasured'} fixture; ${production.mismatches?.length??'unmeasured'} production. Maximum fixture geometry deviation: ${geometryMaxDeltaPx??'unmeasured'}px. The 36 frozen fixture screenshots measure shared components against unchanged baseline-v2, with limits 1% desktop, 1.75% tablet, 2.5% mobile. Gate C allows 2px; the production contract compares styles while fixture geometry is checked against the freeze. Changing catalogue content is not a comparison to the former seed records.`,
  '','## Lighthouse mobile','',
  '| Route | Performance | Accessibility | Best practices | SEO | LCP ms |','|---|---:|---:|---:|---:|---:|',...primary.map(row=>`| ${row.route} | ${row.performance} | ${row.accessibility} | ${row['best-practices']} | ${row.seo} | ${Math.round(row.lcpMs)} |`),
  '','Primary thresholds: 90/100/95/95. Local and hosted runs use Chromium with --disable-gpu, as in ADR 043; these measurements do not establish physical mobile GPU behavior. Configurations and resource lists are retained in verification/v4.1/lighthouse.json.',
  '',...browser.map(row=>`${row.lang}: ${(row.js.gzipBytes/1024).toFixed(2)} KiB total JavaScript gzip; ${(row.js.criticalGzipBytes/1024).toFixed(2)} KiB before LCP. Budgets include inline scripts: 150/60 KiB.`),
  '',`PWA: ${pwa.precached??'unmeasured'} precached assets, ${pwa.bytes??'unmeasured'} bytes. Product icons and search postings cache on demand. The browser tests cover installed offline catalogue, a visited wilaya/product and an unvisited-page fallback. A first-ever visit without a network connection is unsupported.`,
  '',`Keyboard walkthrough: the 69-wilaya text list and map arrows, search result navigation, sheet focus trap, Escape close and focus restoration, browser-back restoration, and plain-link pagination are covered in Chromium.`,
  '','## Release and remaining limits','',
  hosted.url?`Hosted CI: ${hosted.url}, source ${hosted.headSha}. The report checks both quality and visual jobs and that only documentation/report generation differs from that source.`:'Hosted CI for this implementation has not been recorded. No earlier hosted result authorizes this release.',
  '','No Cloudflare deployment or live-site verification is claimed: Wrangler reported unauthenticated on 2026-12-19. See [DEPLOY.md](DEPLOY.md) for Pages setup steps.',
  '','Citizen risks: an opened public page can later become unavailable; geographic coverage is unverified; public entry pages do not establish authenticated features, cost or interface language.',''];
fs.writeFileSync('docs/VERIFICATION.md',lines.join('\n'));
console.log(JSON.stringify(summary,null,2));if(!passed)process.exitCode=1;
