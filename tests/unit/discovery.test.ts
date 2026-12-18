import {describe,it,expect} from 'vitest';
import {rejection,normalise,documentInfo,titleSimilarity,request,categoryFor} from '../../scripts/lib/discovery.mjs';
import {platformKey,platformsFrom,entryStatus} from '../../scripts/promote.mjs';
import {platformRequest} from '../../scripts/lib/platform-fetch.mjs';
import {generateEditorial} from '../../scripts/lib/platform-editorial.mjs';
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
  it('uses declared platform splits and otherwise one platform per exact host',()=>{
  expect(platformKey('https://poste.dz/baridimob/settings')).toBe('poste.dz/baridimob');
  expect(platformKey('https://poste.dz/baridiweb')).toBe('poste.dz/baridiweb');
  expect(platformKey('https://www.poste.dz/news')).toBe('poste.dz');
  expect(platformKey('https://paiement.algerietelecom.dz/')).toBe('paiement.algerietelecom.dz');
  expect(platformKey('https://algerietelecom.dz/e-paiement')).toBe('algerietelecom.dz/e-paiement');
   expect(platformKey('https://a.example.dz/')).not.toBe(platformKey('https://example.dz/'));
   expect(platformKey('https://play.google.com/store/apps/details?id=dz.cnr.mobi_cis&hl=fr')).toBe('play.google.com/store/apps/details?hl=fr&id=dz.cnr.mobi_cis');
   expect(platformKey('https://play.google.com/store/apps/details?id=some.other.app')).toBe('play.google.com');
 });
  it('counts only distinct platform keys with verified directory evidence',()=>{
  const pages=[{requested:'https://directory.dz/',finalUrl:'https://directory.dz/',status:200,sha256:'a'.repeat(64)}];
  const links=['https://one.dz/first','https://one.dz/second','https://two.dz/'].map(url=>({url,parent:'https://directory.dz/',parentSha256:'a'.repeat(64),discoveredAt:'2026-12-18T00:00:00.000Z'}));
  const result=platformsFrom({startedFrom:['https://directory.dz/'],directories:['https://directory.dz/'],pages,links});
  expect(result.map(item=>item.key)).toEqual(['one.dz','two.dz']);
  expect(result.every(item=>item.evidenceUrl==='https://directory.dz/')).toBe(true);
   expect(platformsFrom({directories:['https://directory.dz/'],pages,links:links.map(link=>({...link,parentSha256:'b'.repeat(64)}))})).toEqual([]);
  });
  it('promotes only declared store listing paths from directory evidence',()=>{
   const digest='c'.repeat(64),parent='https://directory.dz/';
   const result=platformsFrom({directories:[parent],pages:[{requested:parent,finalUrl:parent,status:200,sha256:digest}],links:[
    {url:'https://play.google.com/store/apps/details?id=dz.arpce.jawdati',parent,parentSha256:digest},
    {url:'https://play.google.com/store/apps/details?id=unlisted.app',parent,parentSha256:digest},
   ]});
   expect(result.map(platform=>platform.key)).toEqual(['play.google.com/store/apps/details?id=dz.arpce.jawdati']);
  });
  it('keeps a directory-declared platform when TLS validation fails but tolerant retry works',async()=>{
  const strict=async()=>{throw Object.assign(new Error('certificate chain'),{cause:{code:'UNABLE_TO_VERIFY_LEAF_SIGNATURE'}});};
  const tolerant=async()=>new Response('<html><head><title>CNAC</title></head><body><p>Public portal.</p></body></html>',{status:200,headers:{'content-type':'text/html'}});
  const result=await platformRequest('https://cnac.dz/',{fetcher:strict,insecureFetcher:tolerant});
  const observed=result as typeof result & {tls?:string;document?:{title:string}};expect(result.status).toBe(200);expect(observed.tls).toBe('invalid');expect(observed.document?.title).toBe('CNAC');
  });
  it('keeps a directory-declared platform when the fetched page has no title',async()=>{
   const fetcher:typeof fetch=async()=>new Response('<html><body>Page content</body></html>',{status:200,headers:{'content-type':'text/html'}});
   const result=await platformRequest('https://untitled.dz/',{fetcher});
   const observed=result as typeof result & {document?:{title:string};error?:string};expect(result.status).toBe(200);expect(observed.document?.title).toBe('');expect(observed.error).toBeUndefined();
  });
 it('tries HTTPS before preserving a working HTTP-only URL',async()=>{
  const seen:string[]=[];const fetcher:typeof fetch=async(input)=>{const url=String(input);seen.push(url);return url.startsWith('https:')?new Response(null,{status:503}):new Response('<title>Example</title>',{status:200,headers:{'content-type':'text/html'}});};
  const result=await platformRequest('http://example.dz/',{fetcher});
  expect(seen).toEqual(['https://example.dz/','http://example.dz/']);expect('insecure' in result&&result.insecure).toBe(true);expect(result.finalUrl).toBe('http://example.dz/');
 });
 it('generates source-grounded bilingual editorial without making translation a gate',async()=>{
  const result=await generateEditorial({key:'ministry.dz',anchor:'Example product'}, {title:'Ministère de Test | Portal',description:'A portal for people.',headings:['Portal'],paragraphs:['This platform lists public information. It links to online resources.']},{translator:async(_text:string,to:string)=>to==='ar'?'نص مترجم.':'Cette plateforme répertorie des informations publiques. Elle renvoie vers des ressources en ligne.'});
  expect(result.nameAr).toBe('Portal');expect(result.nameFr).toBe('Portal');expect(result.editorialStatus).toBe('auto');expect(result.translation.status).toBe('auto');expect(result.descriptionAr).not.toBe(result.descriptionFr);
  expect(result.descriptionFr).toContain('Cette plateforme');expect(result.descriptionFr).not.toContain('This platform');
  const fallback=await generateEditorial({key:'offline.dz',anchor:'Offline service'},null,{translator:async()=>null});
  expect(fallback.descriptionAr).toContain('الدليل');expect(fallback.descriptionFr).toContain('répertoire');expect(fallback.editorialStatus).toBe('auto');expect(fallback.translation.status).toBe('none');
 });
 it('does not publish server error or default installation text as product features',async()=>{
  for(const doc of [
   {title:'502 Bad Gateway',paragraphs:['The 502 status code indicates an invalid response from an inbound server. This is an error.']},
    {title:'Apache2 Ubuntu Default Page',paragraphs:['This is the default welcome page used to test the correct operation of the Apache2 server. It is based on Debian.']},
    {title:'Test Page for the HTTP Server on AlmaLinux',paragraphs:['This page is used to test the proper operation of the HTTP server. The installation works.']},
  ]){
   const result=await generateEditorial({key:'library.dz',anchor:'Catalogue'},doc,{translator:async()=>{throw Error('Boilerplate must not be translated');}});
   expect(result.nameFr).toBe('Catalogue');expect(result.editorialBasis).toBe('directory-declaration');expect(result.descriptionFr).toContain('répertoire');expect(result.descriptionAr).toContain('الدليل');expect(result.descriptionFr).not.toMatch(/Apache|Gateway/);
   expect(entryStatus({status:200,document:doc,finalUrl:'https://library.dz/'},'library.dz')).toBe('unknown');
  }
 });
});
