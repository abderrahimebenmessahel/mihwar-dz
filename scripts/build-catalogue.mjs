import fs from 'node:fs';
import {parse,serializeOuter} from 'parse5';

const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
const attrs=n=>Object.fromEntries((n?.attrs??[]).map(a=>[a.name,a.value]));
const find=(n,p)=>{if(p(n))return n;for(const child of n.childNodes??[]){const f=find(child,p);if(f)return f;}return null;};
const pagesFor=total=>Math.ceil(total/24);
for(const lang of ['ar','fr']){
  const prefix=lang==='fr'?'fr/':'',dir=`dist/catalogue/${lang}/items`;
  fs.mkdirSync(dir,{recursive:true});
  const saved=new Set();
  const saveRoute=(route)=>{
    const html=fs.readFileSync(`dist/${prefix}${route}/index.html`,'utf8');
    const root=find(parse(html),node=>'data-results' in attrs(node));
    for(const card of root?.childNodes??[]){
      if(card.tagName!=='article')continue;
      const id=attrs(find(card,node=>'data-app' in attrs(node)))['data-app'];
      if(!id||saved.has(id))continue;
      fs.writeFileSync(`${dir}/${id}.json`,JSON.stringify({html:serializeOuter(card)}));saved.add(id);
    }
  };
  for(let page=1;page<=pagesFor(apps.length);page++)saveRoute(`apps/page/${page}`);
  for(let code=1;code<=69;code++){
    const total=apps.filter(app=>app.coverage==='national'||app.coverage.includes(code)).length;
    for(let page=1;page<=pagesFor(total);page++)saveRoute(`wilaya/${String(code).padStart(2,'0')}/page/${page}`);
  }
}
fs.mkdirSync('dist/catalogue/products',{recursive:true});
for(const app of apps)fs.writeFileSync(`dist/catalogue/products/${app.id}.json`,JSON.stringify(app));
console.log(`Catalogue: ${apps.length} products; 24-card page snippets generated for both languages.`);
