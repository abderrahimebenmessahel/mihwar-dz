import {describe,it,expect} from 'vitest';
import fs from 'node:fs';
import {APPS} from '../../src/data/apps';
import {CATEGORIES} from '../../src/data/categories';
import {productSearchFields,rankSearchDocuments} from '../../src/lib/search-core.mjs';
import {googleResults,appleResults,firstExactTitle} from '../../scripts/lib/store-resolution.mjs';
import {sortWilayaApps} from '../../src/utils/directory';
import {checkCuration,disqualifiedUrl} from '../../scripts/check-curation.mjs';

const cases=[['بريدي','baridimob'],['barid','baridimob'],['موبيليس','mobilis'],['أوريدو','ooredoo'],['عدل','aadl'],['سكني','sakani'],['بروغرس','progres'],['ouedkniss','ouedkniss'],['jibayatic','jibayatic'],['جبايتيك','jibayatic'],['heetch','heetch']];
describe('Amendment 8 seed catalogue',()=>{
  it('enforces Gate E against additions, omissions, rewritten URLs, scopes and names',()=>{
    expect(checkCuration()).toMatchObject({published:72,appOnlyFailures:0});
    expect(()=>checkCuration(APPS.slice(1))).toThrow(/E1/);
    expect(()=>checkCuration([...APPS,{...APPS[0],id:'crawler-record'}])).toThrow(/E1/);
    for(const change of [{nameFr:'Renamed'},{owner:'government'},{scope:'99'},{coverage:[31]},{channels:[{kind:'web',url:'https://dzds.dz/invented',primary:true}]}])expect(()=>checkCuration(APPS.map((app,index)=>index===0?{...app,...change}:app))).toThrow();
  });
  it('keeps university, library, news, activity and PDF paths as a tripwire',()=>{
    for(const url of ['https://alumni.univ-setif.dz/','https://biblio.cerist.dz/','https://library.example.dz/','https://cnas.dz/activites/','https://cnas.dz/actualites/','https://cnas.dz/guide.pdf'])expect(disqualifiedUrl(url)).toBe(true);
    expect(disqualifiedUrl('https://www.cerist.dz/')).toBe(false);
  });
  it('publishes the authoritative seed rows only, with exact names, enums and scopes',()=>{
    const seeds=JSON.parse(fs.readFileSync('data/seed-catalogue.json','utf8'));
    const failures=JSON.parse(fs.readFileSync('data/seed-channel-resolution.json','utf8')).appOnlyFailures;
    expect(seeds).toHaveLength(72);expect(APPS.map(app=>app.id).sort()).toEqual(seeds.filter((row:{id:string})=>!failures.some((failure:{id:string})=>failure.id===row.id)).map((row:{id:string})=>row.id).sort());
    for(const seed of seeds){const app=APPS.find(app=>app.id===seed.id);if(!app)continue;expect(app).toMatchObject({nameAr:seed.nameAr,nameFr:seed.nameFr,owner:seed.owner,scope:seed.scope,category:seed.category,platforms:seed.platforms});}
    expect(CATEGORIES.map(category=>category.id)).toEqual(['documents','money','work','housing','health','education','transport','utilities','market','safety']);
  });
  for(const lang of ['ar','fr'])for(const [query,id] of cases)it(`${lang}: ${query} finds seeded ${id}`,()=>{
    const documents=APPS.map(app=>({...app,status:app.linkStatus,fields:productSearchFields(app)}));
    expect(rankSearchDocuments(query,documents,{lang}).map((app:{id:string})=>app.id)).toContain(id);
  });
  it('puts seeded local products before national ones without adding coverage',()=>{
    for(const code of [16,22,31]){const rows=sortWilayaApps(APPS.filter(app=>app.coverage==='national'||app.coverage.includes(code)),code);const firstNational=rows.findIndex(app=>app.coverage==='national');expect(rows.slice(firstNational).every(app=>app.coverage==='national')).toBe(true);}
    expect(APPS.find(app=>app.id==='sba-services')?.coverage).toEqual([22]);
    expect(APPS.find(app=>app.id==='arkami')?.channels).toEqual([{kind:'ussd',code:'*254#',primary:true}]);
    expect(APPS.find(app=>app.id==='sntf')?.channels.map(channel=>channel.kind)).toEqual(['web']);
  });
});
describe('deterministic store title resolution',()=>{
  it('uses the first exact title after case and diacritic normalization only',()=>{
    const rows=[{title:'Wrong product',url:'one'},{title:'MY IDÓOM',url:'two'},{title:'My Idoom',url:'three'}];
    expect(firstExactTitle(rows,'my idoom')?.url).toBe('two');expect(firstExactTitle(rows,'My Idoom app')).toBeNull();
  });
  it('extracts Play card titles without ratings or publishers, preserving order',()=>{
    const html='<a href="/store/apps/details?id=one"><span class="DdYX5"><span>App One</span></span><span>Publisher 4.5</span></a><a href="/store/apps/details?id=two"><div class="DdYX5">App Two</div></a>';
    expect(googleResults(html).map((row:{title:string})=>row.title)).toEqual(['App One','App Two']);
    expect(appleResults(JSON.stringify({results:[{trackName:'Test',trackViewUrl:'https://apps.apple.com/dz/app/test/id123'},{trackName:'Spoof',trackViewUrl:'https://example.org/app'}]}))).toHaveLength(1);
  });
});
