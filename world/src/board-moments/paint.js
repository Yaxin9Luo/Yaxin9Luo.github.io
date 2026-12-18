import {paper,PI,T,clamp,mix,ease,cos,sin,random,point,poly,colors} from './draw.js';
import {spine} from './stroke.js';
import {dab} from './pigment.js';
import Petals from './petal.worker.js?worker&inline';
import {imprint} from './plate.js';

export const prepare=()=>imprint().then(plate=>plate.height);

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
  if(d.leaf)c.scale(d.scale,d.scale);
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

// Draw the seeds from the centre out. There is no precomposed flower or
// playback timeline. The compass, brush tip and pigment share one set of dabs.
function heart(c,art,progress){
  if(progress<=0)return;
  const rand=random(art.seed+91);
  c.save();c.scale(1,.82);c.globalAlpha=ease(0,.28,progress);
  for(let j=0;j<215;j++){
    const q=j/215,a=j*2.39996+.14*rand(),r=Math.sqrt(q)*(69+17*rand());
    const x=r*cos(a),y=r*sin(a),v=ease(.73*q,.73*q+.25,progress);
    const b=(1.3+3.95*rand())*v;
    const d=rand(),inner=q<.28;
    if(!v)continue;
    c.strokeStyle=inner?'#102647':'#112960';c.lineWidth=b*.65;
    c.beginPath();c.moveTo(x*.34,y*.34);
    c.quadraticCurveTo(x*.81+b,y*.7-b*2,x,y);c.stroke();
    point(c,x+1.4,y+2.3,b*1.6,'#0c183c');
    point(c,x,y,b,inner?(d<.57?'#203859':'#49786b'):d<.35?'#a85712':d<.83?'#db8b1b':'#ffd975');
    point(c,x-b*.36,y-b*.49,b*.52,inner?'#a1baa5':d<.36?'#ffc448':'#fff3c3');
  }
  c.restore();
}
function study(c,art,t){
  const a=ease(0,.58,t),opacity=ease(1.48,.57,t);
  if(!opacity||!a)return;
  c.save();c.lineCap='round';c.globalAlpha=opacity*.83;
  const at=u=>[342*cos(u)+3*sin(13*u),281*sin(u)+17*cos(u)];
  const outline=Array.from({length:148},(_,i)=>at(1.1+T*a*i/147));
  poly(c,outline,null,'#984521',2.7);c.setLineDash([14,7,2,8]);
  for(const d of art.dabs){
    const q=ease(.14,.68,t);
    for(const side of [-.68,.69]){
      const line=Array.from({length:18},(_,i)=>spine(d,art.style,.94*q*i/17,side*d.radius));
      poly(c,line,null,'#ad532a',1.67);
    }
  }
  c.restore();
  return [...at(1.1+T*a),-1.26+.19*cos(T*a),ease(0,.176,t)*ease(1.13,.62,t),11];
}
function nib(art,t){
  const {dabs,style,end}=art;
  const index=dabs.findLastIndex(d=>d.begin<=t);
  if(index<0)return [0,0,.24,1,3+12*sin(PI*t/.38)];
  const d=dabs[index],u=clamp((t-d.begin)/d.duration);
  const [x,y]=spine(d,style,.95*ease(0,.76,u));
  const lift=ease(.76,1,u),arch=sin(lift*PI);
  const target=dabs[index+1];
  const [nx,ny]=target?[target.x,target.y]:[0,0];
  const finish=ease(end,end+.32,t);
  return [mix(x,nx,lift)+arch*18+finish*48*cos(13*t),mix(y,ny,lift)-arch*43+finish*34*sin(13*t),
    .18+.12*cos(4.2*t)+.24*arch,ease(end+.87,end+.33,t),3+arch*16+finish*12];
}

// Paint only the square around the release point. Once a petal reaches
// its lip it is deposited for good and its simulation buffer is released.
export function grow(art,knife,notify){
  const {style,dabs,sprigs,radius}=art;
  const strokes=[...sprigs,...dabs];
  function foliage(c,t){
    for(const d of sprigs)printDab(c,d,style,knife,ease(d.begin,d.begin+d.duration,t));
  }
  const px=Math.round(clamp(radius*2.84*Math.min(devicePixelRatio,2),280,896));
  const ground=paper(px,px),g=ground.getContext('2d');
  g.setTransform(px/960,0,0,px/960,px/2,px/2);
  let n=0,worker,timer,ready=0,painted=-1;
  function stop(){
    clearTimeout(timer);worker?.terminate();worker=null;
  }
  if(globalThis.Worker){
    try{
      const job=worker=new Petals();
      const fail=()=>{if(job===worker){stop();notify()}};
      timer=setTimeout(fail,4800);
      job.onmessage=({data:{i,tile}})=>{
        if(job!==worker)return;
        strokes[i].tile=tile;ready=i+1;
        clearTimeout(timer);
        if(ready===strokes.length)stop();else timer=setTimeout(fail,4800);
        notify();
      };
      job.onerror=job.onmessageerror=e=>{e.preventDefault();fail()};
      job.postMessage({dabs:strokes,style,knife});
    }catch{stop()}
  }
  function draw(c,t){
    // The nib travels through air between loads and on its way home.
    // Keep the GPU's existing image until the next touch of pigment.
    const resting=painted>=1.48&&t<=art.end-.21&&dabs[n]?.begin>=t&&
      (t<=art.end*.55||painted>=art.end*.86);
    if(resting||painted>=art.end+.43)return {brush:nib(art,t),changed:false};
    painted=t;
    c.clearRect(-480,-480,960,960);
    const pencil=study(c,art,t);
    while(n<dabs.length&&dabs[n].begin+.761*dabs[n].duration<=t){
      const d=dabs[n++];
      printDab(g,d,style,knife);d.tile=null;
    }
    if(n){
      c.save();c.globalAlpha=ease(art.end*.55,art.end*.86,t);
      c.scale(1,.82);
      const depth=colors(c.createRadialGradient(0,0,9,0,0,146),'#151b49',[.41,'#152e66dc'],'#315f9c00');
      point(c,0,0,146,depth);c.restore();
      c.drawImage(ground,-480,-480,960,960);
    }
    const d=dabs[n];
    if(d&&t>d.begin)printDab(c,d,style,knife,ease(d.begin,d.begin+.761*d.duration,t));
    heart(c,art,ease(art.end-.21,art.end+.43,t));
    return {brush:nib(art,t),pencil,changed:true};
  }
  return {px,draw,foliage,stop,get next(){
    if(!worker)return Infinity;
    return ready<sprigs.length ? .055 : strokes[ready].begin;
  }};
}
