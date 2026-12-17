export default (load, _options, element) => {
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return;
    observer.disconnect();
    const start=async()=>{const hydrate=await load();await hydrate();};
    if('requestIdleCallback' in window) window.requestIdleCallback(start,{timeout:1000});
    else setTimeout(start,0);
  });
  for(const child of element.children) observer.observe(child);
};
