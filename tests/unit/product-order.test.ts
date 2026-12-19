import {describe,expect,it} from 'vitest';
import {APPS} from '../../src/data/apps';
import {isMobileApp,compareProducts,sortProducts,compareWilayaProducts,orderedChannels,homeProducts} from '../../src/lib/product-order.mjs';
import {assertListingOrder} from '../../scripts/check-product-order.mjs';

const web={id:'web',nameAr:'ألف',editorialRank:0,channels:[{kind:'web',primary:true}]};
const mobile={id:'mobile',nameAr:'ياء',editorialRank:71,channels:[{kind:'android',primary:true}]};
describe('Amendment 9 product order',()=>{
  it('puts an app-only product before web/USSD regardless of editorial rank or channel count',()=>{
    expect(compareProducts(mobile,web)).toBeLessThan(0);
    expect(compareProducts(mobile,{...web,channels:[...web.channels,{kind:'ussd',primary:false}]})).toBeLessThan(0);
    expect(isMobileApp({...mobile,channels:[{kind:'ios',primary:true}]})).toBe(true);
    expect(isMobileApp({...web,channels:[{kind:'ussd',primary:true}]})).toBe(false);
  });
  it('uses seed editorial rank among apps, not names or store channel count',()=>{
    expect(sortProducts([{...mobile,editorialRank:2,nameAr:'ألف'},{...mobile,editorialRank:1,nameAr:'ياء'}]).map(app=>app.editorialRank)).toEqual([1,2]);
  });
  it('keeps deterministic order across runs and 24-record page boundaries without mutating input',()=>{
    const input=[...APPS].reverse(),before=input.map(app=>app.id);
    const first=sortProducts(input),second=sortProducts(input);
    expect(first.map(app=>app.id)).toEqual(second.map(app=>app.id));expect(input.map(app=>app.id)).toEqual(before);
    for(let index=24;index<first.length;index+=24)expect(compareProducts(first[index-1],first[index])).toBeLessThanOrEqual(0);
  });
  it('falls back to 9999 then locale-aware Arabic name for omitted ranks',()=>{
    const unknown={...web,editorialRank:undefined};
    expect(compareProducts(unknown,{...web,editorialRank:9998})).toBeGreaterThan(0);
    const rows=[{...unknown,nameAr:'ياء'},{...unknown,nameAr:'ألف'},{...web,editorialRank:9999,nameAr:'باء'}];
    expect(sortProducts(rows).map(app=>app.nameAr)).toEqual(['ألف','باء','ياء']);
  });
  it('retains local-before-national as an outer group with the comparator inside each',()=>{
    const localWeb={...web,coverage:[31]},nationalMobile={...mobile,coverage:'national' as const};
    expect(compareWilayaProducts(localWeb,nationalMobile,31)).toBeLessThan(0);
    const rows=APPS.filter(app=>app.coverage==='national'||app.coverage.includes(31)).sort((a,b)=>compareWilayaProducts(a,b,31));
    expect(rows.slice(0,3).map(app=>app.id)).toEqual(['heetch','indrive','seormob']);
    expect(rows.findIndex(app=>app.id==='yassir')).toBeGreaterThan(2);
  });
  it('sorts the unchanged home membership and rejects misordered listings in Gate E6',()=>{
    expect(homeProducts(APPS).map(app=>app.id)).toEqual(['dzds','bawabatic','interieur-services','idjraati','joradp']);
    expect(()=>assertListingOrder([web,mobile])).toThrow(/E6/);
    expect(()=>assertListingOrder([mobile,web])).not.toThrow();
  });
  it('orders channels Android/iOS/web/USSD and fills only the first available without mutation',()=>{
    const input=[{kind:'web',primary:true},{kind:'ussd',primary:false},{kind:'ios',primary:false},{kind:'android',primary:false}];
    expect(orderedChannels(input)).toEqual([{kind:'android',primary:true},{kind:'ios',primary:false},{kind:'web',primary:false},{kind:'ussd',primary:false}]);
    expect(input[0]).toEqual({kind:'web',primary:true});
    expect(orderedChannels(input.slice(0,1))[0].primary).toBe(true);
    expect(orderedChannels(input.filter(channel=>channel.kind!=='android'))[0]).toEqual({kind:'ios',primary:true});
  });
});
