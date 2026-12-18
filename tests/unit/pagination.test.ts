import {it,expect} from 'vitest';
import {productPaths} from '../../src/lib/routes';
import {APPS} from '../../src/data/apps';
it('emits every catalogue page but only applicable wilaya pages across the 48-record boundary',()=>{
  const apps=Array.from({length:97},(_,i)=>({...APPS[0],id:`test-${i}`,coverage:i<48?'national' as const:[31]}));
  const paths=productPaths(apps).map(p=>p.params.route);
  for(const prefix of ['','fr/']){
    expect(paths).toContain(prefix+'apps/page/3');
    expect(paths).not.toContain(prefix+'apps/page/4');
    expect(paths).toContain(prefix+'wilaya/31/page/3');
    expect(paths).not.toContain(prefix+'wilaya/01/page/2');
    expect(paths).toContain(prefix+'app/test-96');
  }
  expect(new Set(paths).size).toBe(paths.length);
});
