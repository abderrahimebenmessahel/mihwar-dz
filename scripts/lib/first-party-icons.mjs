import {parse} from 'parse5';

const host=url=>new URL(url).hostname.toLowerCase().replace(/^www\./,'');
export function sameIconHost(raw,page){
  try{const url=new URL(raw);return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password&&!url.port&&host(url)===host(page);}catch{return false;}
}
export function extraIconSources(html,page){
  const manifests=[],images=[],rejected=[];
  const add=(raw,target)=>{if(!raw)return;try{const url=new URL(raw,page).href;if(sameIconHost(url,page))target.push(url);else rejected.push(url);}catch{}};
  const walk=node=>{
    const a=Object.fromEntries((node.attrs??[]).map(attribute=>[attribute.name.toLowerCase(),attribute.value]));
    if(node.tagName==='link'&&(a.rel??'').toLowerCase().split(/\s+/).includes('manifest'))add(a.href,manifests);
    if(node.tagName==='meta'&&(a.property??a.name??'').toLowerCase()==='og:image')add(a.content,images);
    for(const child of node.childNodes??[])walk(child);
  };walk(parse(html));
  return {manifests:[...new Set(manifests)],images:[...new Set(images)],rejected};
}
export function manifestIcons(manifest,url,page){
  return (Array.isArray(manifest.icons)?manifest.icons:[]).flatMap(icon=>{try{const value=new URL(icon.src,url).href;return sameIconHost(value,page)?[value]:[];}catch{return [];}});
}
