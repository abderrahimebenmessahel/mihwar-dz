import fs from 'node:fs';

const text='# Discovery proposals\n\nAmendment 8 makes the seed catalogue authoritative. Discovery is disabled as a publication mechanism. Add a reviewed seed row before any product can enter `content/apps.json`.\n';
fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/PROPOSALS.md',text);console.log('Discovery is proposal-only; wrote docs/PROPOSALS.md.');
