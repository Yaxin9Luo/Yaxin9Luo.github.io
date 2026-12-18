import {T,W,H,sin,cos,mix,ease,clamp,random,point,picture,openFrames,paper} from './draw.js';
import {bearings,opening,crest,refraction} from './swell.js';
import WhaleWorker from './whale.worker.js?worker&inline';
import seafloor from './art/sea.webp';
import caustics from './art/rays.webp';
import stillWhale from './art/pilot.webp';
import swim from './art/humpback.webm';

const ocean=picture(seafloor),light=picture(caustics),calf=picture(stillWhale);
export const prepare=()=>Promise.all([ocean.decode(),light.decode(),calf.decode()]);

// Everything outside the opening remains transparent. The background is the
// visitor's page, with their language, theme, research and original scroll.
export function sea({surface,hint,still,origin,requestClose}){
  const rng=random(7258),rnd=(a,b)=>mix(a,b,rng());
  const bed=paper(),deep=paper(),body=paper(),front=paper();
  const compact=!document.documentElement.classList.contains('gl');
  let worker,pending=false,offscreen,dead=false,drag,film,age=still()?2.42:.28;
  const paints=[bed,deep,front].map(layer=>layer.getContext('2d'));
  const [c,far,near]=paints;
  const whaleBox=document.createElement('div');
  whaleBox.className='folio-whale';whaleBox.append(body);
  surface.append(bed,deep,whaleBox,front);
  const stars=Array.from({length:277},()=>[rnd(0,W),rnd(0,H),rnd(.4,1.85),rnd(4,23),rng()*T]);
  const fish=Array.from({length:65},()=>[rnd(0,1),rnd(-1,1),rnd(.43,1.24),rnd(-1,1),rng()*T]);
  const bubbles=Array.from({length:60},()=>[rng(),rng(),rnd(1.1,5.6),rnd(0,T)]);
  let w,h,grain,from,frame,school,aperture,previous=-1,sw,sh,pixel;
  let progress=still()?1:0,closing=false,onClose;
  let mx=0,my=0,tx=0,ty=0;
  let low=false,slow=0,steady=0,bw,bh,filmReady=false;
  function startModel(){
    if(still()||!body.transferControlToOffscreen||!globalThis.Worker)return fallback();
    // A flat page in a small desktop window (including embedded viewers)
    // has no accelerated board context to reuse. Don't start a GL process
    // just to discover a software rasterizer in the first wave.
    if(compact&&!matchMedia('(pointer: coarse)').matches&&
       document.createElement('video').canPlayType('video/webm; codecs="vp9"'))return fallback();
    try{
      worker=new WhaleWorker();
      offscreen=body.transferControlToOffscreen();
      surface.dataset.whale='starting';
      worker.onmessage=e=>{
        if(dead||!worker)return;
        if(!e.data)return fallback();
        surface.dataset.whale='live';
        pending=false;
      };
      worker.onerror=e=>{e.preventDefault();if(!dead)fallback()};
    }catch{fallback()}
  }
  function playFilm(){
    if(!filmReady||progress<.93||still()||closing||dead)return;
    filmReady=false;
    film.play().then(()=>{
      if(dead)return;
      calf.remove();whaleBox.append(film);surface.dataset.whale='film';
    }).catch(()=>{});
  }
  function fallback(){
    if(dead||surface.dataset.whale==='film'||surface.dataset.whale==='plate')return;
    worker?.terminate();worker=null;previous=-1;body.remove();whaleBox.append(calf);
    // A worker can lose its context halfway through the opening. The film
    // must not inherit the tiny, frozen clipping polygon from that frame.
    whaleBox.style.clipPath='none';calf.style.transform='';
    calf.alt='';calf.draggable=false;
    surface.dataset.whale='plate';
    if(still())return;
    const video=document.createElement('video');
    if(!video.canPlayType('video/webm; codecs="vp9"'))return;
    film=video;film.muted=true;film.playsInline=true;film.loop=true;
    film.setAttribute('aria-hidden','true');
    film.addEventListener('loadeddata',()=>{
      if(dead)return;
      // Some decoders can play VP9 but lose its transparency. The upper
      // left pixel must remain transparent or the sea would turn black.
      const c=paper(1,1).getContext('2d',{willReadFrequently:true});
      c.drawImage(video,0,0,1,1,0,0,1,1);
      if(c.getImageData(0,0,1,1).data[3]>16){video.pause();return}
      filmReady=true;playFilm();
    },{once:true});
    video.src=swim;
  }
  function fit(){
    if(dead)return;
    if(w===surface.clientWidth&&h===surface.clientHeight)return;
    w=surface.clientWidth;h=surface.clientHeight;
    if(!w||!h)return;
    const start=origin();
    grain=bearings(.62*w);
    const offPage=start.at[1]<0||start.at[1]>h;
    from=offPage?[w*.5,h*.5]:start.at;
    school=offPage?null:start.school;
    if(start.frame&&!still()&&!frame){
      frame=paper(w,h);
      frame.getContext('2d').drawImage(start.frame,0,0,w,h);
    }
    const k=clamp(Math.min(devicePixelRatio,Math.sqrt(2_600_000/(w*h))),.72,2);
    for(const [i,ctx] of paints.entries()){
      const ratio=compact?Math.min(k,i?.91:1):i?Math.min(1,k):k;
      ctx.canvas.width=Math.round(w*ratio);ctx.canvas.height=Math.round(h*ratio);
      ctx.setTransform(ctx.canvas.width/w,0,0,ctx.canvas.height/h,0,0);
    }
    sw=Math.min(w*(h>w?1.095:1),h*1.83);
    sh=sw*1040/W;
    pixel=Math.min(devicePixelRatio,1.6,1632/sw);
    sizeWhale();
    Object.assign(whaleBox.style,{width:sw+'px',height:sh+'px',top:(h-sh)*.5+'px',left:(w-sw)*.5+'px'});
    previous=-1;
    render(0);
  }
  function sizeWhale(){
    bw=Math.round(Math.min(sw*pixel,low?810:Infinity));
    bh=Math.round(bw*1040/W);
    slow=steady=0;
  }
  function stencil(f){
    if(previous===f)return;
    previous=f;
    const {line,gap}=aperture=opening(grain,w,h,from,f);
    c.clearRect(0,0,w,h);
    refraction(c,frame,w,h,aperture);
    c.save();c.clip(gap);c.globalAlpha=ease(0,.169,f);
    c.drawImage(ocean,0,0,w,h);c.restore();
    crest(c,aperture,grain);
    // The body remains under the wave until the flipper clears it.
    if(!worker){
      // CPU rasterizers struggle with a constantly changing CSS video mask.
      // As the wave spreads, paint the matching starting pose into the water.
      if(f>=.93)playFilm();
      whaleBox.style.visibility=f<.93?'hidden':'visible';
      whaleBox.style.opacity=ease(.93,.997,f);return;
    }
    if(f>=.925)whaleBox.style.clipPath='none';
    else{
      const lift=ease(.58,.925,f)*h*.36;
      const path=[];
      for(let i=0;i<line.length;i+=6){
        const [x,y]=line[i];
        path.push((x+(sw-w)*.5).toFixed(1)+'px '+(y+(sh-h)*.5+grain[i].dy*lift).toFixed(1)+'px');
      }
      whaleBox.style.clipPath='polygon('+path.join(',')+')';
    }
    whaleBox.style.opacity=ease(.26,.58,f);
  }
  const tinyFish=new Path2D('M11 0 Q2 -4.7 -7 -.71 L-13 -4.2 L-11 0 L-13 4.2 L-6 1 Q3 4.8 11 0');
  const stripe=new Path2D('M10 0 Q3 -3 -6 -.8');
  function shoal(t,foreground,ctx){
    for(const [u,r,k,d,phase] of fish){
      if((k>.915)!==foreground)continue;
      const x=(2210+W*(u*1.55-.34)+48*t+33*sin(t*.57+phase))%1730-145;
      const s=x/217-t*.5;
      const y=(foreground?639:316)+85*sin(s)+r*(45+39*d)+14*sin(t*1.39+phase);
      const a=cos(s)*.37-.058*cos(t*1.4+phase);
      const distance=Math.hypot(x-720*(1+mx),y-450*(1-my));
      const scatter=ease(190,0,distance);
      ctx.save();ctx.translate(x+scatter*28,y+scatter*(r>0?37:-37));ctx.rotate(a+scatter*r*.39);
      ctx.scale(k*(1+.115*sin(t*7+phase)),k);
      ctx.globalAlpha=.54+.32*sin(t+phase)**2;
      ctx.fillStyle=foreground?'#9ee9ef':'#0a3767';ctx.fill(tinyFish);
      ctx.strokeStyle=foreground?'#f9f5c7':'#65d4e4';ctx.lineWidth=1.1;ctx.stroke(stripe);
      ctx.restore();
    }
  }
  function currents(t){
    const k=Math.max(.35,Math.min(1.24,w/W,h/H));
    const ratio=h>w?w/(k*W):1;
    for(const layer of [far,near]){
      layer.clearRect(0,0,w,h);layer.save();layer.clip(aperture.gap);
    }
    const night=document.documentElement.classList.contains('board-dark');
    if(night){far.fillStyle='#090f5380';far.fillRect(0,0,w,h)}
    far.globalAlpha=(night?.29:.52)+.10*sin(t*.53);
    far.drawImage(light,27*sin(t*.42)+mx*28-46,0,w+100,h);
    far.globalAlpha=1;
    if(!worker&&progress<.997){
      far.globalAlpha=ease(.21,.78,progress)*ease(.997,.93,progress);
      far.drawImage(calf,(w-sw)*.5,(h-sh)*.5,sw,sh);
      far.globalAlpha=1;
    }
    // Fish keep their proportions in both landscape and portrait windows.
    for(const layer of [far,near]){
      layer.translate(w/2,h/2);layer.scale(k*ratio,k*ratio);layer.translate(-720,-450);
    }
    for(const [x,y,r,s,p] of stars){
      const X=(x+17*sin(t*.41+p)+W+2*t)%W,Y=((y-t*s+13*sin(t*.83+p))%950+950)%950;
      far.globalAlpha=.11+.55*sin(t+p)**2;
      if(night)point(far,X,Y,r*3,'#38dfff30');
      point(far,X,Y,r*(night?1:.74),night?'#94fff4':'#a8edf9');
    }
    far.globalAlpha=1;
    shoal(t,false,far);shoal(t,true,near);
    for(const [u,v0,r,phase] of bubbles){
      const v=(v0+t*(.054+.06*u))%1;
      const x=1229+119*(u-.48)+27*sin(t*.75+phase)+mx*71+23*(v-.5);
      const y=422-v*256+17*sin(phase+2*t);
      near.globalAlpha=ease(0,.25,v)*ease(1,.68,v)*.72;
      if(r>4.1){near.lineWidth=.87;near.strokeStyle='#99e5ed99';near.beginPath();near.arc(x,y,r,0,T);near.stroke()}
      point(near,x-.27*r,y-.52*r,r*.36,'#d4f4ed');
    }
    near.restore();far.restore();
    if(progress<.61&&!closing)school?.(near,progress,w,h);
  }
  function render(dt){
    if(dead||!w||!h)return false;
    age+=dt;
    if(still()){progress=closing?0:1;film?.pause()}
    if(closing){
      progress=Math.max(0,progress-dt*1.68);
      if(!progress){onClose();return false}
    }else if(!drag)progress=clamp(progress+dt*.81);
    mx+=clamp(dt*2.75)*(tx-mx);my+=clamp(dt*2.35)*(ty-my);
    stencil(progress);
    currents(age);
    if(worker){
      // At most one pending pose. Slow devices skip intermediate poses
      // rather than replaying an increasingly stale queue after a drag.
      if(!pending){
        const pose=[age,mx,my,.939+.069*ease(.24,.93,progress)];
        worker.postMessage({canvas:offscreen,w:bw,h:bh,pose},offscreen?[offscreen]:[]);
        offscreen=null;pending=true;
      }
      // A single missed frame or an occasional resize must not lower
      // resolution for the rest of a visit. Recover after sustained headroom.
      if(progress===1&&dt>0&&!closing){
        slow=dt>.038?slow+1:Math.max(0,slow-1);
        steady=dt<.024?steady+1:0;
        if(!low&&slow>=8&&bw>810){low=true;sizeWhale()}
        else if(low&&steady>=120){low=false;sizeWhale()}
      }
    }else if(surface.dataset.whale==='film'){
      film.style.transform='translate('+(mx*2.8)+'%,'+(-my*1.9)+'%) rotate('+(-my*1.9)+'deg)';
    }else{
      calf.style.transform='translate('+((mx*3.2+1.38*sin(age*.51)))+'%,'+((1.97*sin(age*.91)-my*2.2))+'%) rotate('+(.96*cos(age*.78))+'deg)';
    }
    return !still();
  }
  function aim(x,y){tx=clamp(x/w)*2-1;ty=1-2*clamp(y/h)}
  function gesture(kind,pt){
    const {x,y}=pt;aim(x,y);
    if(closing)return;
    if(kind==='down'){
      const dy=y<h*.5?1:-1;
      const atEdge=!c.isPointInPath(aperture.gap,x*bed.width/w,(y-dy*56)*bed.height/h);
      if(progress>.88&&atEdge)drag={x,y,sign:dy};
    }else if(drag){
      const pull=(y-drag.y)*drag.sign;
      if(kind==='move'&&!still())progress=clamp(1-pull/(h*.47),.16,1);
      if(kind==='up'){
        if(pull>h*.112||Math.hypot(y-drag.y,x-drag.x)<6)requestClose();
        drag=null;
      }
    }
  }
  startModel();
  hint('water');
  const frames=openFrames(render,()=>worker?60:30);
  const resize=new ResizeObserver(fit);
  fit();resize.observe(surface);if(!still())frames.start();
  return {gesture,aim,close(done){
    if(still()){done();return}
    closing=true;onClose=done;frames.start();
  },destroy(){
    dead=true;resize.disconnect();frames.destroy();worker?.terminate();
    if(film){film.pause();film.removeAttribute('src');film.load()}
    delete surface.dataset.whale;surface.replaceChildren();
  }};
}
