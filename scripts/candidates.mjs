// Raw crawl appendix only. Platform publication is owned by promote.mjs.
import fs from 'node:fs';
import {normalise,categoryFor} from './lib/discovery.mjs';
const discovery=JSON.parse(fs.readFileSync('data/discovery.json','utf8'));
const source=[...(discovery.legacy?.links??[]),...discovery.links,...(discovery.rawUrls??[]).map(url=>({url}))];
const rows=[...new Map(source.map(link=>[normalise(link.url),{url:link.url,key:normalise(link.url),category:categoryFor(link.url)}])).values()];
fs.writeFileSync('data/candidates.json',JSON.stringify(rows,null,2)+'\n');
console.log(`${rows.length} raw distinct URLs; these are not products. Run promote.mjs --dry-run for platform identities.`);
