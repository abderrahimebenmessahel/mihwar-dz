import {describe,it,expect} from 'vitest';
import {rejection,normalise,documentInfo,titleSimilarity,request,categoryFor} from '../../scripts/lib/discovery.mjs';
describe('discovery boundaries',()=>{
 it('rejects social, assets, credentials, unsupported schemes and long queries',()=>{
  for(const url of ['https://facebook.com/x','https://example.dz/a.pdf','file:///a','https://u:p@example.dz','https://example.dz/?q='+'x'.repeat(121)])expect(rejection(url)).toBeTruthy();
  expect(rejection('https://apps.apple.com/dz/app/example/id1')).toBeNull();
 });
 it('normalises comparison keys without rewriting stored URLs',()=>{
  expect(normalise('https://www.Example.dz/Path/?utm_source=x')).toBe('https://example.dz/path');
  expect(categoryFor('https://univ.edu.dz/')).toBe('education');expect(categoryFor('https://unlisted.dz/')).toBe('uncategorised');
  expect(titleSimilarity('Portail CNAS','CNAS Portail')).toBe(1);
 });
 it('records target metadata separately from referring anchor text',()=>{
  const doc=documentInfo('<title>Official</title><meta name="description" content="Description"><a href="/Product?ID=UPPER">Entry</a><link rel="icon" href="/logo.png">','https://example.dz/');
  expect(doc.links[0]).toEqual({url:'https://example.dz/Product?ID=UPPER',anchor:'Entry'});expect(doc.icons).toEqual(['https://example.dz/logo.png']);
 });
 it('limits redirects and rejects an out-of-scope redirect before fetching it',async()=>{
  let calls=0;const fetcher=async()=>{calls++;return new Response(null,{status:302,headers:{location:'https://other.dz/'}});};
  const blocked=await request('https://example.dz',{accept:(u:string)=>u.startsWith('https://example.dz'),fetcher});expect(blocked.error).toBe('redirect-outside-scope');expect(calls).toBe(1);
  calls=0;const limit=await request('https://example.dz',{fetcher});expect(limit.error).toBe('redirect-limit');expect(calls).toBe(4);
 });
});
