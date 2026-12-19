import fs from 'node:fs';
const apps=JSON.parse(fs.readFileSync('content/apps.json','utf8'));
if(apps.every(a=>a.channels))throw Error('Channel migration already applied');
const next=apps.filter(a=>a.id!=='baridiweb').map(({webUrl,androidUrl,iosUrl,...app})=>{
  const channels=[['android',androidUrl],['ios',iosUrl],['web',webUrl]].filter(([,url])=>url).map(([kind,url],i)=>({kind,url,primary:i===0,...(app.id==='baridimob'&&kind==='web'?{label:{ar:'نسخة الويب: بريدي ويب',fr:'Version web : BaridiWeb'}}:{})}));
  const group=['cnas','cnas-elhanaa','cnas-teletransmission'];
  return {...app,channels,platforms:channels.map(c=>c.kind),editorialStatus:'auto',icon:{src:`/icons/${app.id}-64.webp`,credit:'Mihwar DZ — monogram',sourceUrl:null},...(group.includes(app.id)?{related:group.filter(id=>id!==app.id)}:{})};
});
fs.writeFileSync('data/seed-editorial.json',JSON.stringify(next,null,2)+'\n');
fs.writeFileSync('content/apps.json',JSON.stringify(next,null,2)+'\n');
console.log(`Migrated ${next.length} products. Publication still requires discovery evidence.`);
