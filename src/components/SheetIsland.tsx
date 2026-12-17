import { useCallback, useEffect, useState } from 'react';
import { AppSheet } from './AppSheet';
import type { App, Lang } from '../types/mihwar';

export default function SheetIsland({ apps, lang }: { apps: App[]; lang: Lang }) {
  const [slug,setSlug]=useState<string|null>(null);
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
      if(!anchor || !apps.some(a=>a.id===anchor.dataset.app)) return;
      e.preventDefault();
      const url=new URL(location.href); url.searchParams.set('app',anchor.dataset.app!);
      history.pushState({mihwarSheet:true},'',url); sync();
    };
    document.addEventListener('click',click);
    window.addEventListener('popstate',sync);
    return ()=>{document.removeEventListener('click',click);window.removeEventListener('popstate',sync);};
  },[apps]);
  return <AppSheet app={apps.find(a=>a.id===slug)??null} open={slug!==null} lang={lang} onClose={close}/>;
}
