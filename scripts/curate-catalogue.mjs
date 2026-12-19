import fs from 'node:fs';
import {normalise} from './lib/discovery.mjs';
import {auditCatalogue,qualificationSummary} from './qualify.mjs';

const decisions=JSON.parse(fs.readFileSync('data/curation-decisions.json','utf8'));
const receipts={...JSON.parse(fs.readFileSync('data/verification.json','utf8')),...JSON.parse(fs.readFileSync('data/curation-entry-receipts.json','utf8'))};
const candidates=JSON.parse(fs.readFileSync('data/curation-candidates.json','utf8'));
const discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8'));
const report={records:auditCatalogue(candidates,{receipts,links:[...(discovery.legacy?.links??[]),...discovery.links]}).map(({app,receipt,info,...row})=>row)};
const verifiedReceipts=JSON.parse(fs.readFileSync('data/verification.json','utf8'));
const iconRegistry=fs.existsSync('data/icons.json')?JSON.parse(fs.readFileSync('data/icons.json','utf8')):{};
const sourceById=new Map(candidates.map(app=>[app.id,app]));
const rows=report.records.map(row=>({...row}));
const byId=new Map(rows.map(row=>[row.id,row]));

for(const [id,override] of Object.entries(decisions.manualDemotions)){
  const row=byId.get(id);if(!row)throw Error(`Manual review references missing candidate ${id}`);
  if(row.decision==='kept'){row.decision='demoted';row.rule=override.rule;row.reviewNote=override.reason;}
}
for(const row of rows)if(row.decision==='kept'){
  const confirmation=decisions.confirmations[row.id];
  if(!confirmation)throw Error(`No human confirmation for kept candidate ${row.id}`);
  if(!row.entryOpened)throw Error(`Cannot review unopened entry URL: ${row.id}`);
  row.confirmation=confirmation;
}
for(const id of Object.keys(decisions.confirmations))if(byId.get(id)?.decision!=='kept')throw Error(`Confirmation does not describe a kept candidate: ${id}`);

const mergedDuplicate='my-idoom-5283ba4d',primaryId='my-idoom';
const primaryCandidate=sourceById.get(primaryId),duplicateCandidate=sourceById.get(mergedDuplicate);
if(!primaryCandidate||!duplicateCandidate)throw Error('MY IDOOM store listings required for product de-duplication are missing');
const apps=rows.filter(row=>row.decision==='kept').map(row=>{
  const app=structuredClone(sourceById.get(row.id));
  if(!app)throw Error(`Candidate source missing for ${row.id}`);
  app.editorialStatus='reviewed';
  const icon=iconRegistry[row.id];
  if(icon)app.icon={src:icon.src,credit:icon.credit,sourceUrl:icon.sourceUrl};
  if(row.id===primaryId){
    const extra=duplicateCandidate.channels.find(channel=>channel.primary);
    const receipt=receipts[normalise(extra.url)];
    if(!row.entryOpened||receipt?.status!==200||!receipt.document?.title)throw Error('MY IDOOM Android listing was not opened');
    app.channels=[...app.channels,{...extra,primary:false}];
    app.platforms=[...new Set(app.channels.map(channel=>channel.kind))];
    app.sources=[...new Set([...app.sources,extra.url])];
    app.lastChecked=app.channels.map(channel=>verifiedReceipts[normalise(channel.url)]?.fetchedAt?.slice(0,10)).filter(Boolean).sort().at(-1);
  }
  return app;
});

const finalReport={summary:qualificationSummary(rows),records:rows};
fs.writeFileSync('data/curation-audit.json',JSON.stringify(finalReport,null,2)+'\n');
fs.writeFileSync('content/apps.json',JSON.stringify(apps,null,2)+'\n');

const groups=[
  {name:'Ministries and public services',rank:0,ids:new Set(['droit-mjustice-gov-dz','e-nyaba-mjustice-dz','service-solidarite-gov-dz','tawdif-solidarite-dz','sanedcom-dz','ousraty-dz'])},
  {name:'Public enterprises',rank:1,ids:new Set(['my-idoom','at-payment','tasrihatcom'])},
  {name:'National agencies',rank:2,ids:new Set(['angem-dz','dz-cnr-dz','esvc-arpce-dz','jawdati','play-google-com-store-apps-details-hl-fr-id-dz-cnr-mobi-cis','play-google-com-store-apps-details-id-dz-cnr-cnr','cnas-conventionnement','safqatic-dz','wassitonline-anem-dz','solidarite-nazaha-dz'])},
  {name:'Universities and schools',rank:3,ids:new Set(apps.map(app=>app.id))},
  {name:'Other reviewed products',rank:4,ids:new Set()},
];
const groupFor=id=>groups.find(group=>group.ids.has(id))??groups.at(-1);
const esc=value=>String(value??'').replaceAll('|','\\|').replaceAll('\n',' ');
const demotionCounts=new Map();
for(const row of rows)if(row.decision==='demoted')demotionCounts.set(row.rule,(demotionCounts.get(row.rule)??0)+1);
const byRule=[...demotionCounts].sort((a,b)=>a[0].localeCompare(b[0]));
const lines=[
  '# Amendment 7 catalogue curation','',
  `Reviewed denominator: ${rows.length} candidates. Kept: ${finalReport.summary.kept}. Demoted: ${finalReport.summary.demoted}.`,
  'Every candidate entry URL was attempted and retained with its receipt. A published record is marked `editorialStatus: reviewed` only when its entry returned titled HTML and the product confirmation below was written after reviewing that page.',
  'No product-count target was used. The audit found no local-only product with verified wilaya coverage and no surviving bank product; national coverage is not presented as local availability.','',
  '## Demotions by rule','','| Rule | Count |','|---|---:|',
  ...byRule.map(([rule,count])=>`| \`${rule}\` | ${count} |`),'',
  '## Candidate decisions','','| ID | Host | Opened page title | Decision | Rule fired |','|---|---|---|---|---|',
  ...rows.map(row=>`| \`${esc(row.id)}\` | \`${esc(row.host)}\` | ${esc(row.title)||'—'} | ${row.decision} | \`${esc(row.rule)}\` |`),'',
  '## Reviewed product confirmations','',
];
for(const group of groups){
  const products=rows.filter(row=>row.decision==='kept'&&groupFor(row.id)===group).sort((a,b)=>a.id.localeCompare(b.id));
  if(!products.length)continue;
  lines.push(`### ${group.name}`,'','| ID | Entry URL opened | Product confirmation |','|---|---|---|',...products.map(row=>`| \`${row.id}\` | \`${esc(row.url)}\` | ${esc(row.confirmation)} |`),'');
}
lines.push('## Consolidation','','The two opened MY IDOOM store listings describe the same named product. They are one published record with the verified Apple and Google Play channels; the duplicate candidate is demoted as `editorial-review:duplicate-product`. The two Algérie Télécom payment hosts are likewise represented once, using the product entry selected for the published record.','');
fs.writeFileSync('docs/CURATION.md',lines.join('\n'));
console.log(JSON.stringify({summary:finalReport.summary,published:apps.length,curation:'docs/CURATION.md'},null,2));
