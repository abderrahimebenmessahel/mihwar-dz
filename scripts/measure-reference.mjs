import fs from 'node:fs';
import sharp from 'sharp';
const input = 'docs/design/reference.png';
const meta = await sharp(input).metadata();
const regions = [
  ['header', 0, 0, 1586, 66], ['hero', 0, 66, 1586, 348],
  ['categories', 0, 414, 1586, 109], ['panels', 0, 523, 1586, 363], ['footer', 0, 886, 1586, 106],
];
const boxes = {
  header: { brand: [1368,15,190,54], navigation: [204,8,962,50], language: [24,15,153,42] },
  hero: { map: [22,73,713,332], badge: [74,117,151,76], title: [1049,100,479,126], description: [1070,255,448,55], search: [801,325,732,65], button: [801,325,151,65], city: [580,88,480,230] },
  categories: { strip: [23,417,1540,103], back: [37,450,40,40], justice: [101,419,166,97], transport: [281,419,166,97], payments: [461,419,202,97], work: [675,419,166,97], education: [850,419,161,97], health: [1027,419,157,97], housing: [1201,419,159,97], identity: [1375,419,181,97] },
  panels: { trust: [23,548,335,229], install: [23,790,335,87], services: [378,548,903,309], unemployment: [395,609,201,228], chifa: [617,609,202,228], housing: [840,609,202,228], birth: [1062,609,202,228], wilaya: [1301,548,262,309], select: [1317,610,231,43], city: [1303,659,258,172], explore: [1326,794,216,43] },
  footer: { city: [0,887,336,105], tagline: [1338,923,232,44], features: [330,925,1000,49] },
};
const points = {
  bg: [[5,5],[800,14],[1100,90]], surface: [[180,455],[1400,580],[450,600]], border: [[280,415],[110,650],[1320,855]],
  text: [[1445,135],[723,482],[1413,582]], accent: [[888,355],[1230,802],[430,928]], glow: [[606,254],[400,320],[1475,548]],
};
const samples = {};
for (const [role, coords] of Object.entries(points)) samples[role] = await Promise.all(coords.map(async ([x,y]) => {
  const data = await sharp(input).extract({left:x,top:y,width:1,height:1}).removeAlpha().raw().toBuffer();
  return {x,y,hex:'#'+[...data].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()};
}));
fs.mkdirSync('docs/design/regions',{recursive:true});
const entries = [];
for (const [i,[name,x,y,w,h]] of regions.entries()) {
  await sharp(input).extract({left:x,top:y,width:w,height:h}).png().toFile(`docs/design/regions/${String(i).padStart(2,'0')}-${name}.png`);
  entries.push({id:i,name,x,y,w,h,yOffset:y,containerWidth:1540,gutters:23,background:0,elements:Object.fromEntries(Object.entries(boxes[name]).map(([key,[x,y,w,h]])=>[key,{x,y,w,h}]))});
}
const contract = {
  canvas:{width:meta.width,height:meta.height}, desktop:{width:1440,height:900,scale:1440/meta.width},
  regions:entries,samples,
  colors:{bg:'#08031F',surface:'#1B1046',surface2:'#291663',border:'#65439F',text:'#FBF8FF',muted:'#D6CCE8',accent:'#AC43FF',glow:'#9F2CFF',hover:'#BD71FF',cyan:'#68F4E3',map:'#6D19F5',side:'#24005C'},
  type:{display:{px:52,capHeight:37,capHeightRatio:0.7115,weight:700,lineHeight:1.28,letterSpacing:0,face:1},section:{px:24,capHeight:17,capHeightRatio:0.7083,weight:700,lineHeight:1.35,letterSpacing:0,face:1},card:{px:18,capHeight:13,capHeightRatio:0.7222,weight:700,lineHeight:1.4,letterSpacing:0,face:1},body:{px:17,capHeight:12,capHeightRatio:0.7059,weight:400,lineHeight:1.55,letterSpacing:0,face:1},navigation:{px:16,capHeight:11,capHeightRatio:0.6875,weight:400,lineHeight:1.4,letterSpacing:0,face:1},small:{px:14,capHeight:10,capHeightRatio:0.7143,weight:400,lineHeight:1.5,letterSpacing:0,face:1}},
  scale:[0,1,2,4,8,12,16,20,24,28,32,40,44,48,52,64,80,96,128,160,192,256,320,384],
  radii:{card:20,panel:20,pill:32,chip:16},border:1,
  shadow:{x:0,y:12,blur:30,spread:0,alpha:0.38},glow:{x:0,y:0,blur:22,spread:0,alpha:0.45},
  gradient:{angle:150,stops:[0,0.62,1],alpha:[1,1,1]},grain:{alpha:0,blur:0},
  map:{mode:3,projection:0,tilt:58,rotation:-12,extrusion:28,fill:'#6D19F5',side:'#24005C',stroke:'#EEC6FF',strokeWidth:1.4,light:{x:-1,y:-1,z:1},shadow:{x:0,y:10,blur:18,spread:0},hover:{fill:'#BD71FF',duration:180},label:{x:426,y:181,w:28,h:42},rings:{cx:380,cy:285,rx:330,ry:100,rotation:-9}},
  responsive:{desktop:{w:1440,h:900,scale:1440/1586,columns:2,gutters:23*1440/1586},tablet:{w:768,h:1024,typeScale:0.72,gutters:24,columns:1,mapMode:3},mobile:{w:390,h:844,typeScale:0.60,gutters:24,columns:1,mapMode:3},sectionOrder:[0,1,2,3,4]},
  states:{hoverStep:1,focus:{width:2,offset:2},motion:{duration:180,reduced:0}},
};
fs.writeFileSync('docs/design/CONTRACT.json',JSON.stringify(contract,null,2)+'\n');
console.log(JSON.stringify({canvas:contract.canvas,samples},null,2));
