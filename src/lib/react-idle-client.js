// Astro's native client:idle starts this small adapter. Defer the renderer import
// until the server-rendered text/poster have painted; components still use Astro idle.
let painted;
const afterPaint=()=>painted??=(async()=>{
  await document.fonts.ready;
  const posters=Array.from(document.querySelectorAll('img[fetchpriority="high"]'));
  await Promise.all(posters.map(img=>img.decode().catch(()=>{})));
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  // Decoding and animation frames can precede Chromium's actual image paint.
  // Wait for the poster's buffered paint notification before fetching React DOM.
  // Hidden pages, unsupported browsers and images that are not LCP still hydrate.
  if(posters.length&&globalThis.PerformanceObserver?.supportedEntryTypes.includes('largest-contentful-paint')){
    await new Promise(resolve=>{
      const finish=()=>{observer.disconnect();clearTimeout(timeout);resolve();};
      const observer=new PerformanceObserver(list=>{if(list.getEntries().some(entry=>posters.includes(entry.element)))finish();});
      const timeout=setTimeout(finish,1500);
      observer.observe({type:'largest-contentful-paint',buffered:true});
    });
  }
  await new Promise(resolve=>{if('requestIdleCallback' in window)window.requestIdleCallback(resolve,{timeout:2000});else resolve();});
})();
export default element=>async(...args)=>{
  await afterPaint();
  const {default:render}=await import('@astrojs/react/client.js');
  return render(element)(...args);
};
