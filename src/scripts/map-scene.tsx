import { createRoot, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { project } from '../lib/map-projection.mjs';
export async function mountMap(stage: HTMLElement) {
  const canvas=stage.querySelector<HTMLCanvasElement>('canvas')!;
  const paths=JSON.parse(stage.closest('figure')!.querySelector('[data-map-geometry]')!.textContent!) as {d:string}[];
  const parsed=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${paths.map(p=>`<path d="${p.d}"/>`).join('')}</svg>`);
  const group=new THREE.Group();
  parsed.paths.forEach(path=>{
    const geometry=new THREE.ExtrudeGeometry(path.toShapes(),{depth:28,bevelEnabled:false,steps:1,curveSegments:2});
    const positions=geometry.getAttribute('position');
    for(let v=0;v<positions.count;v++){const z=positions.getZ(v);const [x,y]=project(positions.getX(v),positions.getY(v),z);positions.setXYZ(v,x,y,z/100);}
    positions.needsUpdate=true;geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,['#3E06C3','#24005C'].map(color=>new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,toneMapped:false})));
    group.add(mesh);
  });
  const camera=Object.assign(new THREE.OrthographicCamera(0,760,0,360,.1,100),{manual:true});camera.position.set(0,0,10);camera.updateProjectionMatrix();
  const root=createRoot(canvas);
  const size=()=>({width:stage.clientWidth,height:stage.clientHeight,top:0,left:0});
  const fit=()=>{const scale=Math.min(stage.clientWidth/760,stage.clientHeight/360);const w=stage.clientWidth/scale,h=stage.clientHeight/scale;camera.left=(760-w)/2;camera.right=(760+w)/2;camera.top=(360-h)/2;camera.bottom=(360+h)/2;camera.updateProjectionMatrix();};fit();
  await root.configure({camera,frameloop:'demand',dpr:1,flat:true,linear:false,size:size(),gl:{alpha:true,antialias:true,powerPreference:'low-power'}});
  function Scene(){useFrame(({gl,scene,camera})=>{gl.render(scene,camera);stage.dataset.drawCalls=String(gl.info.render.calls);stage.dataset.webgl=gl.info.render.calls>0?'ready':'fallback';},1);return <primitive object={group}/>;}
  const store=root.render(<Scene />);
  const resize=new ResizeObserver(()=>{fit();store.getState().setSize(stage.clientWidth,stage.clientHeight);store.getState().invalidate();});resize.observe(stage);
  const cleanup=()=>{resize.disconnect();root.unmount();group.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Line){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose());}});};
  window.addEventListener('pagehide',cleanup,{once:true});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{if(event.matches){stage.dataset.webgl='fallback';cleanup();}},{once:true});
  canvas.addEventListener('webglcontextlost',()=>{stage.dataset.webgl='fallback';cleanup();},{once:true});
}
