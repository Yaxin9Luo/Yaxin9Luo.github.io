import {PI,T,clamp,ease,smooth,cos,sin,poly,point,random,colors,cubic,openFrames,picture} from './draw.js';
import plumage from './art/feather.webp';

function gleam(c,x,y,t){
 if(t<=0||t>=1)return;
 c.save();c.translate(x,y);
 const p=sin(t*PI);
 c.globalAlpha=p;
 const col=colors(c.createRadialGradient(0,0,0,0,0,30),'#57cafcaa','#5367e22b','#48cefa00');
 point(c,0,0,30,col);
 c.rotate(-.19+.21*t);c.shadowColor='#275fef';c.shadowBlur=6;
 const r=25*p+.1;
 poly(c,[[-r,0],[-r*.15,-r*.11],[0,-r*.9],[r*.13,-r*.1],[r,0],[r*.13,r*.08],[0,r*.87],[-r*.12,r*.14]],'#fffce6');
 c.restore()
}
function drift(c,feather,path,t,size){
  const u=.25*t+.75*smooth(t),[x,y]=path(u);
  const a=-.095-.52*sin(PI*t*1.09)+.21*sin(PI*t*3)-.59*t;
  const scale=(.111*ease(0,.42,t)+.039)*(.061+.939*ease(1,.67,t))*size;
  if(feather.naturalWidth){
    c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale*(.87+.12*cos(PI*3*t)));
    c.globalAlpha=ease(0,.12,t)*ease(1,.91,t);
    c.shadowColor='rgba(12,24,76,.26)';c.shadowBlur=3+7*sin(t*PI);
    c.shadowOffsetX=2;c.shadowOffsetY=4+13*sin(PI*t);
    c.drawImage(feather,-152,-795,1440,900);c.restore();
  }
  const rand=random(711);
  for(let i=0;i<72;i++){
    const q=u-rand()*.18;
    if(q<=0||q>1)continue;
    const [cx,cy]=path(q),k=sin(PI*t),r=(.76+rand()*2.29)*k*size;
    const a=rand()*T;
    point(c,cx+15*cos(a)*rand()*k,cy+14*sin(a)*rand()*k,r,['#124993b5','#119eb5a8','#082676ad','#b590538f'][i%4]);
  }
}
// One cue per beat. Nothing advances to the brush until the visitor has
// actually closed the ocean. Both controls remain independently usable.
export function guide(land,targets,highlight){
  const canvas=document.createElement('canvas');
  canvas.className='folio-guide';canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d');
  let run,feather;
  const frames=openFrames(tick);
  function prepare(){feather??=picture(plumage)}
  function stop(){
    run=null;frames.stop();highlight(null);canvas.remove();canvas.width=canvas.height=1;
  }
  function start(kind,small=false){
    const {name,brush,sea}=targets();
    const first=kind==='sea',from=first?name:sea,to=first?sea:brush;
    if(!from||!to)return;
    prepare();
    const x=Math.min(from[0],to[0])-218,y=Math.min(from[1],to[1])-310;
    const w=Math.max(to[0],from[0])-x+268,h=Math.max(to[1],from[1])-y+128;
    const d=Math.min(1.7,devicePixelRatio);
    canvas.width=w*d;canvas.height=h*d;
    Object.assign(canvas.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    ctx.setTransform(d,0,0,d,-x*d,-y*d);
    run={kind,from,small,x,y,w,h,time:first?-.045:-.18,lit:false};
    land.append(canvas);frames.start();
  }
  function tick(dt){
    const {kind,from,small,x,y,w,h}=run,to=targets()[kind];
    ctx.clearRect(x,y,w,h);
    run.time+=dt;
    if(run.time<0||!to)return;
    const first=kind==='sea';
    const path=t=>small?
      cubic(from,[from[0]+(first?73:21),from[1]+(first?15:-52)],[to[0]-39,to[1]-38],to,t):
      first?
      cubic(from,[from[0]+213,from[1]-81],[to[0]-176,to[1]-29],to,t):
      cubic(from,[from[0]+22,from[1]-108],[to[0]-68,to[1]-90],to,t);
    const travel=small?1.04:first?1.56:1.33,t=clamp(run.time/travel);
    if(t<1)drift(ctx,feather,path,t,small?.58:first?1.04:.82);
    const since=run.time-travel;
    if(since>-.24&&!run.lit){highlight(kind);run.lit=true}
    gleam(ctx,to[0],to[1],(since+.2)/.68);
    if(since>1.18)stop();
  }
  return {prepare,start,stop,destroy(){stop();frames.destroy()},get active(){return !!run}};
}
