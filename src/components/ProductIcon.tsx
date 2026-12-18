import type {App,Lang} from '../types/mihwar';
export function ProductIcon({app,lang,size=40,index=0,adjacent=true}:{app:App;lang:Lang;size?:40|56;index?:number;adjacent?:boolean}){
  return <img data-product-icon src={app.icon.src} srcSet={`${app.icon.src} 1x, ${app.icon.src.replace('-64.webp','-128.webp')} 2x`} width={size} height={size} alt={adjacent?'':lang==='fr'?app.nameFr:app.nameAr} loading={index<8?'eager':'lazy'} decoding="async" className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] shrink-0 object-contain" style={{width:size,height:size}}/>;
}
