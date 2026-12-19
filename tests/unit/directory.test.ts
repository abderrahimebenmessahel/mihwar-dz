import { describe,expect,it } from 'vitest';
import { filterApps,normalizeSearch,sortWilayaApps,isAppAvailableInWilaya } from '../../src/utils/directory';
import { APPS } from '../../src/data/apps';
import { WILAYAS } from '../../src/data/wilayas';
const filters={category:null,freeOnly:false,arabicOnly:false,wilayaOnly:false};
describe('bilingual discovery',()=>{
  it('normalizes accents, hamza and Arabic diacritics',()=>{
    expect(normalizeSearch('ÉDUCATION')).toBe('education');
    expect(normalizeSearch('إِتِّصَالات')).toBe('اتصالات');
  });
  it('finds products through translated category and wilaya codes',()=>{
    const education=filterApps(APPS,{filters,selectedWilaya:null,query:'education'});
    expect(education.length).toBeGreaterThan(0);
    expect(education.some(a=>a.category==='education')).toBe(true);
    expect(filterApps(APPS,{filters,selectedWilaya:null,query:'بَجَايَة',wilayas:WILAYAS})).toEqual(APPS.filter(app=>isAppAvailableInWilaya(app,6)));
    expect(filterApps(APPS,{filters,selectedWilaya:null,query:'31',wilayas:WILAYAS})).toEqual(APPS.filter(app=>isAppAvailableInWilaya(app,31)));
  });
  it('keeps an active wilaya constraint when searching or filtering',()=>{
    const local={...APPS[0],id:'local',coverage:[16]};
    expect(filterApps([local],{filters,selectedWilaya:31,query:local.nameFr})).toEqual([]);
    expect(sortWilayaApps([APPS[0],local],16)[0].id).toBe('local');
  });
});
