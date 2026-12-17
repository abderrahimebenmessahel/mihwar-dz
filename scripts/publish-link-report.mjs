import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const run=args=>execFileSync('gh',args,{encoding:'utf8'});
const report=JSON.parse(fs.readFileSync('artifacts/link-check.json','utf8'));
const failures=report.results.filter(row=>['unknown','broken'].includes(row.status));
const title='Mihwar: observations des liens';
const issues=JSON.parse(run(['issue','list','--state','all','--search',title,'--json','number,title,state']));
const existing=issues.find(issue=>issue.title===title);
const body=`Contrôle GET : ${report.checkedAt}\n\nSeuls deux contrôles consécutifs 404/410 établissent un lien cassé. Les autres échecs restent inconnus. Aucun contenu modifié.\n\n| URL | État | HTTP / raison |\n|---|---|---|\n${failures.map(r=>`| ${r.url} | ${r.status} | ${r.http??r.reason} |`).join('\n')||'| — | Aucun échec | — |'}\n`;
fs.writeFileSync('artifacts/link-issue.md',body);
if(existing){run(['issue','edit',String(existing.number),'--body-file','artifacts/link-issue.md']);if(failures.length&&existing.state==='CLOSED')run(['issue','reopen',String(existing.number)]);if(!failures.length&&existing.state==='OPEN')run(['issue','close',String(existing.number)]);}
else if(failures.length)run(['issue','create','--title',title,'--body-file','artifacts/link-issue.md']);
