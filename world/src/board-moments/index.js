import './style.css';
import {clamp,openFrames} from './draw.js';
import {drawSlit,ridges} from './tear.js';
import {along,reach} from './seam.js';
import {guide} from './guide.js';
import {createInk,prepareBrush} from './ink.js';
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
    <button type="button" data-moment="brush" aria-pressed="false"><i aria-hidden="true"></i></button>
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
  // Pull the two loads of paint apart at the nearest point, with a little
  // drag as the light moves. Only the tiny seam canvas needs to repaint.
  let at=.5,aim=.5,near=0,spark=0,sweep=1,velocity=0,swim=0;
  const repaint=()=>drawSlit(mini,sideways(),amount,phase,at,spark);
  ridges.addEventListener('load',repaint,{once:true});
  const ripple=openFrames(dt=>{
    if(pins.hidden||room.open())return false;
    const over=hover==='sea',lit=cue==='sea',quiet=reduced();
    sweep=quiet?1:Math.min(1,sweep+dt*.84);
    const glint=sweep<1?Math.sin(Math.PI*sweep):0;
    const next=over||lit?1:Math.max(.62*near,.32*glint);
    const center=near?aim:(glint>0 ? .14+.7*sweep : .5);
    const shine=Math.max(next*.65,glint);
    phase+=dt*3.1;swim=Math.max(0,swim-dt);
    if(quiet){
      amount=next;at=center;spark=shine;velocity=0;
    }else{
      // Short, damped response on both entry and release.
      for(let t=dt;t>0;t-=.012){
        const h=Math.min(t,.012);
        velocity+=((next-amount)*246-24*velocity)*h;
        amount+=velocity*h;
      }
      at+=(center-at)*(1-Math.exp(-dt*14));
      spark+=(shine-spark)*(1-Math.exp(-dt*12));
    }
    const moving=Math.abs(next-amount)+Math.abs(velocity)*.05+Math.abs(at-center)+Math.abs(shine-spark)>.006;
    if(!moving){amount=next;velocity=0;at=center;spark=shine}
    repaint();
    return !quiet&&(moving||over&&swim>0||lit||sweep<1);
  },30);
  function origin(){
    const r=mini.getBoundingClientRect();
    return [r.x+r.width*.5,r.y+r.height*.5,Math.max(r.width,r.height),sideways(),amount,at];
  }
  function approach(e){
    if(pins.hidden||room.open()||drawing.busy||reduced()||e.pointerType==='touch'&&e.type!=='pointerdown')return;
    if(!flat&&!targets.sea)return;
    const [x,y,length,row]=flat?origin():[...targets.sea,parseFloat(slit.style.height),false];
    const dx=e.clientX-x,dy=e.clientY-y,span=length*reach/along;
    const u=row?dx:dy,v=row?dy:dx;
    const d=Math.hypot(v,Math.max(0,Math.abs(u)-span*.46)*1.7);
    const value=clamp((112-d)/83);
    if(!near&&!value)return;
    near=value;aim=clamp(.5+u/span,.09,.91);sweep=1;swim=3.5;
    if(e.type==='pointerdown'){
      at=aim;amount=Math.max(.25,amount);spark=1;repaint();
    }
    ripple.start();
  }
  function away(){
    if(!near)return;
    near=0;ripple.start();
  }
  function reset(){
    ripple.stop();amount=near=velocity=spark=0;at=aim=.5;sweep=1;repaint();
  }
  land.addEventListener('pointermove',approach,{passive:true});
  slit.addEventListener('pointerdown',approach,{passive:true});
  land.addEventListener('pointerleave',away);
  // A glint under the paint every so often, with no idle frame loop.
  const tide=setInterval(()=>{
    if(document.hidden||pins.hidden||near||cue||hover||drawing.busy||room.open()||reduced()||!inView())return;
    sweep=0;ripple.start();
  },11700);
  function light(){
    const kind=cue||hover||'';
    if(kind===pins.dataset.cue)return;
    if(cue==='sea'&&!near)sweep=0;
    if(hover==='sea')swim=3.5;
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
  function painting(){
    shownBrush=true;brushQueued=false;
    hover=null;feather.stop();light();reset();
  }
  const drawing=createInk({land,stage,pen,still:reduced,lang,start:painting,
    available:()=>!pins.hidden&&!blocked&&!room.open()});
  const room=createRoom({land,lang,origin,still:reduced,
    onOpen(kind){
      if(drawing.busy)drawing.cancel();
      // Tapping the cut during the swallow must consume its invitation too.
      if(kind==='sea')entered=true;
      brushQueued=false;
      hover=null;feather.stop();light();
      if(kind==='sea')ripple.stop();else reset();
    },
    onReady(){
      pins.classList.add('occupied');
    },
    onReturn(kind){
      reset();pins.classList.remove('occupied');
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
    if(!link?.saveData&&!/2g/.test(link?.effectiveType))prepareBrush().catch(()=>{});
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
      hover=kind;
      if(kind==='sea')room.preload();else prepareBrush().catch(()=>{});
    }else if(hover===kind)hover=null;
    light();
  }
  for(const el of [pen,slit]){
    if(el===slit)el.addEventListener('click',e=>room.show(el,e.detail===0));
    el.addEventListener('pointerenter',e=>updateHover(e,true));
    el.addEventListener('pointerleave',e=>updateHover(e,false));
    el.addEventListener('focus',e=>{if(el.matches(':focus-visible'))updateHover(e,true)});
    el.addEventListener('blur',e=>updateHover(e,false));
  }
  function visibility(){
    const hide=blocked||(!flat&&!active);
    if(hide===pins.hidden)return;
    pins.hidden=hide;
    if(hide){
      if(drawing.busy)drawing.cancel();
      brushQueued=false;
      hover=cue=null;if(feather.active)feather.stop();light();reset();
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
    if(drawing.busy)drawing.cancel();
    flat=small;active=false;
    if(feather.active)feather.stop();
    drawing.mount(flat);(flat?stage:land).append(pins);
    pins.classList.toggle('plain',flat);
    reset();
    visibility();
  }
  const turn=()=>{reset();if(feather.active)feather.stop()};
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
    drawing.short(short);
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
    const gutter=lay.win[0]+(app.view.W>app.view.H*2?8:-4);
    const sea=project(app,2,gutter,app.view.H*.481);
    if(lay.brush){
      const [tagEnd]=project(app,3,lay.brush[0]+156,lay.brush[1]-24);
      sea[0]=Math.max(sea[0],Math.min(sea[0]+55,tagEnd+cutLength*.165+5));
    }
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
  return {place,refresh,sync,ink:drawing.ink,get coversBoard(){return room.open()},
    destroy(){
      narrow.removeEventListener('change',turn);motion.removeEventListener('change',turn);land.classList.remove('paper-moments');
      inFrame.disconnect();observer.disconnect();land.removeEventListener('click',onPortfolio);
      clearInterval(tide);ridges.removeEventListener('load',repaint);
      land.removeEventListener('pointermove',approach);land.removeEventListener('pointerleave',away);
      drawing.destroy();room.destroy();feather.destroy();ripple.destroy();pins.remove();
    }};
}
