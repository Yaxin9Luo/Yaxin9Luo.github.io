import {heightField} from './terrain.js';
import {noteMotion} from './note.js';

// Study state is transient. Hold B to compare with the exact original
// shading, release to resume. Space and the layer control stay native.
export function makeStudy(){
  const note=noteMotion();
  let compare=false,terrain=null,terrainKey='',lastContext;
  let focus=0,mx=.5,my=.5,parameters,live=false;
  const key=new URLSearchParams(location.search);
  const allowed=key.get('study')!=='off';
  const css=document.createElement('style');
  css.textContent='html.gl[data-turn-note] .board .pcard.show{transition:none}';
  if(allowed)document.head.appendChild(css);
  const setCompare=on=>{
    if(compare===on)return;
    compare=on;window.__board?.app?.dirty();
  };
  addEventListener('keydown',e=>{
    if(e.code==='KeyB'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.isComposing&&
       !e.target?.closest?.('textarea,input,select,[contenteditable]'))setCompare(true);
  });
  addEventListener('keyup',e=>{if(e.code==='KeyB')setCompare(false)});
  addEventListener('blur',()=>setCompare(false));
  function field(app,layout,map){
    if(!map?.curve||!map.pts?.length)return false;
    const [,y,w,h]=layout.mapbox;
    if(!w||!h)return false;
    const stamp=[w,h,layout.foot-y,map.path].join('|');
    const {gl}=app.g;
    if(stamp!==terrainKey||lastContext!==gl||!terrain){
      if(terrain&&lastContext===gl)gl.deleteTexture(terrain.tex);
      const {data,width,height}=heightField(map,w,h,layout.foot-y-15);
      terrain=app.g.texture(data,width,height,{wrap:'clamp'});
      terrainKey=stamp;lastContext=gl;
    }
    return true;
  }
  function step(app,pose,layout,map,pointer,active,still,reading){
    const clamp=x=>Math.max(0,Math.min(1,x));
    const [x,y,w,h]=layout.mapbox;
    const run=allowed&&!app.reduced&&!still&&!document.documentElement.classList.contains('still')&&!compare;
    if(run!==live)document.documentElement.toggleAttribute('data-turn-note',run);
    live=run;
    const open=live?clamp(pose.e):0;
    let over=0,tx=mx,ty=my;
    if(!reading&&pointer&&app.ptr.in&&w&&h&&!app.moments?.overWater){
      const px=(pointer[0]-x)/w,py=(pointer[1]-y)/h;
      if(px>=0&&px<=1&&py>.21&&py<=1){
        over=1;tx=px;ty=py;
      }
    }
    const n=active&&map?.pts?.find(p=>p[2]===active.dataset.id);
    if(n&&!reading){tx=n[0]/w;ty=n[1]/h;over=1}
    const dt=Math.min(.053,app.dt);
    const damp=(a,b,k)=>Math.abs(b-a)<.0006?b:b+(a-b)*Math.exp(-dt*k);
    if(focus===0) {mx=tx;my=ty}
    mx=damp(mx,tx,10);my=damp(my,ty,10);
    focus=live?damp(focus,over,over?8.25:6.5):0;
    const rising=open*(.68+.32*open);
    const on=live&&(open>.0001||focus>.0001)&&field(app,layout,map);
    const scale=Math.min(w/636,h/500,1.25);
    const tilt=pose.px*.38+(mx-.5)*.83*focus;
    parameters={
      uRelief:on?[rising,focus,mx,my]:[0,0,0,0],
      uViewRay:[(8+open*48+tilt*42)*scale,(-54+20*pose.py-15*open+9*(my-.5))*scale,
        (3.36+pose.px*2.2)*scale,(6.85+pose.py*2.03)*scale],
    };
    if(on)parameters.uPaint=terrain;
    const leaf=note.step(app,layout,active,n,live&&!reading,parameters);
    return leaf+(on?[mx,my,focus,rising].map(v=>v.toFixed(4)).join('.'):'flat');
  }
  return {step,material:()=>parameters,reset(){
    note.reset();terrain=null;terrainKey='';
  },get active(){return live}};
}
