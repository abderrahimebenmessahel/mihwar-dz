import {parse} from 'parse5';
import {createHash} from 'node:crypto';
export const SEEDS=['https://bawabatic.dz','https://dzds.dz','https://services.interieur.gov.dz','https://www.mesrs.dz','https://www.mtess.gov.dz','https://www.arpce.dz','https://www.poste.dz','https://www.algerietelecom.dz','https://www.ade.dz','https://www.ons.dz'];
export const hostOf=url=>new URL(url).hostname.toLowerCase().replace(/^www\./,'');
export const officialHosts=new Set(SEEDS.map(hostOf));
export const seedChannels=new Map([
  ['https://play.google.com/store/apps/details?id=ru.bpc.mobilebank.bpc','baridimob'],
  ['https://apps.apple.com/dz/app/baridimob/id1481839638','baridimob'],
]);
const excluded=/(^|\.)(facebook|linkedin|x|twitter|instagram|youtube|tiktok|telegram|whatsapp|google|bing|yahoo|duckduckgo)\.(com|org|me)$/i;
export function rejection(raw){
  let u;try{u=new URL(raw);}catch{return 'invalid-url';}
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port)return 'unsupported-url';
  if(excluded.test(u.hostname)&&u.hostname!=='play.google.com')return 'social-or-search';
  if(!/(^|\.)[^.]+\.dz$/i.test(u.hostname)&&!['play.google.com','apps.apple.com'].includes(u.hostname))return 'outside-discovery-hosts';
  if(u.search.length>121)return 'long-query';
  if(/\.(pdf|jpe?g|png|gif|webp|svg|ico|zip|rar|docx?|xlsx?|pptx?|mp[34]|woff2?|css|js)(?:$|\/)/i.test(u.pathname))return 'asset';
  return null;
}
// Comparison key only. The fetched/stored URL retains case-sensitive paths and IDs.
export function normalise(raw){const u=new URL(raw);u.hostname=hostOf(raw);u.hash='';for(const k of [...u.searchParams.keys()])if(/^(utm_|fbclid|gclid|ref$)/i.test(k))u.searchParams.delete(k);u.searchParams.sort();return u.href.replace(/\/(?=\?|$)/,'').toLowerCase();}
export const digest=text=>createHash('sha256').update(text).digest('hex');
export const compact=s=>s.replace(/\s+/g,' ').trim();
export function documentInfo(html,url){
  const root=parse(html),all=[];
  const visit=n=>{if(n.tagName)all.push(n);for(const c of n.childNodes??[])visit(c);};visit(root);
  const attrs=n=>Object.fromEntries((n.attrs??[]).map(a=>[a.name,a.value]));
  const text=n=>n.nodeName==='#text'?n.value:['script','style','nav','footer','header'].includes(n.tagName)?'':(n.childNodes??[]).map(text).join(' ');
  const get=n=>compact(text(n));
  const resolve=v=>{try{return new URL(v,url).href;}catch{return null;}};
  const title=get(all.find(n=>n.tagName==='title')??{});
  const meta=all.filter(n=>n.tagName==='meta').map(attrs);
  const description=meta.find(a=>a.name?.toLowerCase()==='description')?.content??'';
  const links=all.filter(n=>n.tagName==='a'&&attrs(n).href).map(n=>({url:resolve(attrs(n).href),anchor:get(n)})).filter(l=>l.url);
  const icons=all.filter(n=>n.tagName==='link'&&/^(shortcut )?icon$|apple-touch-icon/i.test(attrs(n).rel??'')).map(n=>resolve(attrs(n).href));
  icons.push(...meta.filter(a=>a.property==='og:image').map(a=>resolve(a.content)));
  const withinForm=(n)=>{for(let p=n.parentNode;p;p=p.parentNode)if(p.tagName==='form')return true;return false;};
  return {title,description:compact(description),lang:attrs(all.find(n=>n.tagName==='html')??{}).lang??'',h1:all.filter(n=>n.tagName==='h1').map(get).filter(Boolean),passwordForm:all.some(n=>n.tagName==='input'&&attrs(n).type?.toLowerCase()==='password'&&withinForm(n)),headings:all.filter(n=>/^h[12]$/.test(n.tagName)).map(get).filter(Boolean).slice(0,12),paragraphs:all.filter(n=>n.tagName==='p').map(get).filter(s=>s.length>=50&&!/cookie|javascript|حقوق|droits réservés/i.test(s)).slice(0,12),links,icons:icons.filter(Boolean)};
}
export async function request(raw,{accept=(_url)=>Boolean(true),limit=2*1024*1024,timeout=10000,fetcher=fetch}={}){
  const fetchedAt=new Date().toISOString(),redirects=[];let url=raw;
  try{
    const signal=AbortSignal.timeout(timeout);
    for(let hop=0;hop<=3;hop++){
      if(!accept(url))throw Error('redirect-outside-scope');
      const response=await fetcher(url,{redirect:'manual',signal,headers:{'User-Agent':'Mozilla/5.0 (compatible; MihwarDZ/4.0; platform directory)','Accept-Encoding':'identity','Accept':'text/html,application/xhtml+xml,image/*;q=0.8,*/*;q=0.5'}});
      if([301,302,303,307,308].includes(response.status)&&response.headers.has('location')){
        await response.body?.cancel();if(hop===3)throw Error('redirect-limit');url=new URL(response.headers.get('location'),url).href;redirects.push(url);continue;
      }
      if(Number(response.headers.get('content-length'))>limit){await response.body?.cancel();throw Error('body-too-large');}
      const reader=response.body?.getReader();const chunks=[];let length=0;
      if(reader)while(true){const r=await reader.read();if(r.done)break;length+=r.value.length;if(length>limit){await reader.cancel();throw Error('body-too-large');}chunks.push(r.value);}
      const bytes=Buffer.concat(chunks);
      return {requested:raw,finalUrl:url,status:response.status,contentType:response.headers.get('content-type')??'',fetchedAt,redirects,sha256:digest(bytes),bytes};
    }
    throw Error('redirect-limit');
  }catch(e){return {requested:raw,finalUrl:url,fetchedAt,redirects,error:e.cause?.code??e.message};}
}
export const sectors=['documents','utilities','education','social','housing','health','transport','business','money','work','uncategorised'];
export function categoryFor(url){const u=new URL(url),s=hostOf(url)+u.pathname.toLowerCase();
  for(const [category,re] of [['utilities',/sonelgaz|(^|\.)ade\.|telecom/],['education',/edu\.dz|mesrs|esss|(^|[.-])univ(?:ersit[eé])?[-.]|(^|[.-])ens[-.]/],['social',/cnas|casnos|cnac|cnr|fnpos|cacobatph|retraite/],['housing',/aadl|sakani|opgi/],['health',/sante|(^|[./-])chu/],['transport',/sntf|(^|[./-])air|transport/],['business',/cnrc|impots|commerce/],['documents',/interieur|interior|poste|finances/],['money',/banque|bank/],['work',/emploi|anem|travail|mtess/]])if(re.test(s))return category;
  return 'uncategorised';
}
export function titleSimilarity(a,b){const words=s=>new Set(s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').split(/[^\p{L}\p{N}]+/u).filter(Boolean));const x=words(a),y=words(b);return x.size&&y.size?2*[...x].filter(w=>y.has(w)).length/(x.size+y.size):0;}
