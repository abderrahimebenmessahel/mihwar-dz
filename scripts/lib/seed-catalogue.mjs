import fs from 'node:fs';

export const SEED_FILE='data/seed-catalogue.json';
export const seeds=()=>JSON.parse(fs.readFileSync(SEED_FILE,'utf8'));
export const receiptKey=url=>{const value=new URL(url);value.hash='';return value.href;};
export const KNOWN_STORES={
  baridimob:{android:'ru.bpc.mobilebank.bpc',ios:'id1481839638'},
  dzds:{android:'com.linewell.citizen.aljly'},elhanaa:{android:'dz.cnas.mobile_elhanaa'},
  cnr:{android:'dz.cnr.cnr'},ooredoo:{android:'com.algeria.selfcare.app.android'},
  bdl:{android:'com.aebs.p2bbdl'},badr:{android:'com.ofss.mybadr'},
  wimpay:{android:'com.beyn.bna.wimpay.customer',ios:'id1543884517'},
  yassir:{android:'com.yatechnologies.yassir_rider'},heetch:{android:'com.heetch'},
  temtem:{android:'com.temtemone'},seormob:{android:'com.djm.seor'},
};
export const storeUrl=(kind,id)=>kind==='android'?`https://play.google.com/store/apps/details?id=${id}`:`https://apps.apple.com/dz/app/${id}`;
export const seedCoverage=scope=>scope==='nat'?'national':scope.split(',').map(Number);
export const seedHosts=(records=seeds())=>new Set([...records.filter(row=>!row.url.startsWith('play:')).map(row=>new URL(row.url).hostname.toLowerCase().replace(/^www\./,'')),'play.google.com','apps.apple.com','itunes.apple.com']);
