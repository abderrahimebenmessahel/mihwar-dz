import { useEffect, useState } from 'react';
import { SearchBar } from './SearchBar';
import { FilterChips } from './FilterChips';
import { useDesignContent } from './DesignContent';
import { WILAYAS } from '../data/wilayas';
import { filterApps } from '../utils/directory';
import type { App, FilterGroup, FilterState, Lang } from '../types/mihwar';

const NO_APPS:App[]=[];
export default function SearchIsland({ lang, apps=NO_APPS, counts={}, home = false, selectedWilaya = null, controlsOnly = false, useIndexedSearch = false }: {
  lang: Lang; apps?: App[]; counts?: Record<string,number>; home?: boolean; selectedWilaya?: number | null; controlsOnly?: boolean; useIndexedSearch?: boolean;
}) {
  const {strings:STRINGS,categories:CATEGORIES}=useDesignContent();
  const t = STRINGS[lang];
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<FilterState>({ category: null, freeOnly: false, arabicOnly: false, wilayaOnly: false });
  const [ready, setReady] = useState(false);
  const [filterWilaya, setFilterWilaya] = useState(selectedWilaya ?? 31);
  const name = WILAYAS.find(w=>w.code === (selectedWilaya ?? 31));
  const groups: FilterGroup[] = [
    { id:'category',labelAr:t.filterCategoryLabel,labelFr:STRINGS.fr.filterCategoryLabel,type:'single',options:[{id:'all',labelAr:t.allCategories,labelFr:STRINGS.fr.allCategories,count:counts.all},...CATEGORIES.map(c=>({id:c.id,labelAr:c.labelAr,labelFr:c.labelFr,count:counts[c.id]}))]},
    ...(['freeOnly','arabicOnly','wilayaOnly'] as const).filter(id=>selectedWilaya===null || id!=='wilayaOnly').map(id=>{
      const label = id==='freeOnly' ? t.filterFreeLabel : id==='arabicOnly' ? t.filterArabicLabel : t.filterWilayaLabel(lang==='fr'?name?.nameFr:name?.nameAr);
      return {id,labelAr:label,labelFr:label,type:'toggle' as const,options:[{id,labelAr:label,labelFr:label,count:counts[id]}]};
    }),
  ];
  useEffect(()=>{
    const params = new URLSearchParams(location.search);
    const typed=document.querySelector<HTMLInputElement>('#mihwar-global-search')?.value;
    setQuery(typed || params.get('q') || '');
    setFilters({category:params.get('category'),freeOnly:params.has('free'),arabicOnly:params.has('arabic'),wilayaOnly:params.has('wilaya')});
    const code=Number(params.get('wilaya'));
    if(code>=1&&code<=69) setFilterWilaya(code);
    setReady(true);
    const sync=(event:Event)=>{
      const detail=(event as CustomEvent).detail;
      if(detail.query!==undefined) setQuery(detail.query);
      if(detail.filters) setFilters(detail.filters);
    };
    window.addEventListener('mihwar:search',sync);
    return ()=>window.removeEventListener('mihwar:search',sync);
  },[]);
  const updateQuery=(value:string)=>{setQuery(value);window.dispatchEvent(new CustomEvent('mihwar:search',{detail:{query:value}}));};
  const updateFilters=(value:FilterState)=>{setFilters(value);window.dispatchEvent(new CustomEvent('mihwar:search',{detail:{filters:value}}));};
  const navigate = (q: string, f=filters) => {
    const params = new URLSearchParams();
    if(q) params.set('q',q);
    if(f.category) params.set('category',f.category);
    if(f.freeOnly) params.set('free','1');
    if(f.arabicOnly) params.set('arabic','1');
    if(f.wilayaOnly) params.set('wilaya',String(selectedWilaya ?? 31));
    location.assign(`${lang==='fr'?'/fr':''}/apps/?${params}`);
  };
  useEffect(()=>{
    if(home || !ready || controlsOnly) return;
    const timer = setTimeout(()=>{
      if(useIndexedSearch){
        document.querySelectorAll<HTMLInputElement>('#mihwar-header-search').forEach(el=>el.value=query);
        void import('../lib/catalogue-client').then(m=>m.searchCatalogue({query,filters,lang,selectedWilaya:selectedWilaya??(filters.wilayaOnly?filterWilaya:null)}));
        return;
      }
      if(!apps.length){
        if(query||filters.category||filters.freeOnly||filters.arabicOnly||filters.wilayaOnly||document.querySelector('[data-results]')?.hasAttribute('data-filtered'))void import('../lib/catalogue-client').then(m=>m.searchCatalogue({query,filters,lang,selectedWilaya:selectedWilaya??(filters.wilayaOnly?filterWilaya:null)}));
        return;
      }
      const results = new Set(filterApps(apps,{query,filters,selectedWilaya: selectedWilaya ?? (filters.wilayaOnly ? filterWilaya : null),wilayas:WILAYAS}).map(a=>a.id));
      document.querySelectorAll<HTMLElement>('[data-results] article').forEach(card=>{
        card.hidden = !results.has(card.querySelector<HTMLElement>('[data-app]')?.dataset.app ?? '');
      });
      document.querySelectorAll<HTMLElement>('[data-result-count]').forEach(el=>el.textContent=t.resultsCount(results.size));
      document.querySelectorAll<HTMLElement>('[data-empty]').forEach(el=>el.hidden=results.size>0);
      document.querySelectorAll<HTMLElement>('[data-results]').forEach(el=>el.hidden=results.size===0);
      document.querySelectorAll<HTMLInputElement>('#mihwar-header-search').forEach(el=>el.value=query);
      const url=new URL(location.href);
      for(const [key,value] of Object.entries({q:query,category:filters.category,free:filters.freeOnly?'1':null,arabic:filters.arabicOnly?'1':null,wilaya:filters.wilayaOnly?String(filterWilaya):null})) {
        if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
      }
      history.replaceState(history.state,'',url);
    },120);
    return ()=>clearTimeout(timer);
  },[query,filters,ready,home,apps,selectedWilaya,filterWilaya,controlsOnly,t,lang,useIndexedSearch]);
  const chips = <FilterChips groups={groups} value={filters} lang={lang} onChange={next=>home?navigate(query,next):updateFilters(next)}/>;
  if(controlsOnly) return chips;
  if(home) return <SearchBar value={query} onChange={setQuery} onSubmit={q=>navigate(q)} lang={lang}/>;
  return <SearchBar value={query} onChange={updateQuery} onSubmit={updateQuery} lang={lang}/>;
}
