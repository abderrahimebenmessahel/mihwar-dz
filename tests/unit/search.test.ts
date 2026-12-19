import {describe,it,expect} from 'vitest';
import {editDistanceAtMostOne,normalizeSearch,rankSearchDocuments} from '../../src/lib/search-core.mjs';

type SearchDocument={id:string;nameAr:string;nameFr:string;status:string;fields:Record<string,string[]>};
const documents:SearchDocument[]=[
  {id:'baridimob',nameAr:'بريدي موب',nameFr:'BaridiMob',status:'live',fields:{name:['بريدي موب','بريد','بريدي','BaridiMob','barid'],tagline:['خدمات بريدية'],category:['money'],wilaya:['وهران','Oran'],description:['خدمة الدفع الإلكتروني']}},
  {id:'poste',nameAr:'بريد الجزائر',nameFr:'Algérie Poste',status:'unknown',fields:{name:['Algérie Poste','poste'],tagline:['الخدمات البريدية'],category:['money'],wilaya:['وهران','Oran'],description:['خدمات بريد الجزائر']}},
  {id:'cnas',nameAr:'CNAS',nameFr:'CNAS',status:'live',fields:{name:['CNAS','سيانس'],tagline:['التأمينات الاجتماعية'],category:['social'],wilaya:['وهران','Oran'],description:['خدمات الضمان الاجتماعي']}},
  {id:'portal',nameAr:'منصة الخدمات',nameFr:'Plateforme de services',status:'live',fields:{name:['منصة','plateforme'],tagline:['خدمات رقمية'],category:['documents'],wilaya:['وهران','Oran'],description:['خدمات المواطنين']}},
  {id:'noise',nameAr:'دليل آخر',nameFr:'Guide',status:'unknown',fields:{name:['guide'],tagline:['liste'],category:['reference'],wilaya:['الجزائر','Alger'],description:['information']}},
];
const ids=(query:string,lang:'ar'|'fr'='ar')=>{
  const ranked:Array<SearchDocument&{score:number;nameLength:number}>=rankSearchDocuments(query,documents,{lang});
  return ranked.map(row=>row.id);
};

describe('normalized multilingual catalogue search',()=>{
  it('finds BaridiMob in Arabic and French spellings',()=>{
    expect(ids('بريد')).toContain('baridimob');expect(ids('بريدي')).toContain('baridimob');
    expect(ids('barid')).toContain('baridimob');expect(ids('bared')).toContain('baridimob');
  });
  it('normalizes hamza, diacritics, taa marbuta, Arabic digits and separated numbers',()=>{
    expect(normalizeSearch('مَنْصَة')).toBe('منصه');expect(ids('منصه')).toContain('portal');
    expect(normalizeSearch('أُورَان')).toBe('اوران');expect(normalizeSearch('٠ ٣١')).toBe('031');
  });
  it('matches postal and CNAS names, including Arabic transliteration, in French UI',()=>{
    expect(ids('post')).toContain('poste');expect(ids('cnas','fr')).toContain('cnas');expect(ids('سيانس','fr')).toContain('cnas');
  });
  it('returns the same wilaya records from Arabic and French names',()=>{
    expect([...ids('وهران')].sort()).toEqual([...ids('oran','fr')].sort());
  });
  it('requires every query token and allows one edit on tokens of four or more letters',()=>{
    expect(ids('poste oran')).toContain('poste');expect(ids('poste oran')).not.toContain('noise');
    expect(editDistanceAtMostOne('bared','barid')).toBe(true);expect(editDistanceAtMostOne('post','pasta')).toBe(false);
  });
  it('ranks name matches above description matches, then shorter names, then verified-live',()=>{
    const ranked:Array<SearchDocument&{score:number;nameLength:number}>=rankSearchDocuments('services',[
      {id:'description',nameAr:'Longer record',nameFr:'Long record',status:'live',fields:{description:['services']}},
      {id:'name-long',nameAr:'Long service directory',nameFr:'Long service directory',status:'unknown',fields:{name:['services']}},
      {id:'name-short',nameAr:'Service',nameFr:'Service',status:'unknown',fields:{name:['services']}},
      {id:'name-live',nameAr:'Service',nameFr:'Service',status:'live',fields:{name:['services']}},
    ]);
    expect(ranked.map(row=>row.id)).toEqual(['name-live','name-short','name-long','description']);
  });
});
