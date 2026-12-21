import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {WilayaMap} from '../src/components/WilayaMap.tsx';
import {WILAYAS} from '../src/data/wilayas.ts';
import {APPS} from '../design/fixtures/apps.fixture.ts';
import {countAppsByWilaya} from '../src/utils/directory.ts';

export {WILAYAS,APPS,countAppsByWilaya};
export const renderMap=(selected,appCounts)=>renderToStaticMarkup(createElement(WilayaMap,{wilayas:WILAYAS,selected,appCounts,onSelect:()=>{},lang:'ar'}));
