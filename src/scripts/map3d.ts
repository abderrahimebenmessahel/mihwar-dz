const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for (const figure of document.querySelectorAll<HTMLElement>('[data-map3d]')) {
  const stage=figure.querySelector<HTMLElement>('.map-stage');
  if (!stage || reduced.matches) continue;
  let started=false;
  const start=async()=>{
    if(started||reduced.matches)return;started=true;
    try {const {mountMap}=await import('./map-scene');await mountMap(stage);}catch{stage.dataset.webgl='fallback';}
  };
  // Enhancement is requested on interaction after the poster's first paint.
  figure.addEventListener('pointerenter',start,{once:true});
  figure.addEventListener('focusin',start,{once:true});
}
