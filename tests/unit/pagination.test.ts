import {it,expect} from 'vitest';
import {productPaths} from '../../src/lib/routes';
import {APPS} from '../../src/data/apps';
it('emits 24-card catalogue and wilaya pages, including page one',()=>{
  const apps=Array.from({length:49},(_,i)=>({...APPS[0],id:`test-${i}`,coverage:i<24?'national' as const:[31]}));
  const paths=productPaths(apps).map(p=>p.params.route);
  for(const prefix of ['','fr/']){
    expect(paths).toContain(prefix+'apps/page/1');
    expect(paths).toContain(prefix+'apps/page/3');
    expect(paths).not.toContain(prefix+'apps/page/4');
    expect(paths).toContain(prefix+'wilaya/31/page/3');
    expect(paths).not.toContain(prefix+'wilaya/01/page/2');
    expect(paths).toContain(prefix+'app/test-48');
  }
  expect(new Set(paths).size).toBe(paths.length);
});
