import {describe,expect,it} from 'vitest';
import {allowed,readTiers} from '../../src/lib/allowlist.mjs';
import {violations} from '../../scripts/check-allowlist.mjs';
import {classifyCheck,checkUrl} from '../../scripts/check-links.mjs';
import {validate} from '../../scripts/validate-content.mjs';
import {APPS} from '../../src/data/apps';
import {channelSamples} from '../../scripts/visual-contract.mjs';
import type {Channel} from '../../src/types/mihwar';
import {auditOwnerLine,OWNER_LINE} from '../../scripts/check-owner-line.mjs';
describe('publication boundaries',()=>{
  it('keeps secondary-only iOS channels in the production style contract',()=>{
    const sample=channelSamples(APPS,'ios');
    expect(sample.primary).toBeUndefined();
    expect(sample.secondary?.channels.some((channel:Channel)=>channel.kind==='ios'&&!channel.primary)).toBe(true);
    expect(channelSamples(APPS,'android').primary).toBeDefined();
  });
  it('rejects host tricks and unlisted subdomains',()=>{
    for(const url of ['https://cnas.dz.evil.test','https://evil.test@cnas.dz','https://account.cnas.dz','http://cnas.dz'])expect(allowed(url,'service')).toBe(false);
    expect(allowed('https://www.cnas.dz/','service')).toBe(true);
    expect(allowed('http://www.cnas.dz/','service')).toBe(false);
    expect(allowed('http://www.cnas.dz/','service',readTiers(),true)).toBe(true);
  });
  it('rejects remote assets and misclassified citations',()=>{
    const tiers=readTiers(),origin='https://mihwar-dz.pages.dev';
    expect(violations('<script src="https://cnas.dz/a.js"></script>',tiers,origin)).toHaveLength(1);
    expect(violations('<a data-link-tier="evidence" href="https://aps.dz">Source</a>',tiers,origin)).toHaveLength(1);
    expect(violations('<footer data-link-context="attribution"><a data-link-tier="attribution" href="https://openstreetmap.org/copyright">OSM</a></footer>',tiers,origin)).toEqual([]);
  });
  it('requires seed identity, opened-page receipts and bilingual editorial',()=>{
    expect(APPS.length).toBe(72);
    expect(APPS.every(app=>app.editorialBasis==='seed-owner'&&app.whoAr&&app.whoFr&&app.howToStartAr&&app.howToStartFr)).toBe(true);
    expect(APPS.every(app=>app.channels.filter(channel=>channel.primary).length===1)).toBe(true);
    expect(()=>validate(APPS)).not.toThrow();expect(()=>validate([{...APPS[0],channels:[{kind:'web',primary:true,url:'https://cnas.dz/invented'}]}])).toThrow();
    expect(()=>validate([{...APPS[0],lastChecked:'2099-01-01'}])).toThrow();
  });
  it('requires one primary channel and merges the postal web channel',()=>{
    expect(APPS.some(a=>a.id==='baridiweb')).toBe(false);
    expect(()=>validate([{...APPS[0],channels:APPS[0].channels.map(c=>({...c,primary:false}))}])).toThrow();
    expect(()=>validate([{...APPS[0],sources:['https://cnas.dz/unopened']}])).toThrow();
  });
  it('keeps the owner line unique, Arabic-marked and byte-identical',()=>{
    const valid=`<footer><p data-owner-line lang="ar" dir="rtl">${OWNER_LINE}</p></footer>`;
    expect(auditOwnerLine(valid)).toBe(true);
    expect(auditOwnerLine(valid.replace('lang="ar"','lang="fr"'))).toBe(false);
    expect(auditOwnerLine(valid.replace(OWNER_LINE,`${OWNER_LINE} `))).toBe(false);
    expect(auditOwnerLine(`${valid}${valid}`)).toBe(false);
  });
});
describe('link observations',()=>{
  it('requires consecutive 404/410 and resets after unknown',()=>{
    for(const status of [403,405,429,500,null])expect(classifyCheck(status,false,{http:404})).toBe('unknown');
    expect(classifyCheck(404,false,{http:410,checkedAt:'2026-12-10T00:00:00Z'},'2026-12-17T00:00:00Z')).toBe('broken');
    expect(classifyCheck(404,false,{http:410,checkedAt:'2026-12-17T00:00:00Z'},'2026-12-17T01:00:00Z')).toBe('unknown');
    expect(classifyCheck(404,false,{http:503})).toBe('unknown');
  });
  it('never follows a redirect outside the original tier',async()=>{
    let calls=0;
    const result=await checkUrl('https://cnas.dz','service',readTiers(),async()=>{calls++;return new Response(null,{status:302,headers:{location:'https://openstreetmap.org/copyright'}});});
    expect(calls).toBe(1);expect(result.reason).toBe('Redirect outside tier');
  });
});
