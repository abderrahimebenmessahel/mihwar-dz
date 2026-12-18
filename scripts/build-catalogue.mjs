import fs from 'node:fs';
import {parse,serializeOuter} from 'parse5';
const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const attrs=n=>Object.fromEntries((n?.attrs??[]).map(a=>[a.name,a.value]));
const find=(n,p)=>{if(p(n))return n;for(const child of n.childNodes??[]){const f=find(child,p);if(f)return f;}return null;};
for(const lang of ['ar','fr']){
  const prefix=lang==='fr'?'fr/':'',dir=`dist/catalogue/${lang}`;fs.mkdirSync(`${dir}/pages`,{recursive:true});fs.mkdirSync(`${dir}/items`,{recursive:true});
  const count=Math.ceil(apps.length/48);
  for(let n=1;n<=count;n++){
    const html=fs.readFileSync(`dist/${prefix}apps/${n===1?'':`page/${n}/`}index.html`,'utf8');
    const root=find(parse(html),node=>'data-results' in attrs(node));
    const cards=(root?.childNodes??[]).filter(node=>node.tagName==='article');
    for(const card of cards){const id=attrs(find(card,node=>'data-app' in attrs(node)))['data-app'];fs.writeFileSync(`${dir}/items/${id}.json`,JSON.stringify({html:serializeOuter(card)}));}
    fs.writeFileSync(`${dir}/pages/${n}.json`,JSON.stringify({html:cards.map(serializeOuter).join(''),next:n<count?`/catalogue/${lang}/pages/${n+1}.json`:null,nextRoute:n<count?`/${prefix}apps/page/${n+1}/`:null}));
  }
  for(let code=1;code<=69;code++){
    const wilaya=String(code).padStart(2,'0');
    const total=apps.filter(a=>a.coverage==='national'||a.coverage.includes(code)).length;
    const pageCount=Math.ceil(total/48),chunkDir=`${dir}/wilaya/${wilaya}/pages`;
    if(pageCount<=1)continue;
    fs.mkdirSync(chunkDir,{recursive:true});
    for(let n=2;n<=pageCount;n++){
      const html=fs.readFileSync(`dist/${prefix}wilaya/${wilaya}/page/${n}/index.html`,'utf8');
      const root=find(parse(html),node=>'data-results' in attrs(node));
      const cards=(root?.childNodes??[]).filter(node=>node.tagName==='article');
      fs.writeFileSync(`${chunkDir}/${n}.json`,JSON.stringify({html:cards.map(serializeOuter).join(''),next:n<pageCount?`/catalogue/${lang}/wilaya/${wilaya}/pages/${n+1}.json`:null,nextRoute:n<pageCount?`/${prefix}wilaya/${wilaya}/page/${n+1}/`:null}));
    }
  }
}
fs.mkdirSync('dist/catalogue/products',{recursive:true});for(const app of apps)fs.writeFileSync(`dist/catalogue/products/${app.id}.json`,JSON.stringify(app));
console.log(`Catalogue: ${apps.length} products, ${Math.ceil(apps.length/48)} chunks per language.`);
