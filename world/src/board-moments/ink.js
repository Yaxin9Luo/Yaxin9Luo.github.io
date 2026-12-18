import {paper,clamp,ease,openFrames} from './draw.js';
import {bristles,flowerPlan} from './stroke.js';
import {copy} from './copy.js';

// The live trail and the still-wet head have separate, tightly cropped
// surfaces. A finished drawing is flattened onto one persistent sheet.
// WebGL samples these same surfaces on the board. The plain page shows
// them in the scrolling stage with no extra background or hit areas.
function surface(root,name){
  const canvas=paper(1,1),c=canvas.getContext('2d');
  canvas.className='ink-'+name;root.append(canvas);
  const s={canvas,c,box:null,rev:0};
  s.fit=(box,w,h)=>{
    const [x,y,width,height]=box;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    Object.assign(canvas.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'});
    s.box=box;canvas.hidden=false;
  };
  s.reset=()=>{
    s.box=null;s.rev++;canvas.hidden=true;canvas.width=canvas.height=1;
  };
  return s;
}

let painter;
export function prepareBrush(){
  return painter??=import('./paint.js').then(async m=>({grow:m.grow,knife:await m.prepare()}))
    .catch(error=>{painter=null;throw error});
}

export function createInk({land,stage,pen,still,lang,start,available}){
  const paperLayer=document.createElement('div');
  paperLayer.className='folio-ink';paperLayer.setAttribute('aria-hidden','true');
  stage.append(paperLayer);
  const page=surface(paperLayer,'page'),trail=surface(paperLayer,'trail'),head=surface(paperLayer,'head');
  const contact=document.createElement('div'),tip=document.createElement('i'),lead=document.createElement('i');
  contact.className='ink-contact';contact.hidden=true;contact.setAttribute('aria-hidden','true');
  tip.className='ink-tip';lead.className='ink-lead';paperLayer.append(tip,lead);
  const status=document.createElement('span');
  status.className='ink-status';status.setAttribute('role','status');
  land.append(contact,status);
  const ink={page,trail,head,front:1,rev:0,brush:null,pencil:null};
  let space,path=[],state='',pending=null,ignoreClick=false,art,bloom,t=0,leavesAt=0,waiting=false;
  const frames=openFrames(frame);
  const flat=()=>document.documentElement.classList.contains('flat');
  const getSpace=()=>flat()?stage.getBoundingClientRect():land.getBoundingClientRect();
  function phase(value){
    state=value;
    land.dataset.ink=value;
    const held=state==='held'||state==='drawing';
    contact.hidden=!held;pen.setAttribute('aria-pressed',String(held));
    const key={held:'held',drawing:'release',bloom:'flower',dry:'again',error:'error'}[value];
    status.textContent=key?copy[lang()][key]:'';
  }
  function tool(el,loc,isPen){
    el.hidden=!loc;
    if(!loc)return;
    const [x,y,angle,amount,lift]=loc;
    const k=clamp(space.width/1000,.63,1)*(1+lift*.003);
    el.style.transform='translate('+x+'px,'+y+'px) rotate('+((isPen?.384:1.885)+angle)+'rad) scale('+k+')';
    el.style.opacity=amount;
  }
  function controls(blue,orange){
    ink.brush=blue;ink.pencil=orange;
    tool(tip,blue,true);tool(lead,orange,false);
    ink.rev++;
  }
  controls(null,null);
  function clearWet(){
    frames.stop();bloom?.stop();bloom=art=null;waiting=false;path=[];
    trail.reset();head.reset();ink.front=1;
    controls(null,null);
  }
  function fitPage(w,h){
    if(page.box?.[2]===w&&page.box[3]===h)return;
    const {canvas,c}=page;
    const scale=Math.min(1.65,devicePixelRatio,Math.sqrt(2200000/(w*h)));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    // Changing orientation is lossless until the next stroke. At that
    // point flatten the old sheet in exactly the same fit as the preview.
    let previous;
    if(page.box){
      previous=paper(canvas.width,canvas.height);
      previous.getContext('2d').drawImage(canvas,0,0);
    }
    page.fit([0,0,w,h],width,height);
    canvas.style.width=canvas.style.height='100%';
    if(previous){
      const k=Math.min(width/previous.width,height/previous.height);
      const sw=previous.width*k,sh=previous.height*k;
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,width,height);
      c.drawImage(previous,(width-sw)/2,(height-sh)/2,sw,sh);
    }
  }
  function dry(){
    if(!trail.box)return;
    const w=space.width,h=space.height;
    fitPage(w,h);
    const {canvas,c}=page;
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    // Soften older marks a little with every new pass.
    c.globalCompositeOperation='destination-in';c.fillStyle='rgba(0,0,0,.83)';
    c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';
    for(const layer of [trail,head])if(layer.box)c.drawImage(layer.canvas,...layer.box);
    page.rev++;
    clearWet();phase('dry');
  }
  function cancel(keep=false){
    const old=pending;pending=null;
    if(old?.el.hasPointerCapture(old.id))old.el.releasePointerCapture(old.id);
    if(keep&&state==='bloom'&&head.box)dry();
    else{clearWet();phase(page.box?'dry':'')}
  }
  function clear(){
    cancel();page.reset();phase('');ink.rev++;
  }
  function ready(point){
    if(state==='bloom')cancel(true);
    start();space=getSpace();
    phase('held');controls([...point.slice(0,2),.24,1,15],null);
    prepareBrush().catch(()=>{});
  }
  function inside(x,y,time,pressure=0){
    return [clamp(x,0,space.width),clamp(y,0,space.height),time,pressure];
  }
  const coord=e=>inside(e.clientX-space.left,e.clientY-space.top,e.timeStamp,e.pointerType==='pen'?e.pressure:0);
  function sketch(){
    const {width:w,height:h}=space;
    const unit=clamp(Math.min(w,h)/800,.54,1.18);
    const pad=25;
    const xs=path.map(p=>p[0]),ys=path.map(p=>p[1]);
    if(art){
      const [x0,y0,x1,y1]=art.branch.bounds;
      xs.push(x0,x1);ys.push(y0,y1);
    }
    // Round the crop out to 64px so one pointer move rarely reallocates it.
    const lo=a=>Math.max(0,64*Math.floor((Math.min(...a)-pad)/64));
    const hi=a=>64*Math.ceil((Math.max(...a)+pad)/64);
    const l=lo(xs),top=lo(ys),width=Math.min(hi(xs),w)-l,height=Math.min(hi(ys),h)-top;
    const d=Math.min(1.65,devicePixelRatio,Math.sqrt(1300000/(width*height)));
    trail.fit([l,top,width,height],Math.ceil(width*d),Math.ceil(height*d));
    const {c}=trail;
    c.setTransform(d,0,0,d,-l*d,-top*d);c.clearRect(l,top,width,height);
    bristles(c,path,unit,art?.branch.jointed?t:0);
    bloom?.foliage(c,t);
    trail.rev++;ink.rev++;
  }
  function begin(first){
    phase('drawing');path=[first];t=0;ink.front=1;
    trail.canvas.style.opacity=head.canvas.style.opacity=1;
    controls([first[0],first[1],.16,1,0],null);
    sketch();
  }
  function advance(p){
    const [x,y]=p,last=path.at(-1);
    if(Math.hypot(x-last[0],y-last[1])<1.1)return;
    path.push(p);
    if(path.length>430)path=path.filter((v,i)=>!(i%2)||i===path.length-1);
    controls([x,y,.18+.165*Math.tanh((x-last[0])/15),1,0],null);
    frames.start();
  }
  async function release(p){
    advance(p);frames.stop();phase('bloom');
    const {width,height,left,top}=space;
    const plan=art=flowerPlan(path,width,height,[Math.max(0,-left),Math.max(0,-top),
      Math.min(width,innerWidth-left),Math.min(height,innerHeight-top)]);
    t=leavesAt=0;sketch();controls([plan.x,plan.y,.16,1,3],null);
    try{
      const {grow,knife}=await prepareBrush();
      if(art!==plan)return;
      bloom=grow(plan,knife,()=>{
        if(art===plan&&waiting&&(!still()||bloom.next===Infinity)){
          waiting=false;frames.start();
        }
      });
      const size=plan.radius*960/350;
      head.fit([plan.x-size/2,plan.y-size/2,size,size],bloom.px,bloom.px);
      head.c.setTransform(bloom.px/960,0,0,bloom.px/960,bloom.px/2,bloom.px/2);
      if(frame(0))frames.start();
    }catch(error){
      if(art!==plan)return;
      dry();phase('error');console.warn('Brush pigments',error);
    }
  }
  function frame(dt){
    if(state==='drawing'){sketch();return false}
    if(!bloom)return false;
    const {x,y,radius,end}=art;
    const target=still()?end+2.2:t+dt;
    waiting=target>bloom.next;
    if(waiting&&still())return false;
    const before=t;t=Math.min(target,bloom.next);
    // Once the smallest bud is drawn this texture stays on the GPU.
    if(leavesAt<bloom.leafEnd&&t>=.03&&(t>=bloom.leafEnd||t-leavesAt>.031)){
      sketch();leavesAt=t;
    }
    if(before<=end+.88){
      const {brush,pencil,changed}=bloom.draw(head.c,t);
      const place=v=>v&&v[3]>0?[x+v[0]*radius/350,y+v[1]*radius/350,...v.slice(2)]:null;
      controls(place(brush),place(pencil));
      if(changed)head.rev++;
    }
    const front=1-ease(end+1.06,end+1.88,t);
    if(front!==ink.front){
      ink.front=front;ink.rev++;
      trail.canvas.style.opacity=head.canvas.style.opacity=.3+.7*front;
    }
    if(!front){dry();return false}
    return !waiting;
  }

  function down(e){
    if(pending||!available()||!e.isPrimary||e.button!==0||e.ctrlKey||e.metaKey)return;
    const el=e.currentTarget;
    if(el===pen&&state==='bloom')cancel(true);
    space=getSpace();
    e.stopPropagation();
    ignoreClick=false;
    el.setPointerCapture(e.pointerId);
    pending={id:e.pointerId,el,first:coord(e)};
    if(el===contact)begin(pending.first);
    else prepareBrush().catch(()=>{});
  }
  function move(e){
    if(!pending){
      if(state==='held'&&e.currentTarget===contact){
        const [x,y]=coord(e);
        controls([x,y,.23,1,11],null);
      }
      return;
    }
    if(e.pointerId!==pending.id)return;
    if(state!=='drawing'){
      const [x,y]=pending.first,q=coord(e);
      if(Math.hypot(q[0]-x,q[1]-y)<3)return;
      start();ignoreClick=true;
      begin(pending.first);
    }
    const batch=e.getCoalescedEvents?.();
    for(const sample of batch?.length?batch:[e])advance(coord(sample));
  }
  function up(e){
    if(!pending||pending.id!==e.pointerId)return;
    if(state!=='drawing')move(e);
    pending=null;
    if(document.activeElement===pen)pen.blur();
    if(state==='drawing')release(coord(e));
  }
  function abort(e){
    if(pending?.id===e.pointerId)cancel();
  }
  function pick(e){
    if(ignoreClick&&e.detail>0){ignoreClick=false;return}
    if(!available())return;
    if(state==='held'||state==='drawing')return;
    const box=pen.getBoundingClientRect(),s=getSpace();
    ready(e.detail?[e.clientX-s.left,e.clientY-s.top]:[box.left+box.width*.28-s.left,box.bottom-14-s.top]);
  }
  function key(e){
    if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||!available())return;
    const held=state==='held'||state==='drawing';
    if(!held&&!(e.key==='Escape'&&(state==='bloom'||page.box)))return;
    if(e.key==='Tab'){if(held)cancel();return}
    const arrow={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key];
    if(!arrow&&!['Escape','Enter',' '].includes(e.key))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape'){
      if(held||state==='bloom')cancel();else clear();
      return;
    }
    if(pending)return;
    const [x,y]=ink.brush,point=inside(x,y,e.timeStamp);
    if(arrow){
      const step=e.shiftKey?32:12;
      if(state==='held')begin(point);
      advance(inside(x+arrow[0]*step,y+arrow[1]*step,e.timeStamp+10));
    }else if(!e.repeat){
      if(state==='held')begin(point);
      release(point);
    }
  }
  function resize(){
    if(!space||(!pending&&!ink.brush&&!art))return;
    const box=getSpace();
    if(space.width!==box.width||space.height!==box.height)cancel();
  }
  function blur(){if(state==='held'||state==='drawing'||pending)cancel()}
  const controller=new AbortController(),{signal}=controller;
  for(const el of [pen,contact]){
    el.addEventListener('pointerdown',down,{signal});
    el.addEventListener('pointermove',move,{signal});
    el.addEventListener('pointerup',up,{signal});
    el.addEventListener('pointercancel',abort,{signal});
    el.addEventListener('lostpointercapture',abort,{signal});
  }
  pen.addEventListener('click',pick,{signal});
  land.addEventListener('click',e=>{if(e.target.closest?.('.xbtn.scrape'))clear()},{signal});
  addEventListener('keydown',key,{capture:true,signal});
  addEventListener('blur',blur,{signal});
  addEventListener('resize',resize,{signal});
  land.addEventListener('scroll',blur,{passive:true,signal});
  return {ink,cancel,clear,
    mount(plain){(plain?stage:land).append(paperLayer)},
    short(value){paperLayer.classList.toggle('short',value)},
    get busy(){return !!ink.brush||!!pending||state==='bloom'},
    destroy(){
      controller.abort();clearWet();frames.destroy();
      contact.remove();paperLayer.remove();status.remove();delete land.dataset.ink;
    }};
}
