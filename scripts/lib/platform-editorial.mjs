import fs from 'node:fs';
import {createHash} from 'node:crypto';
const file='artifacts/platform-translations.json';
const cache=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
const language=text=>/[\u0600-\u06ff]/.test(text)?'ar':'fr';
const sentence=text=>text.trim().replace(/[.!?؟]+$/,'')+'.';
const prohibited=/\b(frais|tarif|gratuit|payant|délai|jours? ouvr|loi|décret|juridique|dinars?|dzd|da\b)|رسوم|مجاني|تكلفة|آجال|أيام|قانون|مرسوم|دينار/i;
export function sourceCopy(doc){
  const paragraph=(doc?.paragraphs??[]).find(text=>!prohibited.test(text)&&!/(cookie|copyright|javascript|inscrivez.vous|newsletter)/i.test(text));
  if(!paragraph)return null;
  const parts=paragraph.split(/(?<=[.!?؟])\s+|\s*[;؛]\s*/u).map(s=>s.trim()).filter(Boolean);
  // Extract only source assertions. A translation may rephrase them, never extend them.
  if(parts.length<2){const clauses=paragraph.split(/\s*[,،]\s*/).filter(s=>s.length>35);if(clauses.length>=2)return clauses.slice(0,2).map(sentence).join(' ');return null;}
  return parts.slice(0,2).map(sentence).join(' ').slice(0,900);
}
async function translate(text,to){
  const key=createHash('sha256').update(to+'\n'+text).digest('hex');if(cache[key])return cache[key];
  // Build-time public-text translation only: no key, account, runtime request or asset.
  // Failure falls back to bilingual facts from the recorded introduction, never a hold.
  try{
    const url=new URL('https://translate.googleapis.com/translate_a/single');
    for(const [k,v] of Object.entries({client:'gtx',sl:'auto',tl:to,dt:'t',q:text}))url.searchParams.set(k,v);
    const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(String(r.status));
    const result=(await r.json())[0].map(row=>row[0]).join('');if(!result||to==='ar'&&!/[\u0600-\u06ff]/.test(result))return null;
    cache[key]=result;fs.mkdirSync('artifacts',{recursive:true});fs.writeFileSync(file,JSON.stringify(cache)+'\n');return result;
  }catch{return null;}
}
export function cleanTitle(title,fallback){
  const name=(title??'').replace(/\b(accueil|home(?:page)?|bienvenue|welcome(?: to)?|site officiel|official website)\b|الصفحة الرئيسية|الصفحة الرئيسيّة|الموقع الرسمي/gi,'').replace(/^minist[eè]re\b[^|–—:;]*[|–—:;]?\s*/i,'').replace(/^وزارة\s+[^|–—:;]*[|–—:;]?\s*/,'').replace(/\s+[|·-]\s+(?:site officiel|official website|portail officiel|الموقع الرسمي).*$/i,'').replace(/^[\s|–—:.-]+|[\s|–—:.-]+$/g,'').replace(/\s+/g,' ').trim();
  return name.length>2&&!/just a moment|access denied|403|404|error|index of|iis windows|under construction/i.test(name)?name:fallback;
}
export async function generateEditorial(platform,doc,{translator=translate}={}){
  const name=cleanTitle(doc?.title,platform.anchor&&platform.anchor.length>2?platform.anchor:platform.key);
  const fallback={ar:`يذكر الدليل «${name}» ويربط بهذه المنصة. يمكنك فتح الرابط للاطلاع على محتواها؛ لم تُتحقق وظائفها التي تتطلب تسجيل الدخول.`,fr:`Le répertoire cite « ${name} » et renvoie vers cette plateforme. Vous pouvez ouvrir ce lien pour consulter son contenu ; les fonctions après connexion ne sont pas vérifiées.`};
  const source=sourceCopy(doc);
  const tag=[doc?.description?.length<=140?doc.description:'',...(doc?.headings??[])].find(value=>value&&value.length<=140&&!prohibited.test(value))?.slice(0,140)??'';
  let translationFailed=false;const translatedFields=[];
  const bilingual=async(text,fallbacks,field)=>{
    if(!text)return fallbacks;const from=language(text),other=from==='ar'?'fr':'ar',translated=await translator(text,other);
    if(!translated||prohibited.test(translated)){translationFailed=true;return fallbacks;}translatedFields.push(field);
    return {[from]:text,[other]:field==='tagline'?translated.slice(0,140):translated};
  };
  const description=await bilingual(source,fallback,'description');
  const tagline=await bilingual(tag,{ar:'منصة مذكورة في الدليل',fr:'Plateforme citée dans le répertoire'},'tagline');
  return {nameAr:name,nameFr:name,taglineAr:tagline.ar,taglineFr:tagline.fr,descriptionAr:description.ar,descriptionFr:description.fr,editorialStatus:'auto',editorialBasis:source?'source-paragraph':'directory-declaration',translation:{status:translationFailed?'failed':translatedFields.length?'auto':'none',fields:translatedFields,nameTranslated:false}};
}
