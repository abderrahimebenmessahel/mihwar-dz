import { useCallback, useEffect, useState } from 'react';
import { AppSheet } from './AppSheet';
import type { App, Lang } from '../types/mihwar';

const EMPTY_APPS:App[]=[];
export default function SheetIsland({ apps=EMPTY_APPS, lang }: { apps?: App[]; lang: Lang }) {
  const [slug,setSlug]=useState<string|null>(null);
  const [active,setActive]=useState<App|null>(null);
  const close=useCallback(()=>{
    if(history.state?.mihwarSheet) history.back();
    else { const url=new URL(location.href); url.searchParams.delete('app'); history.replaceState(null,'',url); setSlug(null); }
  },[]);
  useEffect(()=>{
    const sync=()=>setSlug(new URLSearchParams(location.search).get('app'));
    sync();
    const click=(e:MouseEvent)=>{
      if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
      const anchor=(e.target as Element).closest<HTMLAnchorElement>('a[data-app]');
      if(!anchor || !/^[a-z0-9-]+$/.test(anchor.dataset.app??'')) return;
      e.preventDefault();
      const url=new URL(location.href); url.searchParams.set('app',anchor.dataset.app!);
      history.pushState({mihwarSheet:true},'',url); sync();
    };
    document.addEventListener('click',click);
    window.addEventListener('popstate',sync);
    return ()=>{document.removeEventListener('click',click);window.removeEventListener('popstate',sync);};
  },[apps]);
  useEffect(()=>{
    let cancelled=false;setActive(null);
    if(!slug||!/^[a-z0-9-]+$/.test(slug))return;
    const fixture=apps.find(a=>a.id===slug);if(fixture){setActive(fixture);return;}
    fetch(`/catalogue/products/${slug}.json`).then(r=>{if(!r.ok)throw Error('Product unavailable');return r.json();}).then(app=>{if(!cancelled)setActive(app);}).catch(()=>{if(!cancelled)location.assign(`${lang==='fr'?'/fr':''}/app/${slug}/`);});
    return ()=>{cancelled=true;};
  },[slug,apps,lang]);
  return <AppSheet app={active} open={!!active} lang={lang} onClose={close}/>;
}
