// Astro's native client:idle starts this small adapter. Defer the renderer import
// until the server-rendered text/poster have painted; components still use Astro idle.
let painted;
const afterPaint=()=>painted??=(async()=>{
  await document.fonts.ready;
  await Promise.all(Array.from(document.querySelectorAll('img[fetchpriority="high"]')).map(img=>img.decode().catch(()=>{})));
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  await new Promise(resolve=>{if('requestIdleCallback' in window)window.requestIdleCallback(resolve,{timeout:2000});else resolve();});
})();
export default element=>async(...args)=>{
  await afterPaint();
  const {default:render}=await import('@astrojs/react/client.js');
  return render(element)(...args);
};
