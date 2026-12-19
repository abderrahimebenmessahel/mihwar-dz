import {parse} from 'parse5';

// Store acceptance compares titles after case and diacritic normalization only.
export const storeTitleKey=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('fr').trim().replace(/\s+/g,' ');
const attrs=node=>Object.fromEntries((node.attrs??[]).map(item=>[item.name,item.value]));
const text=node=>node.nodeName==='#text'?node.value:(node.childNodes??[]).map(text).join('');
const find=(node,test)=>{if(test(node))return node;for(const child of node.childNodes??[]){const found=find(child,test);if(found)return found;}return null;};
export function googleResults(html){
  const rows=[],seen=new Set();
  const walk=node=>{
    const a=attrs(node),href=a.href??'';
    if(node.tagName==='a'&&/\/store\/apps\/details\?/.test(href)){
      const url=new URL(href,'https://play.google.com'),id=url.searchParams.get('id');
      const titleNode=find(node,n=>/(^|\s)(DdYX5|Epkrse)(\s|$)/.test(attrs(n).class??''));
      const title=titleNode?text(titleNode).trim():a['aria-label']??a.title??'';
      if(id&&title&&!seen.has(id)){rows.push({title,url:`https://play.google.com/store/apps/details?id=${encodeURIComponent(id)}`});seen.add(id);}
    }
    for(const child of node.childNodes??[])walk(child);
  };walk(parse(html));return rows;
}
export function firstExactTitle(results,expected){return results.find(row=>storeTitleKey(row.title)===storeTitleKey(expected))??null;}
export function appleResults(body){
  try{return (JSON.parse(body).results??[]).filter(row=>row.trackName&&row.trackViewUrl&&new URL(row.trackViewUrl).hostname==='apps.apple.com').map(row=>({title:row.trackName,url:row.trackViewUrl}));}catch{return [];}
}
