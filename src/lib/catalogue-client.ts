import type {FilterState,Lang} from '../types/mihwar';
import {normalizeSearch,tokenizeSearch,tokenMatchMethod,SEARCH_FIELD_WEIGHT} from './search-core.mjs';

type Posting=number[];
type Shard={tokens:Record<string,Posting>};
type Metadata={nameAr:string;nameFr:string;category:string;costFree:boolean;arabicFull:boolean;coverage:'national'|number[];live:boolean};
type Manifest={documents:string[];vocabulary:string[];shards:Record<string,string>;records:Record<string,Metadata>};
type MatchMap=Map<string,Map<string,number>>;
const WEIGHT=SEARCH_FIELD_WEIGHT as Record<string,number>;
const FIELD_NAMES=['name','tagline','category','wilaya','description'];
let manifestPromise:Promise<Manifest>|undefined,sequence=0,lastSignature:string|null=null;
const shardCache=new Map<string,Promise<Shard>>(),cardCache=new Map<string,Promise<string>>(),initialHTML=new WeakMap<HTMLElement,string>();
const initialPath=location.pathname;
const SYNONYMS:Record<string,string[]>={
  [normalizeSearch('بريد')]:['barid'],
  [normalizeSearch('بريدي')]:['barid'],
  [normalizeSearch('سيانس')]:['cnas'],
};
const grid=()=>document.querySelector<HTMLElement>('[data-results]');
const getManifest=()=>manifestPromise??=(fetch('/search-index/manifest.json').then(response=>{if(!response.ok)throw Error('Search manifest unavailable');return response.json();}) as Promise<Manifest>);
async function getShard(manifest:Manifest,initial:string):Promise<Shard>{
  const file=manifest.shards[initial];if(!file)return {tokens:{}};
  let pending=shardCache.get(file);if(!pending){pending=fetch(`/search-index/${file}`).then(response=>{if(!response.ok)throw Error('Search shard unavailable');return response.json();});shardCache.set(file,pending);}
  return pending;
}
function addMatch(target:MatchMap,id:string,field:string,method:number){
  let fields=target.get(id);if(!fields){fields=new Map();target.set(id,fields);}
  const previous=fields.get(field);if(previous===undefined||method<previous)fields.set(field,method);
}
function firstChar(value:string){return Array.from(value)[0]??'';}
function mergeMatches(target:MatchMap,source:MatchMap){
  for(const [id,fields] of source){const current=target.get(id);if(!current){target.set(id,new Map(fields));continue;}for(const [field,method] of fields){const old=current.get(field);if(old===undefined||method<old)current.set(field,method);}}
}
async function matchesForTerm(raw:string,manifest:Manifest):Promise<MatchMap>{
  const query=normalizeSearch(raw),matches:MatchMap=new Map();if(!query)return matches;
  const addPostings=(postings:Posting|undefined,method:number)=>{
    if(!postings)return;
    for(let index=0;index+1<postings.length;index+=2){
      const doc=postings[index]!,field=FIELD_NAMES[postings[index+1]!];
      const id=doc<0?`@wilaya:${-doc}`:manifest.documents[doc];if(id&&field)addMatch(matches,id,field,method);
    }
  };
  // The small shared vocabulary handles typo discovery without replicating every
  // deletion's postings. Only the initials containing actual matches are fetched.
  const candidates=manifest.vocabulary.map(token=>({token,method:tokenMatchMethod(query,token)})).filter(row=>row.method>=0);
  const preferred=candidates.filter(row=>row.method<=2),chosen=preferred.length?preferred:candidates;
  await Promise.all([...new Set(chosen.map(row=>firstChar(row.token)))].map(async initial=>{
    const shard=await getShard(manifest,initial);
    for(const {token,method} of chosen)if(firstChar(token)===initial)addPostings(shard.tokens[token],method);
  }));
  return matches;
}
function expandWilayaMatches(matches:MatchMap,manifest:Manifest){
  const codes=new Map<number,number>();
  for(const id of [...matches.keys()])if(id.startsWith('@wilaya:')){
    const code=Number(id.slice('@wilaya:'.length)),method=Math.min(...[...(matches.get(id)?.values()??[])]);
    codes.set(code,Math.min(codes.get(code)??Infinity,method));matches.delete(id);
  }
  for(const [id,metadata] of Object.entries(manifest.records))for(const [code,method] of codes){
    if(metadata.coverage==='national'||metadata.coverage.includes(code))addMatch(matches,id,'wilaya',method);
  }
}
const paramsFor=(query:string,filters:FilterState,wilaya:number|null)=>{
  const params=new URLSearchParams();if(query)params.set('q',query);if(filters.category)params.set('category',filters.category);if(filters.freeOnly)params.set('free','1');if(filters.arabicOnly)params.set('arabic','1');if(filters.wilayaOnly)params.set('wilaya',String(wilaya??31));return params;
};
function setRobotsNoindex(active:boolean){
  let meta=document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if(active){if(!meta){meta=document.createElement('meta');meta.name='robots';document.head.append(meta);}meta.content='noindex,follow';}
  else if(meta?.content==='noindex,follow')meta.remove();
}
function activePage(){return Number(location.pathname.match(/\/page\/(\d+)\/?$/)?.[1]??new URL(location.href).searchParams.get('p')??1);}
function pageBase(){return location.pathname.replace(/\/page\/\d+\/?$/,'').replace(/\/$/,'')||'/';}
function renderPagination(total:number,page:number,query:URLSearchParams,lang:Lang){
  document.querySelector('[data-search-pagination]')?.remove();
  if(total<=24)return;
  const pages=Math.ceil(total/24),start=Math.max(1,Math.min(page-2,pages-4)),end=Math.min(pages,start+4),base=pageBase();
  const href=(number:number)=>{
    const params=new URLSearchParams(query);let path:string;
    if(/\/search\/?$/.test(base)){path=`${base}/`;params.set('p',String(number));}
    else path=`${base}/page/${number}/`;
    return `${path}?${params.toString()}`;
  };
  const labels=lang==='fr'?{first:'Première',previous:'Précédente',next:'Suivante',last:'Dernière',aria:'Pagination'}:{first:'الأولى',previous:'السابقة',next:'التالية',last:'الأخيرة',aria:'ترقيم الصفحات'};
  const cls='min-w-12 min-h-12 px-3 inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white/[0.04] text-[length:var(--text-xs)] text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.10]';
  const current='min-w-12 min-h-12 px-3 inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-transparent bg-[image:var(--gradient-cta)] text-[length:var(--text-xs)] font-semibold text-white shadow-[var(--glow-button)]';
  const items:string[]=[];
  const link=(number:number,label=String(number),aria?:string)=>`<a class="${cls}" href="${href(number)}"${aria?` aria-label="${aria}"`:''}>${label}</a>`;
  items.push(link(1,labels.first,labels.first));if(page>1)items.push(link(page-1,labels.previous,labels.previous));
  if(start>1){items.push(link(1));if(start>2)items.push('<span aria-hidden="true" class="px-1 text-[var(--text-muted)]">…</span>');}
  for(let number=start;number<=end;number++)items.push(number===page?`<span class="${current}" aria-current="page">${number}</span>`:link(number));
  if(end<pages){if(end<pages-1)items.push('<span aria-hidden="true" class="px-1 text-[var(--text-muted)]">…</span>');items.push(link(pages));}
  if(page<pages)items.push(link(page+1,labels.next,labels.next));items.push(link(pages,labels.last,labels.last));
  const nav=document.createElement('nav');nav.dataset.searchPagination='';nav.setAttribute('aria-label',labels.aria);nav.className='mt-12 mb-6 flex flex-wrap items-center justify-center gap-2';nav.innerHTML=items.join('');
  const root=grid();root?.insertAdjacentElement('afterend',nav);
}
async function cardHTML(id:string,lang:Lang){
  const key=`${lang}:${id}`;let pending=cardCache.get(key);
  if(!pending){pending=fetch(`/catalogue/${lang}/items/${encodeURIComponent(id)}.json`).then(async response=>{if(!response.ok)throw Error('Search result card unavailable');return (await response.json()).html as string;});cardCache.set(key,pending);}
  return pending;
}
async function renderPage(ids:string[],page:number,lang:Lang,total:number,params:URLSearchParams,ticket:number){
  const root=grid();if(!root)return;
  if(!initialHTML.has(root))initialHTML.set(root,root.innerHTML);
  const from=(page-1)*24,batch=ids.slice(from,from+24),html=await Promise.all(batch.map(id=>cardHTML(id,lang)));
  if(ticket!==sequence)return;
  root.replaceChildren();root.insertAdjacentHTML('afterbegin',html.join(''));root.hidden=total===0;root.setAttribute('aria-busy','false');
  document.querySelectorAll<HTMLElement>('[data-empty]').forEach(element=>element.hidden=total!==0);
  document.querySelectorAll<HTMLElement>('[data-result-count]').forEach(element=>element.textContent=lang==='fr'?`${total} applications`:`${total} تطبيق`);
  renderPagination(total,page,params,lang);
}
function updateUrl(query:string,filters:FilterState,wilaya:number|null,resetPage:boolean){
  const url=new URL(location.href),base=pageBase(),params=paramsFor(query,filters,wilaya);
  const sheet=url.searchParams.get('app');if(sheet)params.set('app',sheet);
  if(resetPage){if(/\/search\/?$/.test(base)){url.pathname=`${base}/`;params.delete('p');}else url.pathname=`${base}/page/1/`;}
  url.search=params.toString();history.replaceState(history.state,'',url);
}
export async function searchCatalogue({query,filters,lang,selectedWilaya}:{query:string;filters:FilterState;lang:Lang;selectedWilaya:number|null}){
  const ticket=++sequence,root=grid();if(!root)return;
  if(!initialHTML.has(root))initialHTML.set(root,root.innerHTML);
  const normalizedQuery=normalizeSearch(query),filterKey=JSON.stringify(filters),signature=`${normalizedQuery}|${filterKey}|${selectedWilaya??''}`;
  const changed=lastSignature!==null&&signature!==lastSignature;lastSignature=signature;
  const active=Boolean(normalizedQuery||filters.category||filters.freeOnly||filters.arabicOnly||filters.wilayaOnly);
  if(!active){
    const previousHTML=initialHTML.get(root);if(previousHTML!==undefined)root.innerHTML=previousHTML;
    root.hidden=false;root.removeAttribute('aria-busy');root.removeAttribute('data-filtered');
    document.querySelectorAll<HTMLElement>('[data-empty]').forEach(element=>element.hidden=true);
    document.querySelectorAll<HTMLElement>('[data-pagination]').forEach(element=>element.hidden=false);
    document.querySelector('[data-search-pagination]')?.remove();
    const total=Number(root.dataset.total??0),t=document.documentElement.lang==='fr'?`${total} applications`:`${total} تطبيق`;
    document.querySelectorAll<HTMLElement>('[data-result-count]').forEach(element=>element.textContent=t);
    setRobotsNoindex(false);
    const url=new URL(location.href);url.pathname=initialPath;url.search='';history.replaceState(history.state,'',url);return;
  }
  root.dataset.filtered='true';root.setAttribute('aria-busy','true');
  document.querySelectorAll<HTMLElement>('[data-search-error]').forEach(element=>element.hidden=true);
  document.querySelectorAll<HTMLElement>('[data-pagination]').forEach(element=>element.hidden=true);
  setRobotsNoindex(true);
  const urlPage=activePage(),page=changed?1:urlPage;
  try{
    const manifest=await getManifest();if(ticket!==sequence)return;
    const terms=tokenizeSearch(query),perTerm=await Promise.all(terms.map(async term=>{
      const alternatives=[term,...(SYNONYMS[term]??[])],maps=await Promise.all(alternatives.map(value=>matchesForTerm(value,manifest)));
      const merged:MatchMap=new Map();for(const map of maps)mergeMatches(merged,map);expandWilayaMatches(merged,manifest);return merged;
    }));
    let candidates:Map<string,number>;
    if(!terms.length)candidates=new Map(Object.keys(manifest.records).map(id=>[id,0]));
    else{
      const ids=new Set(perTerm[0]?.keys()??[]);
      for(const id of ids)if(!perTerm.every(term=>term.has(id)))ids.delete(id);
      candidates=new Map([...ids].map(id=>{
        let score=0;for(const matches of perTerm){const fields=matches.get(id)!;score+=Math.max(...[...fields].map(([field,method])=>(3-method)*100+WEIGHT[field]));}return [id,score];
      }));
    }
    const code=selectedWilaya??(filters.wilayaOnly?Number(new URL(location.href).searchParams.get('wilaya')??31):null);
    const rows=[...candidates].filter(([id])=>{
      const product=manifest.records[id];if(!product)return false;
      if(filters.category&&product.category!==filters.category)return false;
      if(filters.freeOnly&&!product.costFree)return false;
      if(filters.arabicOnly&&!product.arabicFull)return false;
      if(code&&(selectedWilaya!==null||filters.wilayaOnly)&&product.coverage!=='national'&&!product.coverage.includes(code))return false;
      return true;
    }).sort((a,b)=>{
      const score=b[1]-a[1];if(score)return score;
      const left=manifest.records[a[0]],right=manifest.records[b[0]],leftName=lang==='fr'?left.nameFr:left.nameAr,rightName=lang==='fr'?right.nameFr:right.nameAr;
      return Array.from(normalizeSearch(leftName).replaceAll(' ','')).length-Array.from(normalizeSearch(rightName).replaceAll(' ','')).length||Number(right.live)-Number(left.live)||a[0].localeCompare(b[0]);
    });
    if(ticket!==sequence)return;
    const ids=rows.map(row=>row[0]),params=paramsFor(query,filters,code);
    const safePage=Math.max(1,Math.min(page,Math.ceil(ids.length/24)||1));
    await renderPage(ids,safePage,lang,ids.length,params,ticket);if(ticket!==sequence)return;
    updateUrl(query,filters,code,changed);
  }catch{
    if(ticket!==sequence)return;
    const notice=document.querySelector<HTMLElement>('[data-search-error]');if(notice)notice.hidden=false;
  }finally{if(ticket===sequence)root.removeAttribute('aria-busy');}
}
