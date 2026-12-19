import fs from 'node:fs';
import {hostOf} from './lib/discovery.mjs';
const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const icons=JSON.parse(fs.readFileSync('data/icons.json','utf8'));
const fetched=apps.filter(app=>icons[app.id]?.kind==='fetched').length;
const failed=apps.filter(app=>icons[app.id]?.kind!=='fetched');
const hosts=new Map();
 for(const app of failed){const channel=app.channels.find(channel=>channel.primary),url=channel.url??app.entryUrl,host=url?hostOf(url):'no-entry-url';hosts.set(host,(hosts.get(host)??0)+1);}
const failedHosts=[...hosts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([host,count])=>({
    host,products:count,failures:failed.filter(app=>{const channel=app.channels.find(channel=>channel.primary);return (channel.url??app.entryUrl)?hostOf(channel.url??app.entryUrl)===host:host==='no-entry-url';}).map(app=>({
      id:app.id,entryUrl:app.channels.find(channel=>channel.primary).url??app.entryUrl,attempts:(icons[app.id].attempts??[]).map(({url,status,error})=>({url,status,error})),
  })),
}));
const report={published:apps.length,fetched,monogram:failed.length,percentage:Math.round(fetched/apps.length*10000)/100,topFailedHosts:failedHosts.slice(0,10),failedHosts};
fs.writeFileSync('data/icon-fetch-report.json',JSON.stringify(report,null,2)+'\n');
const lines=['# Product icon retrieval','',`${fetched} source icons; ${failed.length} monograms; ${report.percentage}% of ${apps.length} published products. Amendment 9 makes coverage opportunistic, with no acceptance threshold.`,
  '','The original pass used resolved store listing og:image, site apple-touch-icon, site icon and favicon paths. The Amendment 9 retry targets only the 22 original monograms, trying same-host manifest icons and then same-host og:image. Third-party URLs and redirects are rejected before fetching. Existing fetched icons and unsuccessful monogram image bytes stay unchanged. The retry report is data/icon-amendment9-report.json. ICO frames are decoded before Sharp validates dimensions; each accepted image is converted to committed 64/128 WebP files. Visitors never fetch external images.',
  '','Sub-32px defaults, non-image responses, images over 2 MB, and monochrome placeholders under 1 KB are rejected. The 16-million-pixel decode limit avoids allocating unbounded image buffers. Status 200 can therefore still mean an unusable icon. A missing HTTP status means no response arrived.',
  '','## Hosts with no accepted icon','',
  'The first ten rows are the requested top-ten report; the remaining rows explain every other monogram. All failure attempts and HTTP status codes are retained in data/icons.json and data/icon-fetch-report.json.',
  '','| Host | Products | Attempt status and cause |','|---|---:|---|',
  ...failedHosts.map(row=>`| ${row.host} | ${row.products} | ${row.failures.flatMap(failure=>failure.attempts.map(attempt=>`${attempt.status??'no response'}: ${attempt.error??'response received'}`)).join('; ')} |`),
  '','Entry-page review establishes product identity. It does not establish third-party icon ownership, authenticated features or current service availability. Source image URLs, source entry pages and fetch timestamps are retained in data/icons.json.',''];
fs.writeFileSync('docs/ICONS.md',lines.join('\n'));
console.log(`Icons: ${fetched} fetched, ${failed.length} monograms (${report.percentage}%). Report: data/icon-fetch-report.json`);
