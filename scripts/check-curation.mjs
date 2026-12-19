import fs from 'node:fs';
import {normalise} from './lib/discovery.mjs';
import {auditCatalogue} from './qualify.mjs';

const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const audit=JSON.parse(fs.readFileSync('data/curation-audit.json','utf8'));
const entries=JSON.parse(fs.readFileSync('data/curation-entry-receipts.json','utf8'));
const kept=new Map(audit.records.filter(row=>row.decision==='kept').map(row=>[row.id,row]));
const published=new Set(apps.map(app=>app.id));
const discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8'));
const reclassified=auditCatalogue(apps,{receipts:entries,links:[...(discovery.legacy?.links??[]),...discovery.links]});
for(const row of reclassified)if(row.decision!=='kept')throw Error(`Gate E reclassification rejected ${row.id}: ${row.rule}`);
for(const id of kept.keys())if(!published.has(id))throw Error(`Qualified and reviewed candidate is missing from catalogue: ${id}`);
for(const app of apps){
  const row=kept.get(app.id),receipt=entries[normalise(app.channels.find(channel=>channel.primary).url)];
  if(!row||!row.entryOpened||receipt?.status!==200||!receipt.document?.title)throw Error(`Published entry was not opened successfully: ${app.id}`);
  if(app.editorialStatus!=='reviewed'||!row.confirmation)throw Error(`Published product lacks truthful editorial review: ${app.id}`);
  if(!app.evidenceUrl||!app.evidenceSha256)throw Error(`Published product lacks directory evidence: ${app.id}`);
}
for(const row of audit.records){
  if(row.decision==='kept'&&(!published.has(row.id)||!row.entryOpened))throw Error(`Gate E violation: ${row.id}`);
  if(/^(disallowed-path:|arabic-section-term:|section-title:|non-html-content)/.test(row.rule)&&row.decision==='kept')throw Error(`Disqualified candidate published: ${row.id} (${row.rule})`);
}
if(published.size!==apps.length)throw Error('Duplicate product IDs in catalogue');
console.log(`Curation Gate E: ${apps.length} reviewed products; ${audit.summary.demoted} candidates demoted; all published entries opened with evidence.`);
