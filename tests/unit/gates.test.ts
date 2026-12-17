import {describe,expect,it} from 'vitest';
import {allowed,readTiers} from '../../src/lib/allowlist.mjs';
import {violations} from '../../scripts/check-allowlist.mjs';
import {classifyCheck,checkUrl} from '../../scripts/check-links.mjs';
import {validate} from '../../scripts/validate-content.mjs';
import {APPS} from '../../src/data/apps';
describe('publication boundaries',()=>{
  it('rejects host tricks and unlisted subdomains',()=>{
    for(const url of ['https://cnas.dz.evil.test','https://evil.test@cnas.dz','https://account.cnas.dz','http://cnas.dz'])expect(allowed(url,'service')).toBe(false);
    expect(allowed('https://www.cnas.dz/','service')).toBe(true);
  });
  it('rejects remote assets and misclassified citations',()=>{
    const tiers=readTiers(),origin='https://mihwar-dz.pages.dev';
    expect(violations('<script src="https://cnas.dz/a.js"></script>',tiers,origin)).toHaveLength(1);
    expect(violations('<a data-link-tier="evidence" href="https://aps.dz">Source</a>',tiers,origin)).toHaveLength(1);
    expect(violations('<footer data-link-context="attribution"><a data-link-tier="attribution" href="https://openstreetmap.org/copyright">OSM</a></footer>',tiers,origin)).toEqual([]);
  });
  it('requires recorded sources and rejects invented seeds',()=>{
    expect(APPS).toHaveLength(30);
    expect(()=>validate(APPS)).not.toThrow();expect(()=>validate([{...APPS[0],id:'invented'}])).toThrow();
    expect(()=>validate([{...APPS[0],lastChecked:'2099-01-01'}])).toThrow();
  });
  it('retains probe failures without presenting uncertain attributes as verified',()=>{
    expect(APPS.find(a=>a.id==='baridimob')?.linkStatus).toBe('unknown');
    expect(APPS.find(a=>a.id==='baridimob')?.webUrl).toBe(APPS.find(a=>a.id==='baridiweb')?.webUrl);
    expect(()=>validate([{...APPS[0],sources:['https://cnas.dz/unopened']}])).toThrow();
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
    const result=await checkUrl('https://cnas.dz','service',readTiers(),async()=>{calls++;return new Response(null,{status:302,headers:{location:'https://aps.dz'}});});
    expect(calls).toBe(1);expect(result.reason).toBe('Redirect outside tier');
  });
});
