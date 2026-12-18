import './style.css';
import {clamp,openFrames} from './draw.js';
import {drawSlit} from './tear.js';
import {guide} from './guide.js';
import {createRoom} from './room.js';
import {copy} from './copy.js';

// The annotation and the cut live on different sheets of the real board.
// Only their hit areas are DOM buttons. The long brush is the one drawn by
// the board itself and can move during one of the Designer's short strokes.
export function mountMoments({land,experience,lang,still,app}){
  const root=document.documentElement;
  const stage=land.querySelector('#stage');
  land.classList.add('paper-moments');
  const pins=document.createElement('div');
  pins.className='folio-pins';pins.hidden=true;
  pins.innerHTML=`
    <button type="button" data-moment="brush" aria-haspopup="dialog"><i aria-hidden="true"></i></button>
    <button type="button" data-moment="sea" aria-haspopup="dialog"><canvas aria-hidden="true"></canvas></button>`;
  const [pen,slit]=pins.querySelectorAll('button');
  const mini=slit.querySelector('canvas');
  let targets={},hover=null,cue=null,entered=false,flat=false,blocked=false;
  let active=false,lastPen='',lastCut='',amount=0,phase=0,shownBrush=false;
  let flying=false,brushQueued=false;
  const narrow=matchMedia('(max-width:1259px),(max-height:599px)');
  const sideways=()=>flat&&narrow.matches;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>still()||root.classList.contains('still')||motion.matches;
  const ripple=openFrames(dt=>{
    const next=hover==='sea'||cue==='sea'?1:0;
    phase+=dt*3.2;
    amount=reduced()?next:amount+clamp(dt*11)*(next-amount);
    if(Math.abs(next-amount)<.007)amount=next;
    drawSlit(mini,sideways(),amount,phase);
    return !reduced()&&(next||amount>0);
  },30);
  drawSlit(mini,false);
  function origin(){
    const r=mini.getBoundingClientRect();
    return [r.x+r.width*.5,r.y+r.height*.5,Math.max(r.width,r.height),sideways(),amount];
  }
  function light(){
    const kind=cue||hover||'';
    if(kind===pins.dataset.cue)return;
    pins.dataset.cue=kind;ripple.start();
  }
  function landmarks(){
    if(!flat)return targets;
    const box=pen.getBoundingClientRect();
    const sea=origin().slice(0,2);
    return {brush:[box.x+box.width*.25,box.y+box.height*.71],sea,
      name:[sea[0]-Math.min(104,sea[0]*.59),sea[1]-94]};
  }
  const feather=guide(land,landmarks,kind=>{cue=kind;light()});
  const room=createRoom({land,lang,origin,still:reduced,
    onOpen(kind){
      // Tapping the cut during the swallow must consume its invitation too.
      if(kind==='sea')entered=true;
      brushQueued=false;
      hover=null;feather.stop();
    },
    onReady(){
      pins.classList.add('occupied');
    },
    onReturn(kind){
      pins.classList.remove('occupied');
      if(kind==='sea'&&!shownBrush&&!reduced()&&!blocked&&(active||flat)){
        // A quick visitor may have opened the water while the swallow was
        // still airborne. The board resumes the interrupted flight first.
        brushQueued=true;
        if(flat||!flying)inviteBrush();
      }
    }
  });
  function inviteBrush(){
    brushQueued=false;
    if(reduced()||room.open()||!inView())return;
    shownBrush=true;
    // The visitor has already opened the sea. Use the returning feather's
    // travel time to prepare the brush without loading it for every reader.
    const link=navigator.connection;
    if(!link?.saveData&&!/2g/.test(link?.effectiveType))room.preload('brush');
    feather.start('brush',sideways());
  }
  function inView(){
    const box=slit.getBoundingClientRect();
    return box.width>0&&box.top>=0&&box.bottom<innerHeight;
  }
  // The stacked layout has no GL opening. Let one small feather settle
  // when both controls first scroll into view, never on top of the bio.
  const inFrame=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting||entry.intersectionRatio<.94||!sideways()||entered||
       blocked||room.open()||reduced()||!inView())return;
    entered=true;feather.start('sea',true);
  },{threshold:.95,rootMargin:'-36px 0px -51px'});
  inFrame.observe(slit);
  const onPortfolio=e=>{
    const entry=e.target.closest?.('[data-portfolio]');
    if(!entry)return;
    e.preventDefault();e.stopPropagation();
    room.list(entry);
  };
  land.addEventListener('click',onPortfolio);
  function updateHover(e,on){
    if(room.open())return;
    const kind=e.currentTarget.dataset.moment;
    if(on){
      hover=kind;room.preload(kind);
    }else if(hover===kind)hover=null;
    light();
  }
  for(const el of [pen,slit]){
    const kind=el.dataset.moment;
    el.addEventListener('click',e=>room.show(kind,el,e.detail===0));
    el.addEventListener('pointerenter',e=>updateHover(e,true));
    el.addEventListener('pointerleave',e=>updateHover(e,false));
    el.addEventListener('focus',e=>{if(el.matches(':focus-visible'))updateHover(e,true)});
    el.addEventListener('blur',e=>updateHover(e,false));
  }
  room.wire(pen);
  function visibility(){
    const hide=blocked||(!flat&&!active);
    if(hide===pins.hidden)return;
    pins.hidden=hide;
    if(hide){
      brushQueued=false;
      hover=cue=null;ripple.stop();if(feather.active)feather.stop();light();
    }
  }
  function sync(){
    blocked=experience.matches('.reading,.playing,.exhibiting,.loading-world')||land.inert;
    if(blocked&&room.open())room.dismiss(false);
    visibility();
  }
  function mode(){
    const small=root.classList.contains('flat');
    if(flat===small&&pins.parentElement)return;
    flat=small;active=false;
    if(feather.active)feather.stop();
    (flat?stage:land).append(pins);
    pins.classList.toggle('plain',flat);
    drawSlit(mini,sideways());
    visibility();
  }
  const turn=()=>{drawSlit(mini,sideways());if(feather.active)feather.stop()};
  narrow.addEventListener('change',turn);motion.addEventListener('change',turn);
  const observer=new MutationObserver(mode);
  observer.observe(root,{attributes:true,attributeFilter:['class']});
  function refresh(){
    const t=copy[lang()];
    pen.setAttribute('aria-label',t.brush+' · '+t.penLabel);
    slit.setAttribute('aria-label',t.sea+' · '+t.seaLabel);
    if(!reduced()&&app()?.live)feather.prepare();
    room.closeMenu();if(feather.active)feather.stop();
    mode();sync();
  }
  function place({app,pose,lay,reading,project},liveBrush,arrival,painting=false){
    flying=arrival==='flying';
    active=!reading&&!painting&&pose.target===0&&pose.e<.018&&!!lay.win[2];
    visibility();
    if(flat||pins.hidden)return;
    const [nx,ny,nw,nh]=lay.swatch;
    const short=!lay.brush;
    const raw=liveBrush||(short?[lay.win[0]-106,ny+.66*nh,0]:[lay.brush[0]+76,lay.brush[1]+10,0]);
    const [x,y]=project(app,3,raw[0],raw[1]);
    const tilt=22*Math.PI/180+raw[2];
    const [hx,hy]=project(app,3,raw[0]+Math.sin(tilt)*188,raw[1]-Math.cos(tilt)*188);
    const angle=short?1.09:Math.atan2(hx-x,y-hy);
    const length=short?89:Math.hypot(hx-x,hy-y);
    const stroke=[x.toFixed(1),y.toFixed(1),angle.toFixed(3),length.toFixed(1)].join(',');
    if(lastPen!==stroke){
      lastPen=stroke;
      pen.classList.toggle('mini',short);
      pen.style.height=(length+17)+'px';
      pen.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'rad)';
    }
    // The left edge of the research sheet runs through the middle of the
    // spread. This is the quiet gutter before the first vertex on the map.
    const cutLength=clamp(.291*app.view.H,186,307);
    // English lines sometimes push the brush label closer to the map.
    // Measure at rest so the cut stays put as the nib makes its stroke.
    const gutter=lay.win[0]-4;
    const clearance=lay.brush?lay.brush[0]+76+80+cutLength*.16:0;
    const cutX=Math.max(gutter,Math.min(app.view.W*.5,clearance));
    const sea=project(app,2,cutX,app.view.H*.481);
    const cut=[...sea,cutLength].map(v=>v.toFixed(1)).join(',');
    if(lastCut!==cut){
      lastCut=cut;slit.style.height=cutLength+'px';
      slit.style.transform='translate('+sea[0]+'px,'+sea[1]+'px) translate(-50%,-50%)';
    }
    targets={brush:[x,y],sea,name:project(app,1,nx+nw*.71,ny+nh*.54)};
    if(brushQueued&&!flying)inviteBrush();
    if(!entered&&arrival==='settled'&&!reduced()){
      entered=true;
      if(!room.open())feather.start('sea');
    }
  }
  return {place,refresh,sync,get coversBoard(){return room.open()},
    destroy(){
      narrow.removeEventListener('change',turn);motion.removeEventListener('change',turn);land.classList.remove('paper-moments');
      inFrame.disconnect();observer.disconnect();land.removeEventListener('click',onPortfolio);
      room.destroy();feather.destroy();ripple.destroy();pins.remove();
    }};
}
