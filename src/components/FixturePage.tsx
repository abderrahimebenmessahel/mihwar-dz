import {DesignContent} from './DesignContent';
import {APPS as originalApps} from '../../design/fixtures/apps.fixture';
import {STRINGS,formatCost,formatOwner as originalFormatOwner} from '../../design/fixtures/i18n.fixture';
import {CATEGORIES} from '../../design/fixtures/categories.fixture';
import {PageView} from './PageView';
import {Header} from './Header';
import {Footer} from './Footer';
import MapIsland from './MapIsland';
import SearchIsland from './SearchIsland';
import SheetIsland from './SheetIsland';
import {WILAYAS} from '../data/wilayas';
import {countAppsByWilaya} from '../utils/directory';
import type {App,Lang} from '../types/mihwar';
import icons from '../../design/fixtures/icons.fixture.json';
const apps=originalApps.map(app=>{const channels=([['android',app.androidUrl],['ios',app.iosUrl],['web',app.webUrl]] as const).filter(([,url])=>url).map(([kind],i)=>({kind,url:'#fixture-link',primary:i===0}));return {...app,owner:app.owner==='government'?'gov':app.owner==='public_enterprise'?'public':'private',scope:'nat',platforms:channels.map(channel=>channel.kind),channels,icon:(icons as Record<string,App['icon']>)[app.id]??{src:`/icons/${app.id}-64.webp`,credit:'Mihwar DZ — monogram',sourceUrl:null},editorialStatus:'auto',howToStartAr:app.needsAccount?STRINGS.ar.sheetStartNeedsAccount:STRINGS.ar.sheetStartOpen,howToStartFr:app.needsAccount?STRINGS.fr.sheetStartNeedsAccount:STRINGS.fr.sheetStartOpen,lastChecked:'',sources:[],costScope:'public-entry-page',coverageVerified:false};}) as unknown as App[];
const noop=()=>{};
// Frozen fixture data and icon bytes stay isolated from the live seed catalogue.
for(const app of apps)app.icon={...app.icon,src:app.icon.src.replace('/icons/','/icons/fixture/')};
export default function FixturePage({lang,screen}:{lang:Lang;screen:string}){
  const route=screen==='wilaya'?'wilaya':screen==='all-apps'||screen==='empty-state'?'search':screen==='404'?'not-found':'home';
  const code=route==='wilaya'?31:null;
  return <DesignContent.Provider value={{strings:STRINGS as unknown as typeof import('../data/i18n').STRINGS,categories:CATEGORIES,fixture:true,formatCost,formatOwner:(owner,lang)=>originalFormatOwner(({gov:'government',public:'public_enterprise',private:'private'} as const)[owner],lang)}}>
    <PageView lang={lang} route={route} selectedWilaya={code} apps={apps}
      header={<Header lang={lang} route={route} onToggleLang={noop} onNavigate={noop} onSearchChange={noop}/>}
      footer={<Footer lang={lang} onNavigateNotFound={noop}/>}
      map={<MapIsland lang={lang} selected={code} appCounts={countAppsByWilaya(apps,WILAYAS)} compact={route==='wilaya'}/>}
      search={<SearchIsland lang={lang} apps={apps} home={route==='home'} selectedWilaya={code}/>}
      filtersUI={<SearchIsland lang={lang} apps={apps} home={route==='home'} selectedWilaya={code} controlsOnly/>}/>
    <SheetIsland apps={apps} lang={lang}/>
  </DesignContent.Provider>;
}
