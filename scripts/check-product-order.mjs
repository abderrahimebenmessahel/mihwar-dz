import fs from 'node:fs';
import path from 'node:path';
import {parse} from 'parse5';
import {files} from './check-allowlist.mjs';
import {compareProducts,compareWilayaProducts,sortProducts,homeProducts} from '../src/lib/product-order.mjs';

export function assertListingOrder(products,code=null){
  for(let index=1;index<products.length;index++){
    if(compareWilayaProducts(products[index-1],products[index],code)>0)throw Error(`Gate E6: listing not mobile-first at ${products[index-1].id}/${products[index].id}`);
  }
}
const attrs=node=>Object.fromEntries((node.attrs??[]).map(attribute=>[attribute.name,attribute.value]));
const find=(node,predicate)=>predicate(node)?node:(node.childNodes??[]).map(child=>find(child,predicate)).find(Boolean);
export function checkPublishedListings(apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'))){
  const byId=new Map(apps.map(app=>[app.id,app])),rows=[];
  for(const file of files('dist').filter(file=>file.endsWith('.html'))){
    const route=path.relative('dist',file).replaceAll(path.sep,'/').replace(/(^|\/)index\.html$/,'').replace(/\/+$/,'');
    const plain=route.replace(/^fr(?:\/|$)/,'');
    if(!/^(?:|apps(?:\/page\/\d+)?|search|wilaya\/\d+(?:\/page\/\d+)?)$/.test(plain))continue;
    const code=Number(plain.match(/^wilaya\/(\d+)/)?.[1])||null,page=Number(plain.match(/\/page\/(\d+)$/)?.[1]??1);
    const ids=[],walk=node=>{
      const a=attrs(node);
      if((a.class??'').split(/\s+/).includes('list-item-stagger')){
        const id=a['data-app']??attrs(find(node,child=>'data-app' in attrs(child))??{})['data-app'];
        if(id)ids.push(id);
      }
      for(const child of node.childNodes??[])walk(child);
    };
    walk(parse(fs.readFileSync(file,'utf8')));
    const products=ids.map(id=>{const product=byId.get(id);if(!product)throw Error(`Gate E6: unknown listing record ${id}`);return product;});
    assertListingOrder(products,code);
    const pool=code?apps.filter(app=>app.coverage==='national'||app.coverage.includes(code)).sort((a,b)=>compareWilayaProducts(a,b,code)):sortProducts(apps);
    const expected=plain===''?homeProducts(apps):pool.slice((page-1)*24,page*24);
    if(ids.join()!==expected.map(app=>app.id).join())throw Error(`Gate E6: listing membership/page order differs: /${route}/`);
    rows.push({route:`/${route}${route?'/':''}`,products:ids.length});
  }
  // Client searches use the same real channel kinds and ranks as server listings.
  const manifest=JSON.parse(fs.readFileSync('dist/search-index/manifest.json','utf8'));
  for(const app of apps){const metadata=manifest.records[app.id];if(!metadata||compareProducts(app,metadata)!==0||JSON.stringify(metadata.channels)!==JSON.stringify(app.channels.map(({kind})=>({kind}))))throw Error(`Gate E6: search ordering metadata differs: ${app.id}`);}
  if(!rows.length)throw Error('Gate E6: no production listings checked');
  fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync('artifacts/product-order.json',JSON.stringify({listings:rows.length,rows,errors:[]},null,2)+'\n');
  console.log(`Gate E6 PASS: ${rows.length} production listings and search metadata use the mobile-first comparator.`);
  return rows;
}
