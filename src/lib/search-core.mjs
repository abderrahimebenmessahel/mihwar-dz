const DIGITS={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9'};

export function normalizeSearch(value){
  return String(value??'')
    .replace(/([a-z])([A-Z])/g,'$1 $2')
    .replace(/[\u064b-\u065f\u0670\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[٠-٩۰-۹]/g,digit=>DIGITS[digit])
    .replace(/(?<=[0-9])[\s._/-]+(?=[0-9])/g,'')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu,' ')
    .trim().split(/\s+/u).filter(Boolean)
    .map(token=>{
      let normalized=token.replace(/([\p{L}])\1+/gu,'$1');
      if(normalized.startsWith('ال')&&Array.from(normalized).length>4)normalized=normalized.slice(2);
      return normalized;
    }).join(' ');
}

export function tokenizeSearch(value){return normalizeSearch(value).split(' ').filter(Boolean);}

export function editDistanceAtMostOne(left,right){
  const a=Array.from(left),b=Array.from(right);
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,edits=0;
  while(i<a.length&&j<b.length){
    if(a[i]===b[j]){i++;j++;continue;}
    if(++edits>1)return false;
    if(a.length===b.length){i++;j++;}
    else if(a.length>b.length)i++;
    else j++;
  }
  if(i<a.length||j<b.length)edits++;
  return edits<=1;
}

export function tokenMatchMethod(query,candidate){
  if(query===candidate)return 0;
  if(query.length>=2&&candidate.startsWith(query))return 1;
  if(Array.from(query).length>=4&&editDistanceAtMostOne(query,candidate))return 2;
  if(query.length>=2&&candidate.includes(query))return 3;
  return -1;
}

export const SEARCH_FIELD_WEIGHT={name:5,tagline:4,category:3,wilaya:2,description:1};

// Shared by the production index builder and catalogue regression tests.
export function productSearchFields(app,category={ar:app.category,fr:app.category}){
  const fields={name:[app.id,app.nameAr,app.nameFr],tagline:[app.taglineAr,app.taglineFr],category:[app.category,category.ar,category.fr],description:[app.descriptionAr,app.descriptionFr]};
  if(/baridi/i.test(`${app.id} ${app.nameFr}`))fields.name.push('بريد','بريدي','barid');
  if(/\bcnas\b/i.test(`${app.id} ${app.nameFr}`))fields.name.push('سيانس');
  return fields;
}

export function rankSearchDocuments(query,documents,{lang='ar'}={}){
  const terms=tokenizeSearch(query);
  if(!terms.length)return [];
  return documents.map(document=>{
    let score=0;
    for(const term of terms){
      let best=-1;
      for(const [field,values] of Object.entries(document.fields??{})){
        for(const raw of values??[])for(const token of tokenizeSearch(raw)){
          const method=tokenMatchMethod(term,token);
          if(method<0)continue;
          const candidate=(3-method)*100+SEARCH_FIELD_WEIGHT[field];
          if(candidate>best)best=candidate;
        }
      }
      if(best<0)return {...document,score:-1};
      score+=best;
    }
    const name=lang==='fr'?(document.nameFr??document.nameAr??''):(document.nameAr??document.nameFr??'');
    return {...document,score,nameLength:Array.from(normalizeSearch(name).replaceAll(' ','')).length};
  }).filter(document=>document.score>=0).sort((a,b)=>b.score-a.score||a.nameLength-b.nameLength||Number(b.status==='live')-Number(a.status==='live')||a.id.localeCompare(b.id));
}
