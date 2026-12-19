import fs from 'node:fs';

const text='# Discovery proposals\n\nPromotion is disabled for v5.0.0. Human reviewed seed rows are authored in `data/seed-catalogue.json`; this command never writes to `content/`.\n';
fs.mkdirSync('docs',{recursive:true});fs.writeFileSync('docs/PROPOSALS.md',text);console.log('Promotion is proposal-only; wrote docs/PROPOSALS.md.');
