import {describe,expect,it} from 'vitest';
import {clampScale,clampTranslation,mapZoomReducer,zoomAt} from '../../src/lib/map-zoom.mjs';

const viewport={width:500,height:400};
describe('map zoom math',()=>{
  it('clamps scale to the inclusive 1..5 range',()=>{
    expect(clampScale(0.2)).toBe(1);
    expect(clampScale(9)).toBe(5);
    expect(clampScale(2)).toBe(2);
  });
  it('keeps the point under the focal point invariant when zooming',()=>{
    const start={scale:2,x:-80,y:-40},focal={x:170,y:130};
    const next=zoomAt(start,1.4,focal,viewport);
    expect((focal.x-start.x)/start.scale).toBeCloseTo((focal.x-next.x)/next.scale);
    expect((focal.y-start.y)/start.scale).toBeCloseTo((focal.y-next.y)/next.scale);
  });
  it('clamps translation so the viewport remains covered',()=>{
    expect(clampTranslation({scale:2,x:700,y:-900},viewport)).toEqual({scale:2,x:0,y:-400});
    expect(clampTranslation({scale:2,x:-900,y:700},viewport)).toEqual({scale:2,x:-500,y:0});
    expect(clampTranslation({scale:1,x:-20,y:30},viewport)).toEqual({scale:1,x:0,y:0});
  });
  it('reduces button, key-compatible, wheel, pan and reset actions',()=>{
    let state={scale:1,x:0,y:0};
    state=mapZoomReducer(state,{type:'in'},viewport);
    expect(state.scale).toBe(1.5);
    state=mapZoomReducer(state,{type:'wheel',deltaY:-1,focal:{x:250,y:200}},viewport);
    expect(state.scale).toBeCloseTo(1.8);
    state=mapZoomReducer(state,{type:'pan',dx:-100,dy:-80},viewport);
    expect(state.scale).toBeCloseTo(1.8);
    expect(state.x).toBe(-300);
    expect(state.y).toBe(-240);
    state=mapZoomReducer(state,{type:'out'},viewport);
    expect(state.scale).toBeCloseTo(1.2);
    expect(mapZoomReducer(state,{type:'reset'},viewport)).toEqual({scale:1,x:0,y:0});
    let max=state;for(let i=0;i<8;i++)max=mapZoomReducer(max,{type:'in'},viewport);
    expect(max.scale).toBe(5);
    let min=max;for(let i=0;i<8;i++)min=mapZoomReducer(min,{type:'out'},viewport);
    expect(min.scale).toBe(1);
  });
});
