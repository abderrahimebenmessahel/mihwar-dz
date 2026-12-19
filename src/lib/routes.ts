import {APPS} from '../data/apps';
import {WILAYAS} from '../data/wilayas';
import {isAppAvailableInWilaya} from '../utils/directory';
export function productPaths(apps=APPS){
 return (['ar','fr'] as const).flatMap(lang=>{
  const prefix=lang==='fr'?'fr/':'';
  const routes=[['','home'],['apps','search'],['search','search'],['404','not-found'],['offline','offline'],...WILAYAS.map(w=>[`wilaya/${String(w.code).padStart(2,'0')}`,'wilaya']),...apps.map(a=>[`app/${a.id}`,'product'])];
   for(let n=1;n<=Math.ceil(apps.length/24);n++){
    routes.push([`apps/page/${n}`,'search']);
    for(const w of WILAYAS)if(apps.filter(a=>isAppAvailableInWilaya(a,w.code)).length>(n-1)*24)routes.push([`wilaya/${String(w.code).padStart(2,'0')}/page/${n}`,'wilaya']);
  }
  return routes.map(([path,view])=>({params:{route:(prefix+path)||undefined},props:{lang,view,page:Number(path.match(/\/page\/(\d+)$/)?.[1]??1),code:path.startsWith('wilaya/')?Number(path.split('/')[1]):null,slug:path.startsWith('app/')?path.split('/')[1]:null}}));
 });
}
