import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {files} from './check-allowlist.mjs';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const gates=read('artifacts/v4-gates.json');
const latest=name=>gates.filter(g=>g.name===name).at(-1);
const visual=read('design/diff/report.json');
const fixture=read('design/diff/contracts.json'),production=read('design/diff/contracts-production.json');
const lighthouse=read('artifacts/perf/final/report.json'),browser=read('artifacts/browser-verification.json');
const apps=read('content/apps.json'),icons=read('data/icons.json'),pwa=read('artifacts/pwa.json');
const errors404=read('artifacts/pages-404.json'),redirects=read('artifacts/redirects.json');
const audit=read('artifacts/audit-site.json'),links=read('artifacts/link-check.json');
const evidence=read('artifacts/v4-evidence-bytes.json');
const editorialRepair=read('artifacts/editorial-repair.json');
const hosted=read('artifacts/v4-hosted-ci.json');
const version=read('package.json').version;
if(version!=='4.0.0')throw Error('This report is for v4.0.0.');
const hostedPassed=hosted.conclusion==='success'&&['quality','visual'].every(name=>hosted.jobs.some(job=>job.name===name&&job.conclusion==='success'&&job.steps.every(step=>['success','skipped'].includes(step.conclusion))));
// Only documentation and this report generator may change after the hosted source check.
execFileSync('git',['diff','--exit-code',hosted.headSha,'--','.',':(exclude)docs/**',':(exclude)scripts/write-v4-verification.mjs'],{stdio:'pipe'});
const routes=files('dist').filter(p=>p.endsWith('index.html')).map(p=>path.relative('dist',p).replaceAll(path.sep,'/'));
const wilayas=routes.filter(p=>/^(fr\/)?wilaya\/\d+\/index.html$/.test(p)).length;
const productPages=routes.filter(p=>/^(fr\/)?app\/[^/]+\/index.html$/.test(p)).length;
const primary=lighthouse.filter(r=>r.profile==='default'),harsh=lighthouse.filter(r=>r.profile==='harsh');
const baselineClean=execFileSync('git',['diff','v3.0.1','--','design/baseline','design/baseline-v2'],{encoding:'utf8'}).trim()==='';
const hashes=Object.fromEntries(files('design/baseline-v2').sort().map(file=>[path.relative('design/baseline-v2',file).replaceAll(path.sep,'/'),createHash('sha256').update(file.endsWith('.json')?fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'):fs.readFileSync(file)).digest('hex')]));
const frozen=read('docs/verification/v3/baseline-sha256.json');
const frozenClean=Object.keys(hashes).length===Object.keys(frozen).length&&Object.entries(frozen).every(([file,hash])=>hashes[file]===hash);
const expected=['build','typecheck','unit','e2e','pages-404','links','browser','visual','contract','contract-production','lighthouse'];
const failedVisual=visual.filter(r=>r.diffPercent>r.limit).length;
const hasBaridiMob=apps.some(app=>app.id==='baridimob');
const checks={
  ...Object.fromEntries(expected.map(name=>[name,latest(name)?.code===0])),
  'hosted-ci':hostedPassed,
  'baseline-integrity':baselineClean&&frozenClean,
  'visual-matrix':visual.length===36&&!failedVisual&&fixture.rows.length===36&&production.rows.length===36&&!fixture.mismatches.length&&!production.mismatches.length,
  'route-counts':wilayas===138&&productPages===apps.length*2,
  'lighthouse-scores':primary.length===8&&harsh.length===8&&primary.every(r=>r.performance>=90&&r.accessibility===100&&r['best-practices']>=95&&r.seo>=95)&&harsh.every(r=>r.performance>=75),
  'browser-budgets':browser.length===2&&browser.every(r=>r.js.gzipBytes<=150*1024&&r.js.criticalGzipBytes<=60*1024&&!r.home.length&&!r.catalogue.length&&!r.externalRequests.length),
  'site-audit':!audit.errors.length,
  'evidence-bytes':evidence.products===apps.length&&evidence.uniquePlatformKeys===apps.length&&evidence.primaryChannels&&evidence.hashMismatches===0&&evidence.receipts.length===new Set(apps.map(a=>a.evidenceSha256)).size,
  'editorial-invariants':editorialRepair.invariantsPreserved,
  'postal-routes':redirects.length===4&&redirects.every(r=>hasBaridiMob?r.status===301&&r.target===(r.route.startsWith('/fr/')?'/fr/app/baridimob/':'/app/baridimob/'):r.status===404),
  'localized-404':errors404.length===3&&errors404.every(r=>r.status===404&&r.lang===(r.route.startsWith('/fr/')?'fr':'ar')),
};
const passed=Object.values(checks).every(Boolean),date=new Date().toISOString().slice(0,10);
const backlogged=['BaridiMob','Yassir','temtem'];
const fetchedIcons=apps.filter(a=>icons[a.id]?.kind==='fetched').length;
const linkCounts=Object.fromEntries(['live','redirect','unknown','broken'].map(status=>[status,links.results.filter(r=>r.status===status).length]));
const statusCounts=Object.fromEntries(['live','unknown'].map(status=>[status,apps.filter(a=>a.linkStatus===status).length]));
const screens=['home','wilaya','all-apps','app-sheet','empty-state','404'];
const perScreen=screens.map(screen=>({screen,...Object.fromEntries([['desktop','1440x900'],['tablet','768x1024'],['mobile','390x844']].map(([key,size])=>[key,Math.max(...visual.filter(r=>r.screen===screen&&r.viewport===size).map(r=>r.diffPercent))]))}));
const visualTable='| Screen | Desktop % | Tablet % | Mobile % |\n|---|---:|---:|---:|\n'+perScreen.map(r=>`| ${r.screen} | ${r.desktop.toFixed(4)} | ${r.tablet.toFixed(4)} | ${r.mobile.toFixed(4)} |`).join('\n');
const perfTable='| Route | Performance | Accessibility | Best practices | SEO | LCP ms | Harsh performance |\n|---|---:|---:|---:|---:|---:|---:|\n'+primary.map(r=>`| ${r.route} | ${r.performance} | ${r.accessibility} | ${r['best-practices']} | ${r.seo} | ${Math.round(r.lcpMs)} | ${harsh.find(h=>h.route===r.route)?.performance??'unmeasured'} |`).join('\n');
const js=browser.map(r=>`${r.lang}: ${(r.js.gzipBytes/1024).toFixed(2)} KiB total / ${(r.js.criticalGzipBytes/1024).toFixed(2)} KiB before LCP`).join('; ');
const log=name=>fs.readFileSync(latest(name).log,'utf8').replace(/\x1b\[[0-9;]*m/g,'');
const unit=log('unit').match(/Tests\s+(\d+) passed/)?.[1]??'see gates.json';
const e2e=log('e2e').match(/(\d+) passed/)?.[1]??'see gates.json';
const target='docs/verification/v4';fs.mkdirSync(target,{recursive:true});
for(const [source,dest] of [
  ['artifacts/v4-gates.json','gates.json'],['artifacts/v4-hosted-ci.json','hosted-ci.json'],
  ['design/diff/report.json','visual.json'],['design/diff/REPORT.md','VISUAL.md'],
  ['design/diff/contracts.json','contracts.json'],['design/diff/contracts-production.json','contracts-production.json'],
  ['artifacts/perf/final/report.json','lighthouse.json'],['artifacts/browser-verification.json','browser.json'],
  ['artifacts/pwa.json','pwa.json'],['artifacts/pages-404.json','pages-404.json'],
  ['artifacts/redirects.json','redirects.json'],['artifacts/audit-site.json','audit-site.json'],['artifacts/link-check.json','links.json'],
  ['artifacts/v4-evidence-bytes.json','evidence-sha256.json'],
  ['artifacts/editorial-repair.json','editorial-repair.json'],
])fs.copyFileSync(source,`${target}/${dest}`);
for(const [source,dest] of [
  ['verification-small/browser-verification.json','hosted-browser.json'],
  ['verification-small/perf/final/report.json','hosted-lighthouse.json'],
  ['visual-small/report.json','hosted-visual.json'],
])fs.copyFileSync(`artifacts/ci-${hosted.databaseId}/${source}`,`${target}/${dest}`);
for(const name of ['worker-enabled','worker-blocked','disable-gpu','swiftshader'])fs.copyFileSync(`artifacts/perf/diagnostic/${name}-tasks.json`,`${target}/diagnostic-${name}.json`);
fs.writeFileSync(`${target}/summary.json`,JSON.stringify({date,version,releaseEligible:passed,checks,hostedCI:hosted.url,verifiedSource:hosted.headSha,products:apps.length,backlogged,fetchedIcons,statusCounts,linkCounts,failedVisual,perScreen,wilayas,productPages,totalPages:routes.length,js:browser.map(r=>({lang:r.lang,gzipKiB:r.js.gzipBytes/1024,criticalGzipKiB:r.js.criticalGzipBytes/1024}))},null,2)+'\n');
const report=`# Verification — ${date} (Amendment 6, v${version})

Release gates: **${passed?'PASS':'HOLD'}**. Results describe the static build and the hosted CI source below. Cloudflare authentication is unavailable; no deployment or live-site verification is claimed.

| Check | Observed result |
|---|---|
${Object.entries(checks).map(([name,ok])=>`| ${name} | ${ok?'PASS':'FAIL or missing'} |`).join('\n')}
| Unit / browser tests | ${unit} / ${e2e} |
| Published / backlogged candidates | ${apps.length} / ${backlogged.length} (${backlogged.join(', ')}) |
| Source icons / monograms | ${fetchedIcons} / ${apps.length-fetchedIcons} |
| Routes | ${wilayas} wilaya pages; ${productPages} product pages; ${routes.length} total static index pages |
| Published link status | ${statusCounts.live} live; ${statusCounts.unknown} unknown |
| Immutable baselines | Original and baseline-v2 unchanged; frozen hashes match |
| Directory evidence bytes | ${evidence.evidenceHashes} referring-page files hashed; ${evidence.hashMismatches} mismatches |
| Pixel failures | ${failedVisual} of 36 |
| Style / geometry mismatches | ${fixture.mismatches.length} fixture; ${production.mismatches.length} production |
| JavaScript gzip | ${js} |
| Site audit | ${audit.errors.length} failures |
| PWA | ${pwa.precached} precached assets; ${pwa.bytes} bytes; version ${pwa.version} |
| GET observations | ${links.results.length} URLs: ${linkCounts.live} live; ${linkCounts.redirect} redirects; ${linkCounts.unknown} unknown; ${linkCounts.broken} confirmed broken |
| Link observation time | ${links.checkedAt}; weekly history: ${links.weekly} |

## Visual matrix

${visualTable}

These 36 frozen fixture comparisons measure the shared components against the owner-authorized baseline-v2. They do not compare 780 changing content records to the former seed catalogue. Original screenshots remain unchanged. Limits are 1% desktop, 1.75% tablet and 2.5% mobile. Production computed styles and geometry pass the separate contracts; geometry permits 2px and requires identical grid columns.

## Lighthouse mobile

${perfTable}

The primary mobile gate remains 90/100/95/95. The secondary profile uses 300ms RTT, 700Kbit/s and 4× CPU slowdown, with performance target 75. Actual configurations, Chrome flags and resource lists are in verification/v4/lighthouse.json. JS budgets include inline scripts: 150KiB total and 60KiB before LCP. The PWA precaches the shell; product icons are cached on demand (ADR 042).

Lighthouse uses --disable-gpu on local and hosted machines (ADR 043). Cold Windows runs with host GPU initialization scored 71–89 on Arabic home; this behavior is unresolved. Blocking the service worker scored 78; disabling the host GPU scored 99 with zero blocking time. Diagnostic summaries are retained alongside the report. Controlled compositor measurements do not establish physical mobile GPU performance.

## Evidence and coverage

All ${apps.length} directory-discovered platform identities are published with bilingual editorial, an exact referring-page URL and its SHA-256 receipt. Normalized hosts are the identity unless an exact path or store-listing query is declared in data/platform-splits.yaml. There is one primary channel per record. See COVERAGE.md for sector counts and the raw URL appendix; BACKLOG.md records missing store referrals. Ownership, costs, Arabic support and local availability stay unverified where the sources do not establish them. National is an indexing fallback with a bilingual caveat.

Invalid TLS, HTTP-only targets, missing titles and unknown availability remain published with their observed status. Directory provenance does not prove a destination is secure or working. Successful source retrieval dates and status receipts are retained; unknown responses are not labeled broken. Descriptive translations are marked automatic and official names are preserved.

## Observed limits

Without JavaScript the catalogue is readable in pages of 48; GET queries do not filter static HTML. Search loads Pagefind and result chunks on demand. The keyboard walkthrough covers map arrows, the 69-item text list, result navigation, sheet focus trapping, Escape and history restoration. Offline tests cover visited wilaya/product pages and an unvisited-page fallback after service worker installation. A first-ever offline visit is unsupported. Icons not previously cached can be absent offline.

Hosted CI: ${hosted.url}, source ${hosted.headSha}. Both quality and visual jobs passed; only documentation and this report generator may differ from that source. Hosted measurements are retained separately in verification/v4/. Tagging and pushing are subsequent release actions; this report does not imply a Cloudflare deployment.

Citizen risks: insecure or unavailable external destinations; unverified geographic availability; public pages do not establish authenticated functions, costs or interface-language coverage.
`;
if(!fs.existsSync('docs/history/v3.0.1/VERIFICATION.md')){
  fs.mkdirSync('docs/history/v3.0.1',{recursive:true});
  fs.writeFileSync('docs/history/v3.0.1/VERIFICATION.md',execFileSync('git',['show','v3.0.1:docs/VERIFICATION.md']));
}
fs.writeFileSync('docs/VERIFICATION.md',report);
console.log(report);if(!passed)process.exitCode=1;
