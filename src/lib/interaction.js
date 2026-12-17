export default (load, _options, element) => {
  let started=false;
  const start=async()=>{
    if(started)return;started=true;
    document.removeEventListener('click',click,true);
    try { const hydrate=await load(); await hydrate(); }
    catch { const slug=new URLSearchParams(location.search).get('app');if(slug)location.assign(`${document.documentElement.lang==='fr'?'/fr':''}/app/${encodeURIComponent(slug)}/`); }
  };
  const click=event=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const anchor=event.target.closest?.('a[data-app]');if(!anchor)return;
    event.preventDefault();anchor.focus();
    const url=new URL(location.href);url.searchParams.set('app',anchor.dataset.app);
    history.pushState({mihwarSheet:true},'',url);start();
  };
  if(new URLSearchParams(location.search).has('app'))start();
  else document.addEventListener('click',click,true);
};
