// Selectors address design elements, independent of link/button semantics and content.
export const selectors={hero:'.hero-pearlescent',search:'main form[role="search"]',chips:'main select:not(#wilaya-top-picker)',card:'main .list-item-stagger',category:'main [role="list"] .surface-glass-interactive, main a.surface-glass-interactive[href*="?category="]',sheet:'.sheet-panel-enter',button:'.sheet-panel-enter > div:last-child a',footer:'footer',ownerLine:'[data-owner-line]',map:'.atlas-plate-3d',zoomControls:'[data-map-zoom-controls]',zoomControl:'[data-map-zoom-in]',label:'.atlas-perspective-stage .pointer-events-none.absolute.inset-0 > div'};
export const properties=['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','backgroundImage','borderTopWidth','borderTopColor','borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','paddingTop','paddingRight','paddingBottom','paddingLeft','gap','boxShadow','backdropFilter'];
export const channelSamples=(apps,kind)=>({primary:apps.find(app=>app.channels.some(channel=>channel.kind===kind&&channel.primary)),secondary:apps.find(app=>app.channels.some(channel=>channel.kind===kind&&!channel.primary))});
Object.assign(selectors,{cardIcon:'main .list-item-stagger [data-product-icon]',sheetIcon:'.sheet-panel-enter [data-product-icon]',channelGlyphs:'main [data-channel-glyphs]',channelWeb:'.sheet-panel-enter [data-channel="web"]',channelAndroid:'.sheet-panel-enter [data-channel="android"]',channelIos:'.sheet-panel-enter [data-channel="ios"]'});
export async function measure(page){return page.evaluate(({selectors,properties})=>{
  // Empty fixture searches hide cards; production searches remove their DOM.
  // Both present the same empty state, so only painted elements define the contract.
  const visible=selector=>Array.from(document.querySelectorAll(selector)).find(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
   const styles={};for(const [name,selector] of Object.entries(selectors)){const el=visible(selector);if(el){const c=getComputedStyle(el);styles[name]=Object.fromEntries([...properties,...(/Icon$/.test(name)||name==='zoomControl'?['width','height','minHeight']:name.startsWith('channel')&&name!=='channelGlyphs'?['minHeight']:[])].map(p=>[p,c[p]]));}}
  const box=selector=>{const el=visible(selector);if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
  const card=visible('main .list-item-stagger');let grid=card?.parentElement;while(grid&&getComputedStyle(grid).display!=='grid'&&grid.tagName!=='MAIN')grid=grid.parentElement;const columns=grid?getComputedStyle(grid).gridTemplateColumns:null;
   const zoomContainer=box('[data-map-zoom-viewport]'),zoomControls=box('[data-map-zoom-controls]');
   const controlsInside=!!zoomContainer&&!!zoomControls&&zoomControls.x>=zoomContainer.x-1&&zoomControls.y>=zoomContainer.y-1&&zoomControls.x+zoomControls.width<=zoomContainer.x+zoomContainer.width+1&&zoomControls.y+zoomControls.height<=zoomContainer.y+zoomContainer.height+1;
   return {styles,geometry:{hero:box('.hero-pearlescent')?.height??null,map:box('.atlas-perspective-stage'),zoomContainer,zoomControls,zoomControlsInside:zoomContainer?controlsInside:null,card:box('main .list-item-stagger')?.width??null,columns:columns&&columns!=='none'?columns.split(' ').length:null}};
},{selectors,properties});}
export async function originalScreen(page,origin,lang,screen){
  await page.goto(origin,{waitUntil:'networkidle'});
  if(lang==='fr')await page.getByRole('button',{name:'التبديل إلى اللغة الفرنسية'}).click();
  const nav=async name=>page.getByRole('button',{name,exact:true}).click();
  if(screen==='wilaya')await nav(lang==='fr'?'Wilayas':'الولايات');
  if(['all-apps','empty-state','404'].includes(screen))await nav(lang==='fr'?'Catalogue':'كل التطبيقات');
  if(screen==='app-sheet'){await page.locator('main').getByRole('button').filter({hasText:/بريدي موب|BaridiMob/}).first().click();await page.getByRole('dialog').waitFor();}
  if(['empty-state','404'].includes(screen)){await page.locator('#mihwar-global-search').fill('mihwar-empty-state-no-match-9841');await page.getByRole('status').waitFor();}
  if(screen==='404')await nav(lang==='fr'?'Aperçu page 404':'معاينة صفحة 404');
  await settle(page);
}
export async function settle(page){await page.evaluate(()=>document.fonts.ready);await page.mouse.move(0,0);await page.evaluate(async()=>{
  // Full-page screenshots do not paint content-visibility:auto regions outside
  // Chromium's viewport margin, even after scrolling. Force paint, not geometry
  // or visual styling, for all captured cards. No text/pixel mask is applied.
  for(const card of document.querySelectorAll('[data-results] > article'))card.style.contentVisibility='visible';
  await new Promise(requestAnimationFrame);scrollTo(0,0);
});await page.waitForTimeout(900);}
export const screens=['home','wilaya','all-apps','app-sheet','empty-state','404'];
export const viewports=[[1440,900],[768,1024],[390,844]];
