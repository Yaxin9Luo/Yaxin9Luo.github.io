import './style.css';
import {clamp} from './draw.js';
import {createShoal,gridPoints} from './shoal.js';
import {guide} from './guide.js';
import {createInk,prepareBrush} from './ink.js';
import {createRoom} from './room.js';
import {mountCovers} from './covers.js';
import {copy} from './copy.js';

// The brush and the school live on different sheets of the real board.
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
  const [pen,pond]=pins.querySelectorAll('button');
  const mini=pond.querySelector('canvas');
  let targets={},hover=null,cue=null,entered=false,flat=false,blocked=false;
  let active=false,lastPen='',lastPond='',shownBrush=false;
  let flying=false,brushQueued=false,waiting=false;
  const narrow=matchMedia('(max-width:1259px),(max-height:599px)');
  const sideways=()=>flat&&narrow.matches;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>still()||root.classList.contains('still')||motion.matches;
  const fish=createShoal(mini,land,sideways,reduced);
  const lens=[0,0,0,0];
  let tap=null;
  function bounds(){
    const r=pond.getBoundingClientRect();
    const x=r.x+r.width*.5,y=r.y+r.height*.5;
    return [x,y,Math.max(r.width,r.height)];
  }
  function origin(){
    const [x,y,size]=bounds();
    return {at:[x+(tap?.[0]||0),y+(tap?.[1]||0)],
      frame:!flat&&app()?.live?app().canvas:null,
      school:fish.depart(x,y,size)};
  }
  function approach(e){
    if(pins.hidden||room.open()||drawing.busy||reduced()||e.pointerType==='touch'&&e.type!=='pointerdown')return;
    if(!flat&&!targets.sea)return;
    const [x,y,length]=flat?bounds():[...targets.sea,parseFloat(pond.style.height)];
    fish.approach(e.clientX-x,e.clientY-y,length);
  }
  function away(){fish.approach(500,500,240)}
  function reset(){
    tap=null;lens[3]=0;waiting=false;fish.reset();
  }
  land.addEventListener('pointermove',approach,{passive:true});
  pond.addEventListener('pointerdown',approach,{passive:true});
  land.addEventListener('pointerleave',away);
  // One short pass now and then, without a permanent animation loop.
  const tide=setInterval(()=>{
    if(document.hidden||pins.hidden||cue||hover||drawing.busy||room.open()||reduced()||!inView())return;
    fish.drift();
  },9300);
  function light(){
    const kind=cue||hover||'';
    if(kind!==pins.dataset.cue)pins.dataset.cue=kind;
    fish.focus(hover==='sea');
  }
  function landmarks(){
    if(!flat)return targets;
    const box=pen.getBoundingClientRect();
    const sea=bounds().slice(0,2);
    return {brush:[box.x+box.width*.25,box.y+box.height*.71],sea,
      name:[sea[0]-Math.min(104,sea[0]*.59),sea[1]-94]};
  }
  const feather=guide(land,landmarks,kind=>{
    cue=kind;
    if(kind==='sea'){entered=true;waiting=false;fish.invite()}
    else if(waiting){waiting=false;fish.reset()}
    light();
  });
  function painting(){
    shownBrush=true;brushQueued=false;
    hover=null;feather.stop();light();reset();
  }
  const drawing=createInk({land,stage,pen,still:reduced,lang,start:painting,
    available:()=>!pins.hidden&&!blocked&&!room.open()});
  const room=createRoom({land,lang,origin,still:reduced,
    onOpen(kind){
      if(drawing.busy)drawing.cancel();
      // Tapping a fish during the swallow must consume its invitation too.
      if(kind==='sea')entered=true;
      brushQueued=false;
      hover=null;feather.stop();light();
      if(kind==='sea')fish.stop();else reset();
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
    const box=pond.getBoundingClientRect();
    return box.width>0&&box.top>=0&&box.bottom<innerHeight;
  }
  // The stacked layout has no GL opening. Let one small feather settle
  // when both controls first scroll into view, never on top of the bio.
  const inFrame=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting||entry.intersectionRatio<.94||!sideways()||entered||
       blocked||room.open()||reduced()||!inView())return;
    if(!feather.active){fish.pauseAtDots();feather.start('sea',true)}
  },{threshold:.95,rootMargin:'-36px 0px -51px'});
  inFrame.observe(pond);
  // A short bio can put the fish in view before the menu opens. Resume
  // an interrupted first invitation when the menu closes, once only.
  const menu=land.querySelector('.folio-menu');
  function resumeInvitation(){
    if(sideways()&&!entered){inFrame.unobserve(pond);inFrame.observe(pond)}
  }
  menu.addEventListener('close',resumeInvitation);
  function updateHover(e,on){
    if(room.open())return;
    const kind=e.currentTarget.dataset.moment;
    if(on){
      hover=kind;
      if(kind==='sea')room.preload();else prepareBrush().catch(()=>{});
    }else if(hover===kind)hover=null;
    light();
  }
  for(const el of [pen,pond]){
    if(el===pond)el.addEventListener('click',e=>{
      const [x,y]=bounds();
      tap=e.detail?[e.clientX-x,e.clientY-y]:null;
      room.show(el,e.detail===0);
    });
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
  // A language change replaces the journal contents even when the route stays the same.
  let gamePage,gameCovers;
  function sync(){
    const page=experience.classList.contains('reading')&&experience.querySelector('.journal-page-games');
    if(page!==gamePage){
      gameCovers?.destroy();gamePage=page;
      gameCovers=page?mountCovers(page,reduced):null;
    }
    blocked=experience.matches('.reading,.playing,.exhibiting,.loading-world')||land.inert;
    if(blocked&&room.open())room.dismiss(false);
    visibility();
  }
  let dark=land.classList.contains('dark');
  function mode(){
    const nextDark=land.classList.contains('dark');
    if(dark!==nextDark){dark=nextDark;fish.redraw()}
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
    pond.setAttribute('aria-label',t.sea+' · '+t.seaLabel);
    if(!reduced()&&app()?.live)feather.prepare();
    room.closeMenu();if(feather.active)feather.stop();
    mode();sync();gameCovers?.refresh();
  }
  function place({app,pose,lay,reading,project,toSheet},liveBrush,arrival,painting=false){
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
    const depth=clamp(.291*app.view.H,186,307);
    // English lines sometimes push the brush label closer to the map.
    // Measure at rest so the school stays put as the nib makes its stroke.
    // On shallow screens the first map caption drops into this band.
    const gutter=lay.win[0]-(app.view.W>app.view.H*1.95?23:4);
    const sea=project(app,2,gutter,app.view.H*.481);
    if(lay.brush){
      const [tagEnd]=project(app,3,lay.brush[0]+156,lay.brush[1]-24);
      sea[0]=Math.max(sea[0],Math.min(sea[0]+55,tagEnd+depth*.144+5));
    }
    const position=[...sea,depth].map(v=>v.toFixed(1)).join(',');
    if(lastPond!==position){
      lastPond=position;pond.style.height=depth+'px';
      pond.style.transform='translate('+sea[0]+'px,'+sea[1]+'px) translate(-50%,-50%)';
    }
    const [dx,dy,r,m]=fish.field,k=depth/240;
    lens[0]=sea[0]+dx*k;lens[1]=sea[1]+dy*k;lens[2]=r*k;lens[3]=m*k;
    if(toSheet&&!entered&&!waiting&&arrival&&!reduced()){
      fish.grid(gridPoints(sea,depth,(x,y)=>{
        const [u,v]=toSheet(app,0,x,y)||[x,y];
        const dot=a=>Math.round((a-1.5)/20)*20+1.5;
        return project(app,0,dot(u),dot(v));
      }));
      waiting=true;fish.pauseAtDots();
    }
    targets={brush:[x,y],sea,name:project(app,1,nx+nw*.71,ny+nh*.54)};
    if(brushQueued&&!flying)inviteBrush();
    if(!entered&&arrival==='settled'&&!reduced()){
      entered=true;
      if(!room.open())feather.start('sea');
    }
  }
  return {place,refresh,sync,list:room.list,lens,ink:drawing.ink,get poster(){return gameCovers?.layer},get overWater(){return hover==='sea'},get coversBoard(){return room.open()},
    destroy(){
      narrow.removeEventListener('change',turn);motion.removeEventListener('change',turn);land.classList.remove('paper-moments');
      inFrame.disconnect();menu.removeEventListener('close',resumeInvitation);observer.disconnect();gameCovers?.destroy();
      clearInterval(tide);
      land.removeEventListener('pointermove',approach);land.removeEventListener('pointerleave',away);
      drawing.destroy();room.destroy();feather.destroy();fish.destroy();pins.remove();
    }};
}
