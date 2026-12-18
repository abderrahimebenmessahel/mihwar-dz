import type {FilterState,Lang} from '../types/mihwar';
type SearchResult={id:string;data:()=>Promise<{url:string}>};
type Pagefind={init?:()=>Promise<void>;search:(q:string|null,options:unknown)=>Promise<{results:SearchResult[]}>};
let engine:Promise<Pagefind>|undefined,sequence=0,results:SearchResult[]=[],offset=0,activeLang:Lang='ar';
const indexUrl='/pagefind/pagefind.js';
const getEngine=()=>engine??=(import(/* @vite-ignore */ indexUrl) as Promise<Pagefind>);
const grid=()=>document.querySelector<HTMLElement>('[data-results]');
async function renderResults(append=false){
  const ticket=sequence,root=grid();if(!root)return;
  const batch=results.slice(offset,offset+48),data=await Promise.all(batch.map(async result=>{const hit=await result.data(),id=new URL(hit.url,location.origin).pathname.split('/').filter(Boolean).at(-1);const response=await fetch(`/catalogue/${activeLang}/items/${id}.json`);if(!response.ok)throw Error('Card unavailable');return (await response.json()).html as string;}));
  if(ticket!==sequence)return;
  if(!append)root.replaceChildren();root.insertAdjacentHTML('beforeend',data.join(''));offset+=batch.length;
  root.hidden=results.length===0;document.querySelectorAll<HTMLElement>('[data-empty]').forEach(el=>el.hidden=results.length!==0);
  const more=document.querySelector<HTMLAnchorElement>('[data-load-more]');if(more){more.hidden=offset>=results.length;more.dataset.search='true';}
}
export async function searchCatalogue({query,filters,lang,selectedWilaya}:{query:string;filters:FilterState;lang:Lang;selectedWilaya:number|null}){
  const ticket=++sequence,root=grid();if(!root)return;activeLang=lang;root.setAttribute('aria-busy','true');
  document.querySelectorAll<HTMLElement>('[data-search-error]').forEach(el=>el.hidden=true);
  try{
    const pagefind=await getEngine(),facets:Record<string,string|string[]>={language:lang};
    if(filters.category)facets.category=filters.category;if(filters.freeOnly)facets.free='yes';if(filters.arabicOnly)facets.arabic='yes';
    if(selectedWilaya)facets.coverage=['national',String(selectedWilaya).padStart(2,'0')];
    // Pagefind handles Arabic/French tokenisation. Wilaya names and codes refer to
    // coverage, rather than making a national product repeat 69 names in its copy.
    const {WILAYAS}=await import('../data/wilayas');
    const normal=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/[أإآٱ]/g,'ا').toLowerCase().trim();
    const wilaya=WILAYAS.find(w=>normal(query)===normal(w.nameAr)||normal(query)===normal(w.nameFr)||query===String(w.code).padStart(2,'0'));
    if(wilaya)facets.coverage=['national',String(wilaya.code).padStart(2,'0')];
    const terms=normal(query).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    // Pagefind's partial-word fallback can turn an unknown word into a common
    // prefix ("unmatched" -> "un"). Exact tokens, intersected by ID, retain
    // multi-word AND search without downloading every result's full document.
    const queries=wilaya||!terms?[null]:[...new Set(terms.split(/\s+/))].map(term=>`"${term}"`);
    const found=await Promise.all(queries.map(term=>pagefind.search(term,{filters:facets})));if(ticket!==sequence)return;
    const remaining=found.slice(1).map(r=>new Set(r.results.map(hit=>hit.id)));
    results=found[0].results.filter(hit=>remaining.every(ids=>ids.has(hit.id)));offset=0;root.dataset.filtered='true';await renderResults();
    document.querySelectorAll<HTMLElement>('[data-result-count]').forEach(el=>el.textContent=lang==='fr'?`${results.length} applications`:`${results.length} تطبيق`);
    const url=new URL(location.href);for(const [k,v] of Object.entries({q:query,category:filters.category,free:filters.freeOnly?'1':null,arabic:filters.arabicOnly?'1':null,wilaya:filters.wilayaOnly?String(selectedWilaya??31):null})){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);}history.replaceState(history.state,'',url);
  }catch{const notice=document.querySelector<HTMLElement>('[data-search-error]');if(notice)notice.hidden=false;}
  finally{if(ticket===sequence)root.removeAttribute('aria-busy');}
}
export async function loadMore(anchor:HTMLAnchorElement){
  if(anchor.dataset.loading)return;anchor.dataset.loading='true';anchor.setAttribute('aria-busy','true');
  try{
    if(anchor.dataset.search)await renderResults(true);
    else{const response=await fetch(anchor.dataset.chunk!);if(!response.ok)throw Error('Chunk unavailable');const chunk=await response.json();grid()?.insertAdjacentHTML('beforeend',chunk.html);if(chunk.next){anchor.dataset.chunk=chunk.next;anchor.href=chunk.nextRoute;}else anchor.hidden=true;}
  }catch{location.assign(anchor.href);}finally{delete anchor.dataset.loading;anchor.removeAttribute('aria-busy');}
}
