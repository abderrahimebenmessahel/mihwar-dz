import fs from 'node:fs';
import {documentInfo,normalise,request} from './lib/discovery.mjs';

const channels=[
  'https://play.google.com/store/apps/details?id=ru.bpc.mobilebank.bpc',
  'https://apps.apple.com/dz/app/baridimob/id1481839638',
];
const receipts=fs.existsSync('data/verification.json')?JSON.parse(fs.readFileSync('data/verification.json','utf8')):{};
const candidates=JSON.parse(fs.readFileSync('data/candidates.json','utf8'));
for(const url of channels){
  const r=await request(url);
  if(r.bytes&&r.status===200&&/html/i.test(r.contentType)){
    const {bytes,...receipt}=r;receipt.document=documentInfo(bytes.toString('utf8'),r.finalUrl);receipts[normalise(url)]=receipt;
  }else receipts[normalise(url)]=r;
  if(!candidates.some(c=>normalise(c.url)===normalise(url)))candidates.push({key:normalise(url),url,parent:'',parentSha256:'',anchor:'BaridiMob official store listing',category:'money',seedChannel:true,parents:[]});
}
fs.writeFileSync('data/verification.json',JSON.stringify(receipts,null,2)+'\n');
fs.writeFileSync('data/candidates.json',JSON.stringify(candidates,null,2)+'\n');
console.log(`Verified ${channels.length} BaridiMob store channels.`);
