// The same oblique projection supplies SVG and three.js vertex positions.
export const project = (x,y,z=0) => [380+(x-300)*1.05+(y-310)*.12, 202+(y-310)*.54-(x-300)*.12-z];
export function simplifyHero(d) {
  return d.split('M').filter(Boolean).map(r=>{
    const points=[...r.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map(m=>[Number(m[1]),Number(m[2])]);
    const kept=[points[0]];
    for(const p of points.slice(1,-1)){const previous=kept.at(-1);if(Math.hypot(p[0]-previous[0],p[1]-previous[1])>=2)kept.push(p);}
    kept.push(points.at(-1));
    return (kept.length<4?points:kept).map((p,i)=>`${i?'L':'M'}${p.join(',')}`).join('')+'Z';
  }).join('');
}
export function projectRegion(d) {
  const rings=d.split('M').filter(Boolean).map(r=>[...r.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g)].map(m=>[Number(m[1]),Number(m[2])]));
  const path=(points,z)=>points.map(([x,y],i)=>`${i?'L':'M'}${project(x,y,z).map(v=>v.toFixed(2)).join(',')}`).join('')+'Z';
  const sides=rings.flatMap(r=>r.slice(0,-1).map(([x,y],i)=>{const [nx,ny]=r[i+1];const ps=[project(x,y,0),project(nx,ny,0),project(nx,ny,28),project(x,y,28)];return ps.map((p,j)=>`${j?'L':'M'}${p.map(v=>v.toFixed(2)).join(',')}`).join('')+'Z';})).join('');
  return {top:rings.map(r=>path(r,28)).join(''),sides};
}
