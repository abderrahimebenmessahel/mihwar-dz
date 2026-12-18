import {chromium} from '@playwright/test';
import {digest,hostOf,officialHosts} from './discovery.mjs';
let browser;
let launch;
export async function renderedSource(url){
  launch??=chromium.launch();browser=await launch;const page=await browser.newPage({userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'});
  const fetchedAt=new Date().toISOString(),redirects=[];let mainResponse;
  await page.route('**/*',async route=>{
    const request=route.request();
    if(request.isNavigationRequest()&&request.frame()===page.mainFrame()){
      let prev=request.redirectedFrom(),hops=0;while(prev){hops++;prev=prev.redirectedFrom();}
      if(hops>3||!officialHosts.has(hostOf(request.url())))return route.abort();
      if(hops)redirects.push(request.url());
    }
    if(['image','font','media'].includes(request.resourceType()))return route.abort();
    return route.continue();
  });
  page.on('response',r=>{if(r.request().isNavigationRequest()&&r.frame()===page.mainFrame())mainResponse=r;});
  try{
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:10000});
    await page.waitForTimeout(700);
    const bytes=Buffer.from(await page.content());
    return {requested:url,finalUrl:page.url(),fetchedAt,redirects,status:mainResponse?.status(),contentType:'text/html',sha256:digest(bytes),bytes,method:'browser-rendered'};
  }catch(e){return {requested:url,finalUrl:page.url(),fetchedAt,redirects,error:e.message.split('\n')[0],method:'browser-rendered'};}
  finally{await page.close();}
}
export async function closeSourceBrowser(){await browser?.close();}
