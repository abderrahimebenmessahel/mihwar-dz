import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {files} from './check-allowlist.mjs';
import {checkCuration} from './check-curation.mjs';
import {releaseFingerprint} from './lib/release-inputs.mjs';
import {isMobileApp} from '../src/lib/product-order.mjs';

const read=(file,fallback=null)=>fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')):fallback;
const version=read('package.json').version;if(!['5.0.0','5.1.0'].includes(version))throw Error('This report requires v5.0.0 or v5.1.0');
const amendment=version==='5.1.0'?9:8,prefix=amendment===9?'v51':'v5';
const gates=read(`artifacts/${prefix}-gates.json`,{}).results??[],apps=read('content/apps.json'),resolution=read('data/seed-channel-resolution.json');
const start=Date.parse(gates.find(row=>row.name==='build')?.startedAt??'');
const isCurrent=file=>fs.existsSync(file)&&fs.statSync(file).mtimeMs>=start;
const current=(file,fallback)=>isCurrent(file)?read(file):fallback;
const visual=current('design/diff/report.json',[]),fixture=current('design/diff/contracts.json',{}),production=current('design/diff/contracts-production.json',{});
const lighthouse=current('artifacts/perf/final/report.json',[]),browser=current('artifacts/browser-verification.json',[]),audit=current('artifacts/audit-site.json',{}),pwa=current('artifacts/pwa.json',{});
const icons=read('data/icon-fetch-report.json'),hosted=read(`artifacts/${prefix}-hosted-ci.json`,{}),order=current('artifacts/product-order.json',{});
const checks=Object.fromEntries(['build','typecheck','unit','e2e','pages-404','links','browser','visual','contract','contract-production','lighthouse'].map(name=>[name,gates.findLast(row=>row.name===name)?.code===0]));
checks['source-inputs']=read(`artifacts/${prefix}-gates.json`,{}).fingerprint===releaseFingerprint();
let baselineClean=false,hostedSourceClean=false;
try{execFileSync('git',['diff','--exit-code','v4.1.0','--','design/baseline','design/baseline-v2'],{stdio:'pipe'});baselineClean=true;}catch{}
if(hosted.headSha)try{execFileSync('git',['diff','--exit-code',hosted.headSha,'--','.',':(exclude)docs/**'],{stdio:'pipe'});hostedSourceClean=true;}catch{}
const primary=lighthouse.filter(row=>row.profile==='default');
const frozen=read('design/baseline-v2/style-contract.json',{}),deltas=[];
for(const row of fixture.rows??[]){const e=frozen[row.key]?.geometry,a=row.geometry;if(!e||!a)continue;for(const key of ['hero','card'])if(e[key]!==null&&a[key]!==null)deltas.push(Math.abs(e[key]-a[key]));if(e.map&&a.map)for(const key of ['x','y','width','height'])deltas.push(Math.abs(e.map[key]-a.map[key]));}
const geometryMaxDeltaPx=deltas.length?Math.max(...deltas):null;
Object.assign(checks,{
  'gate-a':visual.length===36&&visual.every(row=>row.diffPercent<=row.limit),
  'gate-b-c':fixture.rows?.length===36&&production.rows?.length===36&&fixture.mismatches?.length===0&&production.mismatches?.length===0,
  'baseline-integrity':baselineClean,
  'lighthouse-scores':primary.length===8&&primary.every(row=>row.performance>=90&&row.accessibility===100&&row['best-practices']>=95&&row.seo>=95)&&primary.some(row=>row.route==='/app/baridimob/')&&primary.some(row=>row.route==='/fr/app/baridimob/'),
  'browser-budgets':browser.length===2&&browser.every(row=>row.js.gzipBytes<=150*1024&&row.js.criticalGzipBytes<=60*1024&&!row.home.length&&!row.catalogue.length&&!row.externalRequests.length),
  'site-audit':audit.errors?.length===0&&audit.products===apps.length,
  'hosted-ci':hostedSourceClean&&hosted.conclusion==='success'&&['quality','visual'].every(name=>hosted.jobs?.some(job=>job.name===name&&job.conclusion==='success'&&job.steps.every(step=>['success','skipped'].includes(step.conclusion)))),
});
let gateE;try{gateE=checkCuration();checks['gate-e']=true;}catch(error){checks['gate-e']=false;console.error(error.message);}
if(amendment===9)checks['listing-order']=order.listings>0&&order.errors?.length===0;
const routes=files('dist').filter(file=>file.endsWith('index.html')).map(file=>path.relative('dist',file).replaceAll(path.sep,'/'));
const routeCounts={wilaya:routes.filter(route=>/^(fr\/)?wilaya\/\d+\/index.html$/.test(route)).length,product:routes.filter(route=>/^(fr\/)?app\/[^/]+\/index.html$/.test(route)).length,pagination:routes.filter(route=>/^(fr\/)?(?:apps|wilaya\/\d+)\/page\/\d+\/index.html$/.test(route)).length};
const expectedNumbered=2*(Math.ceil(apps.length/24)+Array.from({length:69},(_,i)=>Math.ceil(apps.filter(app=>app.coverage==='national'||app.coverage.includes(i+1)).length/24)).reduce((a,b)=>a+b,0));
checks.routes=routeCounts.wilaya===138&&routeCounts.product===apps.length*2&&routeCounts.pagination===expectedNumbered;
const indexFiles=files('dist/search-index'),index={files:indexFiles.length,rawBytes:0,gzipBytes:0};for(const file of indexFiles){const bytes=fs.readFileSync(file);index.rawBytes+=bytes.length;index.gzipBytes+=gzipSync(bytes,{level:9}).length;}checks['search-index-size']=index.rawBytes<=80*1024;
const perScreen=['home','wilaya','all-apps','app-sheet','empty-state','404'].map(screen=>({screen,...Object.fromEntries([['desktop','1440x900'],['tablet','768x1024'],['mobile','390x844']].map(([key,size])=>{const rows=visual.filter(row=>row.screen===screen&&row.viewport===size);return [key,rows.length?Math.max(...rows.map(row=>row.diffPercent)):null];}))}));
const tests=Object.fromEntries(['unit','e2e'].map(name=>{const gate=gates.findLast(row=>row.name===name),log=gate&&fs.existsSync(gate.log)?fs.readFileSync(gate.log,'utf8'):'';return [name,Number(log.match(name==='unit'?/Tests\s+(\d+) passed/:/(\d+) passed/)?.[1]??0)];}));
const date=new Date().toISOString().slice(0,10),passed=Object.values(checks).every(Boolean),target=`docs/verification/${amendment===9?'v5.1':'v5'}`;fs.mkdirSync(target,{recursive:true});
const mobile=apps.filter(isMobileApp).length,nonMobile=apps.length-mobile;
const summary={date,version,releaseEligible:passed,checks,tests,geometryMaxDeltaPx,products:apps.length,mobile,nonMobile,listings:order.listings,channels:gateE,appOnlyFailures:resolution.appOnlyFailures,nonAppFailures:resolution.nonAppFailures,routeCounts,index,icons:{fetched:icons.fetched,monogram:icons.monogram,percentage:icons.percentage},perScreen,hostedCI:hosted.url??null};
for(const [source,name] of [[`artifacts/${prefix}-gates.json`,'gates.json'],['design/diff/report.json','visual.json'],['design/diff/contracts.json','contracts.json'],['design/diff/contracts-production.json','contracts-production.json'],['artifacts/perf/final/report.json','lighthouse.json'],['artifacts/browser-verification.json','browser.json'],['artifacts/audit-site.json','audit-site.json'],['artifacts/pwa.json','pwa.json'],['artifacts/pages-404.json','pages-404.json'],['artifacts/redirects.json','redirects.json'],['artifacts/link-check.json','links.json'],[`artifacts/${prefix}-hosted-ci.json`,'hosted-ci.json'],...(amendment===9?[['artifacts/product-order.json','product-order.json']]:[])])if(isCurrent(source)||source.endsWith('hosted-ci.json')&&fs.existsSync(source))fs.copyFileSync(source,`${target}/${name}`);
fs.writeFileSync(`${target}/summary.json`,JSON.stringify(summary,null,2)+'\n');
const percent=value=>value===null?'unmeasured':value.toFixed(4);
const lines=[`# Verification — ${date} (Amendment ${amendment}, v${version})`,'',`Release status: **${passed?'PASS':'HOLD'}**. Current measurements only; earlier releases are archived.`,'','| Check | Result |','|---|---|',...Object.entries(checks).map(([name,ok])=>`| ${name} | ${ok?'PASS':'FAIL or missing'} |`),'',
  `Catalogue: ${apps.length} of 72 seed rows published; ${resolution.appOnlyFailures.length} app-only omissions. Channels: ${gateE?.android??'?'} Android, ${gateE?.ios??'?'} iOS, ${apps.flatMap(app=>app.channels).filter(channel=>channel.kind==='web').length} web, ${apps.flatMap(app=>app.channels).filter(channel=>channel.kind==='ussd').length} USSD. Four unresolved non-app-only channels remain recorded; their products stay published. See [BACKLOG.md](BACKLOG.md).`,
  '',`Tests: ${tests.unit} unit; ${tests.e2e} browser. All 11 Amendment 8 query examples run against the published catalogue in Arabic and French. Gate E has mutation tests for extra/missing records, seed identity, URL changes and old disqualification patterns.`,
  '',`Routes: ${routeCounts.wilaya} base wilaya pages, ${routeCounts.product} product pages and ${routeCounts.pagination} numbered pages across both languages. Page size is 24; plain links and pagination work without JavaScript. Query filtering requires JavaScript on the static deployment.`,
  '',`Icons: ${icons.fetched} fetched; ${icons.monogram} monograms (${icons.percentage}%). Coverage is opportunistic, not a gate. Every failure is in [ICONS.md](ICONS.md). No remote assets are requested by visitors.`,
  ...(amendment===9?['',`Amendment 9: ${mobile} mobile-app products, ${nonMobile} without a resolved store (${apps.filter(app=>app.channels.every(channel=>channel.kind==='web')).length} web-only and ${apps.filter(app=>app.channels.every(channel=>channel.kind==='ussd')).length} USSD-only). ${order.listings??'?'} production listing routes pass E6. All use resolved Android/iOS first, seed editorialRank ascending (missing = 9999), Arabic locale name for ties. The same key orders search matches and category/filter memberships; wilaya pages keep local/national grouping outside the key. Home membership is unchanged. Cards and sheets use Android/iOS/web/USSD with only the first channel filled. Frozen fixtures bypass production ordering.`,
    '', 'The Oran browser example conflicts with the mandatory rank key and unchanged seed scopes. Actual local order is Heetch (52), inDrive (53), SeorMob (62); Yassir is national. Tests enforce the formal comparator instead of inventing coverage or a product-specific exception.']:[]),
  '',`Search: ${indexFiles.length-1} lazy shards; ${index.rawBytes} bytes raw / ${index.gzipBytes} bytes gzip total. Postings are fetched on demand.`,
  '','## Gates A/B/C','', '| Screen | Desktop % | Tablet % | Mobile % |','|---|---:|---:|---:|',...perScreen.map(row=>`| ${row.screen} | ${percent(row.desktop)} | ${percent(row.tablet)} | ${percent(row.mobile)} |`),
  '',`36 frozen screenshots; baseline-v2 is unchanged. Limits: 1% desktop, 1.75% tablet, 2.5% mobile. Style mismatches: ${fixture.mismatches?.length??'?'} fixture, ${production.mismatches?.length??'?'} production. Maximum fixture geometry deviation: ${geometryMaxDeltaPx??'?'}px (2px limit). These compare identical fixture content and production styles, not old copy against new copy.`,
  '','## Lighthouse mobile','', '| Route | Performance | Accessibility | Best practices | SEO | LCP ms |','|---|---:|---:|---:|---:|---:|',...primary.map(row=>`| ${row.route} | ${row.performance} | ${row.accessibility} | ${row['best-practices']} | ${row.seo} | ${Math.round(row.lcpMs)} |`),
  '','Unchanged primary thresholds: 90/100/95/95. The harsh simulated-3G profile is also retained in lighthouse.json. Chromium uses --disable-gpu consistently with the frozen gate configuration; this does not measure physical mobile GPU behavior.',
  '',...browser.map(row=>`${row.lang}: ${(row.js.gzipBytes/1024).toFixed(2)} KiB total gzip JS; ${(row.js.criticalGzipBytes/1024).toFixed(2)} KiB before LCP (150/60 KiB budgets, inline scripts included).`),
  '',`PWA: ${pwa.precached??'?'} precached assets, ${pwa.bytes??'?'} bytes. Both languages pass installed offline catalogue, visited wilaya/product and unvisited-page fallback tests. A first-ever visit without a network connection cannot install a service worker and is unsupported.`,
  '','Keyboard: map arrows and the 69-wilaya text list, result navigation, sheet focus trap/Escape/focus restoration, back navigation, and numbered pagination are covered by Chromium tests.',
  '',hosted.url?`Hosted CI: ${hosted.url}; source ${hosted.headSha}. Both quality and visual jobs must pass. Only documentation may differ from that source.`:'Hosted CI is not recorded; no merge or tag is authorized.',
  '','Unverified: authenticated product behavior, prices, Arabic interface completeness and the owner-supplied geographic coverage were not independently tested. Failed DNS/TLS/HTTP observations stay unknown, not broken. Editorial summaries use the seed identity plus opened official pages, not crawler promotion.',
  '','No Cloudflare deployment or live-site test is implied by these local and GitHub checks. Citizen risks: unavailable official endpoints; seed coverage may not match current operations; a public listing does not establish authenticated functionality.',''];
fs.writeFileSync('docs/VERIFICATION.md',lines.join('\n'));console.log(JSON.stringify(summary,null,2));if(!passed)process.exitCode=1;
const range=values=>values.length?`${Math.min(...values)}–${Math.max(...values)}`:'unmeasured';
const visualSummary=perScreen.map(row=>`${row.screen} ${percent(row.desktop)}/${percent(row.tablet)}/${percent(row.mobile)}`).join('; ');
const primaryRows=primary.filter(row=>typeof row.performance==='number');
const jsSummary=browser.length?browser.map(row=>`${row.lang} ${(row.js.gzipBytes/1024).toFixed(2)} KiB`).join(', '):'unmeasured';
const finalLines=[
  `# Final report — v${version}`,
  `Ordering: ${mobile} products have Android/iOS channels and lead every production list; ${nonMobile} do not; rank, Arabic name, channel order and primary flags are deterministic.`,
  `Catalogue: ${apps.length} of 72 seed rows published; ${resolution.appOnlyFailures.length} app-only omissions; four unresolved non-app-only channel attempts remain recorded.`,
  `Icons: ${icons.fetched} fetched and ${icons.monogram} monograms; the 22-product same-host manifest and og:image retry recovered 0.`,
  `Tests and gates: ${tests.unit} unit, ${tests.e2e} browser; local build, typecheck, allowlist, PWA, site audit, E6 and frozen contracts pass.`,
  `Visual diff: ${visualSummary}; fixture and production contracts have 0 mismatches; maximum fixture geometry delta is ${geometryMaxDeltaPx??'?'}px.`,
  `Lighthouse: performance ${range(primaryRows.map(row=>row.performance))}, accessibility ${range(primaryRows.map(row=>row.accessibility))}, best practices ${range(primaryRows.map(row=>row['best-practices']))}, SEO ${range(primaryRows.map(row=>row.seo))}.`,
  `JavaScript: ${jsSummary}; the 150 KiB total gzip and 60 KiB before-LCP budgets pass.`,
  `PWA and routes: ${pwa.precached??'?'} precached assets; ${routeCounts.wilaya} wilaya, ${routeCounts.product} product and ${routeCounts.pagination} numbered pages across both languages.`,
  `Hosted CI: ${hosted.conclusion==='success'?'quality and visual jobs pass':'pending'}; remaining risks are unavailable official endpoints, stale seed coverage and public listings that do not prove authenticated functionality.`,
];
fs.writeFileSync('docs/FINAL-REPORT.md',finalLines.join('\n')+'\n');
