// Local static assets only. The build injects a content-addressed manifest.
const version='__VERSION__';
const shellName=`mihwar-shell-${version}`;
const pagesName=`mihwar-pages-${version}`;
const manifest=self.__WB_MANIFEST;
const assets=new Set(manifest.map(entry=>new URL(entry.url,self.location.origin).pathname));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(shellName);
  await cache.addAll(manifest.map(entry=>new Request(entry.url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(key=>key.startsWith('mihwar-')&&![shellName,pagesName].includes(key)).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||event.request.method!=='GET')return;
  if(event.request.mode==='navigate'||event.request.headers.get('X-Mihwar-Cache')==='page'){
    event.respondWith((async()=>{
      const key=url.pathname;const pages=await caches.open(pagesName);
      try {
        const response=await fetch(event.request,{cache:'no-store'});
        if(response.ok){await pages.put(key,response.clone());const keys=await pages.keys();for(const old of keys.slice(0,Math.max(0,keys.length-20)))await pages.delete(old);}
        return response;
      }catch{
        const shell=await caches.open(shellName);
        return await pages.match(key)||await shell.match(key)||await shell.match(url.pathname.startsWith('/fr/')?'/fr/offline/':'/offline/');
      }
    })());return;
  }
  if(assets.has(url.pathname))event.respondWith((async()=>await (await caches.open(shellName)).match(url.pathname)||fetch(event.request))());
  else if(['/maps/','/icons/','/catalogue/','/search-index/'].some(prefix=>url.pathname.startsWith(prefix)))event.respondWith((async()=>{const cache=await caches.open(shellName);const saved=await cache.match(event.request);if(saved)return saved;const response=await fetch(event.request);if(response.ok)await cache.put(event.request,response.clone());return response;})());
});
