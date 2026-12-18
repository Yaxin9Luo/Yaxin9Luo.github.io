import {paper,picture,openFrames,PI,T,W,H,clamp,mix,ease,cos,sin,colors,random,point} from './draw.js';
import {measured,bristles,spine,compass,brushTip} from './stroke.js';
import {dab} from './pigment.js';
import Petals from './petal.worker.js?worker&inline';
import {imprint} from './plate.js';
import table from './art/paper.webp';
import branches from './art/sprig.webp';
import canopy from './art/twigs.webp';
import stamens from './art/heads.webp';
import brush from './art/tools.webp';

const assets=[table,branches,canopy,stamens,brush].map(picture);
const [boardPaper,base,shadows,headSheet,penTools]=assets;
export async function prepare(){
  const [plate]=await Promise.all([imprint(),...assets.map(a=>a.decode())]);
  return plate.height;
}

function printDab(c,d,style,knife,fraction=1){
  if(fraction<=0)return;
  const m=d.tile??=dab(d,style,knife);
  const {dx,dy,pad,yOff}=m;
  if(!m.tile){
    m.tile=paper(dx,dy);
    const layer=m.tile.getContext('2d',{willReadFrequently:true});
    layer.putImageData(new ImageData(m.pixels,dx,dy),0,0);
    m.pixels=null;
  }
  c.save();c.translate(d.x,d.y);c.rotate(d.a);
  // Paint each relief tile once. Only the ragged front of the wet stroke
  // moves, so the GPU can reuse the colour and height shading every frame.
  if(fraction<.996){
    const tip=d.len*1.19*fraction,P=sin(PI*fraction);
    c.beginPath();c.moveTo(-pad,-yOff);
    for(let j=0;j<=dy;j+=2){
      const b=j-yOff,k=b/d.radius;
      const x=tip+(14-48*k*k+4.2*sin(b*.23+d.key)+1.6*cos(b*.71))*P;
      c.lineTo(Math.max(-pad,x),b);
    }
    c.lineTo(-pad,dy-yOff);c.closePath();c.clip();
  }
  c.drawImage(m.tile,-pad,-yOff);c.restore();
}
function instrument(c,lead,x,y,a,k,alpha=1,lift=0){
 if(alpha<.005||!penTools.naturalWidth)return;
 c.save();c.globalAlpha=clamp(alpha);c.translate(x,y);c.rotate(a);
 const ratio=k/3*(1+.035*lift);
 c.scale(ratio,ratio);
 if(lead)c.drawImage(penTools,160,0,172,676,-64,-546,172,676);
 else c.drawImage(penTools,0,0,160,676,-61,-621,160,676);
 c.restore();
}
function pollen(c,f){
 if(f<=0||!headSheet.naturalWidth)return;
 const u=Math.min(19,Math.max(0,f*20-1)),lower=Math.floor(u);
 const stamp=(n,a)=>{
   if(a<=.001)return;
   c.save();c.globalAlpha=a;c.drawImage(headSheet,n%5*182,Math.floor(n/5)*182,182,182,762.5,283.5,243,243);c.restore()
 };
 stamp(lower,Math.min(1,f*20));if(lower<19)stamp(lower+1,u-lower)
}

const sides=[[-1.98,351,154,.032,.08,.01],[.78,313,160,-.16,-.098,.026],[-.32,390,179,-.12,.14,.05],[2.04,333,177,-.051,.022,-.043],[3.32,410,166,.10,.01,.041],[-1.114,310,151,.104,-.134,.005],[1.36,337,181,.011,-.012,.083],[2.717,373,178,.061,-.106,.02],[-2.406,311,149,.146,.068,-.042],[.214,313,172,.024,-.051,-.02]];

// Each visitor starts a new, independently cancellable painting.
export function paint({surface,knife,hint,still}){
 // Display and deposited paint are only ever drawn, never read back.
 // A phone without HTML-in-Canvas can still accelerate both 2D surfaces.
 const canvas=paper(),c=canvas.getContext('2d',{alpha:false});
 canvas.className='folio-painting';canvas.setAttribute('aria-hidden','true');surface.append(canvas);
 const cursor={inside:false,x:0,y:0};
 let worker=null,timeout,time=0,scale=1,left=0,top=0,shadowScale=1;
 function stopWorker(){clearTimeout(timeout);worker?.terminate();worker=null}
 function queue(art){
   stopWorker();
   if(!globalThis.Worker)return;
   const {dabs,style}=art;
   try{
     const job=worker=new Petals();
     art.available=0;
     const resume=()=>{
       if(state!==art||!art.waiting)return;
       art.waiting=false;frames.start();
     };
     // A slow tile should never make us simulate it again on the UI thread.
     // Only switch to the synchronous fallback if the worker actually fails.
     const fail=()=>{
       if(job!==worker)return;
       stopWorker();resume();
     };
     job.onmessage=({data:{i,tile}})=>{
       if(job!==worker)return;
       dabs[i].tile=tile;
       art.available=i+1;
       if(art.available===dabs.length)stopWorker();
       else{clearTimeout(timeout);timeout=setTimeout(fail,6000)}
       if(!worker||!still())resume();
     };
     job.onerror=job.onmessageerror=e=>{e.preventDefault();fail()};
     timeout=setTimeout(fail,6000);
     job.postMessage({dabs,style,knife});
   }catch{stopWorker()} // printDab computes a missing tile on demand.
 }
 function deposit(){
   if(!state.paint){
     const lay=paper(),g=lay.getContext('2d');
     state.paint={lay,g,n:0};
   }
   const {paint:p,dabs,style}=state;
   while(p.n<dabs.length&&dabs[p.n].begin+.761*dabs[p.n].duration<=clock){
     const d=dabs[p.n++];
     printDab(p.g,d,style,knife);
     d.tile=null;
   }
   if(p.n)c.drawImage(p.lay,0,0);
   if(p.n<dabs.length){
     const d=dabs[p.n];
     printDab(c,d,style,knife,ease(d.begin,d.begin+.761*d.duration,clock));
   }
 }
 const X=884,Y=405;
 let state,clock=8,sketch=[],mode=0,variation=0;
 function build(path,seed=0){
  const random0=random(2891+seed),r=(a,b)=>mix(a,b,random0()),dabs=[];
  const arch=new Float32Array(100);
  for(let i=0;i<100;i++)arch[i]=.049*sin(PI*i*.01)+.055*sin(T*i*.01);
  const user=path.length&&measured(path);
  const style=user||{arch,flutter:.8,rotation:0,spread:1,tempo:1,bend:0};
  let begin=.43;
  const count=!user?10:clamp(Math.round(7+18.8*style.bend+2.6*(1-clamp(style.speed*.49))+.0015*style.total),7,13);
  const list=count<10?[0,1,2,3,4,5,6,7,8].slice(0,count):[0,1,2,3,4,5,6,7,8,9,6,3,0].slice(0,count);
  for(const [j,i] of list.entries()){
   const [a,len,radius,shade,lean,bow]=sides[i];
   const theta=a+style.rotation+(j>9?1.4:.018*sin(i))+(!j||!user?0:r(-.104,.104));
   const width=radius*(user?r(.9,1.12)*style.spread:1)*(count<9?1.165:1);
   const span=len*(user?r(.919,1.068):1)*(j>9?.72:1);
   const u=span*cos(theta),v=.864*span*sin(theta)+.05*u,l=Math.hypot(u,v);
   const duration=(j<2?.673:j>6?.41:.467)*style.tempo;
   dabs.push({x:X+cos(theta)*12,y:Y+sin(theta)*8,a:Math.atan2(v,u),len:l,radius:width*.935*(j>9?.807:1),key:12.6+3.02*i+.11*seed,
    shade:shade+(user?r(-.05,.078):0),lean,bow,begin,duration});begin+=duration;
  }
  const art={dabs,style,end:begin};queue(art);return art;
 }

 function startDemo(){
  sketch=[];mode=2;clock=-.58;
  const k=variation++%4;
  if(k){
   const a=[0,-.571,.814,-2.722][k];
   const sign=k%2?1:-1;
   const path=Array.from({length:66},(_,i)=>{
    const f=i/65,x=f*367,y=120*sin(PI*f)*sign+32*sin(T*f*1.69);
    return [X+cos(a)*x-sin(a)*y,Y+sin(a)*x+cos(a)*y,i*(8.2-k*1.84)];
   });
   state=build(path,15*k);
  }else state=build([]);
 }
 let fittedWidth,fittedHeight,fittedRatio;
 function fit(){
   const width=surface.clientWidth,height=surface.clientHeight;
   const d=Math.min(1.55,devicePixelRatio,Math.sqrt(1_750_000/Math.max(1,width*height)));
   if(width===fittedWidth&&height===fittedHeight&&d===fittedRatio)return;
   fittedWidth=width;fittedHeight=height;fittedRatio=d;
   canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);
   const portrait=width/height<1.12;
   scale=Math.min(width/(portrait?1120:1328),height/855);
   shadowScale=Math.max(1,width/(scale*1536),height/(scale*1120));
   left=width/2-(portrait?797:726)*scale;
   top=height*.5-446*scale;
   c.setTransform(d*scale,0,0,d*scale,left*d,top*d);
   if(state)draw(0);
 }
 function exposure(){
   c.save();c.globalAlpha=.225;
   const mx=cursor.inside?.048*(cursor.x-720):0,my=cursor.inside?.039*(cursor.y-450):0;
   c.translate(736+29*cos(time*.56)+mx,438+32*sin(time*.3)+my);
   c.scale(shadowScale,shadowScale);
   c.drawImage(shadows,-911,-673,W+382,H+446);c.restore();
 }
 function draw(dt){
   time+=dt;
   if(mode!==1)clock=still()?state.end+2:clock+dt;
   const {dabs,style,end}=state;
   // Stop scheduling frames at the next unprepared stroke. Reduced motion
   // waits for all tiles and presents the completed work in one frame.
   const next=worker&&dabs[state.available];
   if(next&&clock>next.begin){state.waiting=true;clock=next.begin}
   const resting=clock>=end+1.42;
   c.save();c.resetTransform();c.drawImage(boardPaper,0,0,canvas.width,canvas.height);c.restore();
   if(state.waiting&&still()){hint('waiting');return false}
   c.save();
   c.globalAlpha=mode===1?.19:.16+.84*ease(-.3,1.43,clock);
   c.drawImage(base,0,0);c.restore();
   if(mode===1){
     bristles(c,sketch);
     const tip=sketch.at(-1);
     if(tip)instrument(c,false,tip[0],tip[1],.63+.14*cos(time),2.5);
     exposure();hint('release');return false;
   }
   if(!resting)compass(c,state,clock,X,Y,false,instrument);
   c.save();c.translate(X,Y);c.scale(1,.84);c.globalAlpha=ease(end-1.64,end-.58,clock);
   const under=colors(c.createRadialGradient(0,0,50,0,0,204),'#172454',[.6,'#224697'],[.83,'#4067a999'],'#8facda00');
   point(c,0,0,205,under);c.restore();
   deposit();
   if(mode===3&&clock<1){
     const f=ease(0,.54,clock);
     const path=sketch.map(([x,y],i)=>{
       const [u,v]=spine(dabs[0],style,i/(sketch.length-1));
       return [mix(x,u,f),mix(y,v,f)];
     });
     c.save();c.globalAlpha=1-ease(.43,.97,clock);bristles(c,path);c.restore();
   }
   pollen(c,ease(end-.21,end+.68,clock));
   if(!resting){compass(c,state,clock,X,Y,true,instrument);brushTip(c,state,clock,instrument)}
   exposure();
   hint(resting?'again':clock<1.9?'pencil':'flower');
   return !resting&&!state.waiting;
 }
 const frames=openFrames(draw,60);
 const resizing=new ResizeObserver(fit);
 resizing.observe(surface);fit();
 const local=({x,y})=>{
   const box=surface.getBoundingClientRect();
   return [(x-box.left-left)/scale,(y-box.top-top)/scale];
 };
 function grow(){
   if(still())clock=state.end+2;
   if(draw(0))frames.start();
 }
 function replay(){startDemo();cursor.inside=false;grow()}
 function gesture(kind,pt){
   const [x,y]=local(pt);
   Object.assign(cursor,{x,y,inside:kind!=='up'});
   if(kind==='down'){
     frames.stop();stopWorker();mode=1;clock=0;sketch=[[x,y,pt.t]];
     state={dabs:[],style:{},end:12};
     draw(0);return;
   }
   if(mode!==1)return;
   const [a,b]=sketch.at(-1);
   if(Math.hypot(a-x,b-y)>2.1){
     sketch.push([x,y,pt.t]);
     if(sketch.length>270)sketch=sketch.filter((_,i)=>i%2===0);
   }
   if(kind==='move'){frames.start();return}
   if(!measured(sketch)){replay();return}
   const seed=Math.round(x*5+3*y+sketch.length*7)%170;
   state=build(sketch,seed);mode=3;clock=0;grow();
 }
 return {gesture,replay,destroy(){resizing.disconnect();frames.destroy();stopWorker();canvas.remove()}};
}
