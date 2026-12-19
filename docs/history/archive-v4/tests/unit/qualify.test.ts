import {describe,it,expect} from 'vitest';
import {classifyCandidate,SECTION_LABELS} from '../../scripts/qualify.mjs';
import {readFileSync} from 'node:fs';
import {productPaths} from '../../src/lib/routes';

const receipt=(title:string,h1:string[]=[])=>({status:200,contentType:'text/html',document:{title,h1,passwordForm:false,links:[]}});
const candidate=(id:string,url:string)=>({id,channels:[{url,primary:true}],evidenceUrl:'https://directory.dz/',evidenceSha256:'a'.repeat(64)});
const classify=(app:ReturnType<typeof candidate>,observed:unknown)=>classifyCandidate(app as any,{receipt:observed} as any);

describe('Amendment 7 relevance regressions',()=>{
  it('rejects-university-activities-page in Arabic and French route output',()=>{
    const apps=JSON.parse(readFileSync('content/apps.json','utf8'));
    expect(apps.some((app:unknown)=>JSON.stringify(app).includes('activite-univ-batna2-dz'))).toBe(false);
    const audit=JSON.parse(readFileSync('data/curation-audit.json','utf8'));
    const failed=audit.records.find((row:{id:string})=>row.id==='activite-univ-batna2-dz');
    expect(failed?.decision).toBe('demoted');expect(failed?.rule).toBe('section-title:activités');
    const routes=productPaths(apps).map(route=>route.params.route);
    expect(routes).not.toContain('app/activite-univ-batna2-dz');
    expect(routes).not.toContain('fr/app/activite-univ-batna2-dz');
  });
  it('rejects-legislation-subpage found in the audit before product signals',()=>{
    const audit=JSON.parse(readFileSync('data/curation-audit.json','utf8'));
    const failed=audit.records.find((row:{rule:string})=>row.rule==='disallowed-path:textes?');
    expect(failed?.decision).toBe('demoted');
    const result=classify(candidate(failed.id,failed.url),receipt('Plateforme de services'));
    expect(result.rule).toBe('disallowed-path:textes?');
    for(const url of ['https://univ.dz/activite/','https://univ.dz/fr/actualites/']){
      const result=classify(candidate('candidate',url),receipt('Plateforme de services'));
      expect(result.decision).toBe('demoted');expect(result.rule.startsWith('disallowed-path:')).toBe(true);
    }
  });
  it('rejects-client-at-home-section even when a login form is present',()=>{
    const audit=JSON.parse(readFileSync('data/curation-audit.json','utf8'));
    const failed=audit.records.find((row:{id:string})=>row.id==='client-at-dz');
    expect(failed?.decision).toBe('demoted');
    expect(classify(candidate(failed.id,failed.url),receipt(failed.title)).rule).toBe('section-title:home');
    for(const title of SECTION_LABELS){
      const result=classify(candidate('candidate','https://univ.dz/'),{...receipt(title),document:{...receipt(title).document,passwordForm:true}});
      expect(result.decision).toBe('demoted');expect(result.rule.startsWith('section-title:')).toBe(true);
    }
  });
  it('rejects-ccomptes-news-heading as a product qualification',()=>{
    const audit=JSON.parse(readFileSync('data/curation-audit.json','utf8'));
    expect(audit.records.find((row:{id:string})=>row.id==='ccomptes-dz')?.decision).toBe('demoted');
    const result=classify(candidate('ccomptes-dz','https://ccomptes.dz/'),receipt('Accueil - Cour des comptes',['Cour des comptes','Applications de l’intelligence artificielle dans l’audit']));
    expect(result.decision).toBe('demoted');expect(result.rule).toBe('no-product-signal');
  });
});
