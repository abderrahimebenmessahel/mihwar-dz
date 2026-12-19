import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {allowed,readTiers} from '../src/lib/allowlist.mjs';
import {receiptKey,KNOWN_STORES,storeUrl,seedHosts} from './lib/seed-catalogue.mjs';
import {firstExactTitle} from './lib/store-resolution.mjs';
import {validate} from './validate-content.mjs';
import {orderedChannels} from '../src/lib/product-order.mjs';
import {checkPublishedListings} from './check-product-order.mjs';

const load=file=>JSON.parse(fs.readFileSync(file,'utf8'));
export const disqualifiedUrl=raw=>{const url=new URL(raw);return /univ-|biblio|library/i.test(url.hostname)||/\/(?:activit[eé]|actualit[eé])|\.pdf(?:$|\/)/i.test(decodeURIComponent(url.pathname));};
export function checkCuration(apps=load('content/apps.json')){
  const seeds=load('data/seed-catalogue.json'),receipts=load('data/seed-receipts.json'),resolution=load('data/seed-channel-resolution.json');
  const tiers=readTiers(),seedById=new Map(seeds.map(row=>[row.id,row])),receipt=url=>receipts[receiptKey(url)];
  const fail=message=>{throw Error(`Gate E: ${message}`);};
  const failedAppOnly=new Set((resolution.appOnlyFailures??[]).map(row=>row.id));
  for(const id of failedAppOnly)if(!seedById.get(id)?.url.startsWith('play:')||!resolution.resolved[id]?.failures.some(failure=>failure.kind==='android'))fail(`invalid app-only omission: ${id}`);
  const expected=new Set(seeds.filter(row=>!failedAppOnly.has(row.id)).map(row=>row.id)),published=new Set(apps.map(app=>app.id));
  if(apps.length!==published.size||expected.size!==published.size||[...expected].some(id=>!published.has(id))||[...published].some(id=>!expected.has(id)))fail(`E1 published set differs from seed set (${apps.length}/${expected.size})`);
  if([...tiers.service].sort().join()!==[...seedHosts(seeds)].sort().join())fail('service allowlist differs from seed hosts and resolution stores');
  validate(apps);
  for(const app of apps){
    const seed=seedById.get(app.id),resolved=resolution.resolved[app.id];
    if(app.editorialRank!==seeds.findIndex(row=>row.id===app.id))fail(`E6 editorial rank differs from seed row: ${app.id}`);
    if(!resolved)fail(`missing resolution: ${app.id}`);
    if(app.entryUrl!==resolved.entryUrl)fail(`entry URL changed: ${app.id}`);
    const expectedChannels=resolved.channels.map(channel=>channel.kind==='ussd'?{kind:'ussd',code:channel.code,primary:false}:{kind:channel.kind,url:channel.url,primary:false});
    // Only a non-app-only row with no resolvable channel retains its exact seed page.
    if(!expectedChannels.length&&!seed.url.startsWith('play:'))expectedChannels.push({kind:'web',url:seed.url,primary:false});
    if(JSON.stringify(app.channels)!==JSON.stringify(orderedChannels(expectedChannels)))fail(`channels differ from recorded seed resolution or mobile-first order: ${app.id}`);
    for(const channel of resolved.channels){
      if(channel.kind==='web'&&channel.url!==seed.url)fail(`seed web URL rewritten: ${app.id}`);
      if(['android','ios'].includes(channel.kind)){
        const known=KNOWN_STORES[app.id]?.[channel.kind];
        if(known){if(channel.url!==storeUrl(channel.kind,known))fail(`known store identifier changed: ${app.id}`);}
        else{const search=resolved.searches.find(search=>search.kind===channel.kind);if(!search||!receipt(search.queryUrl)||firstExactTitle(search.results,search.expectedTitle)?.url!==channel.url)fail(`store title was not the first exact match: ${app.id}`);}
      }
    }
    for(const url of [app.entryUrl,...app.channels.filter(channel=>channel.kind!=='ussd').map(channel=>channel.url)]){
      if(disqualifiedUrl(url))fail(`E2 disqualified host or path: ${app.id} ${url}`);
      if(!allowed(url,'service',tiers)||!receipt(url))fail(`E3 unallowlisted or unopened URL: ${app.id} ${url}`);
    }
    for(const size of [64,128])if(!fs.existsSync(path.join('public',app.icon.src.replace(/-64\.webp$/,`-${size}.webp`))))fail(`E4 missing ${size}px icon: ${app.id}`);
    if(!app.icon.credit||!('sourceUrl' in app.icon))fail(`E4 missing icon provenance: ${app.id}`);
    if(!['gov','public','private'].includes(app.owner)||app.scope!=='nat'&&!app.scope.split(',').every(code=>/^\d{1,2}$/.test(code)&&Number(code)>=1&&Number(code)<=69))fail(`E5 invalid owner or scope: ${app.id}`);
  }
  return {published:apps.length,appOnlyFailures:failedAppOnly.size,android:apps.flatMap(app=>app.channels).filter(channel=>channel.kind==='android').length,ios:apps.flatMap(app=>app.channels).filter(channel=>channel.kind==='ios').length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const result=checkCuration();if(process.argv.includes('--site'))checkPublishedListings();console.log(`Gate E PASS: ${result.published} seed records; ${result.appOnlyFailures} app-only failures; ${result.android} Android, ${result.ios} iOS channels.`);}
