import academy from './covers/academy.webp';
import ocean from './covers/ocean.webp';
import garden from './covers/garden.webp';
import muye from './covers/muye.webp';
import {clamp,exp,mix,openFrames,picture} from './draw.js';
import {scenes} from './covers/scenes.js';

const plates={academy,ocean,garden,muye};

// The covers have their own clock only while the index / Games sheet is open.
// One 400-unit drawing space per print keeps the animation registered to the artwork.
export function mountCovers(root,still){
  const games=root.classList.contains('journal-page-games');
  const prints=[],events=new AbortController();
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const observe=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal,passive:true});
  const active=()=>prints.some(p=>p.over||p.focus||p.k>.025);
  const clock=openFrames(draw,()=>games?(active()?30:20):(active()?48:30));
  const refresh=()=>{if(!events.signal.aborted)clock.start()};
  const sizes=new ResizeObserver(entries=>{
    for(const {target,contentRect:r} of entries){
      const canvas=target.querySelector('canvas'),scale=Math.min(devicePixelRatio,2);
      canvas.width=Math.max(1,Math.round(r.width*scale));
      canvas.height=Math.max(1,Math.round(r.height*scale));
    }
    refresh();
  });
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries)prints.find(p=>p.frame===entry.target).visible=entry.isIntersecting;
    refresh();
  });
  for(const frame of root.querySelectorAll('[data-cover]')){
    const key=frame.dataset.cover,src=plates[key];
    if(!src)continue;
    const canvas=frame.querySelector('canvas'),c=canvas.getContext('2d');
    const card=frame.parentElement;
    if(!c)frame.style.backgroundImage='url("'+src+'")';
    if(!c)continue;
    const image=picture(src);
    const p={frame,canvas,c,image,key,rev:0,w:games?600:1000,visible:true,ready:false,over:false,
      since:Infinity,focus:card.matches(':focus-visible'),u:.55,v:.5,x:.55,y:.5,k:0,t:0};
    prints.push(p);
    image.decode().then(()=>{p.ready=true;refresh()}).catch(()=>{
      if(!events.signal.aborted)frame.style.backgroundImage='url("'+src+'")';
    });
    sizes.observe(frame);visible.observe(frame);
    const aim=e=>{
      if(e.pointerType==='touch')return;
      const box=frame.getBoundingClientRect();
      p.over=true;p.u=clamp((e.clientX-box.left)/box.width);p.v=clamp((e.clientY-box.top)/box.height);
    };
    observe(card,'pointerenter',aim);observe(card,'pointermove',aim);
    observe(card,'pointerleave',()=>{p.over=false});
    observe(card,'focus',()=>{p.focus=card.matches(':focus-visible')});
    observe(card,'blur',()=>{p.focus=false});
  }
  function draw(dt){
    const pause=still();
    let running=false;
    for(const p of prints){
      const {canvas,c,w,image}=p;
      if(!p.ready||!p.visible||canvas.width<2)continue;
      const engaged=p.over||p.focus;
      if(engaged&&!p.engaged)p.since=0;
      p.engaged=engaged;
      p.k=mix(p.k,engaged?1:0,1-exp(-dt*6));
      p.x=mix(p.x,p.over?p.u:.56,1-exp(-dt*7));
      p.y=mix(p.y,p.over?p.v:.48,1-exp(-dt*7));
      c.save();c.setTransform(canvas.width/w,0,0,canvas.height/400,0,0);
      c.drawImage(image,0,0,w,400);
      if(!pause){
        p.t+=dt;p.since+=dt;
        scenes[p.key](c,p);
        running=true;
      }
      c.restore();p.rev++;
    }
    return running;
  }
  const layer=games&&prints[0]?journalLayer(prints[0]):null;
  observe(media,'change',refresh);
  return {layer,refresh,destroy(){
    events.abort();visible.disconnect();sizes.disconnect();clock.destroy();layer?.destroy();
  }};
}

// In HTML-in-Canvas, changing a visible nested canvas invalidates the entire
// page. Upload just this print instead. The panel shader applies the book's
// existing bend, light and scroll clipping in sheet coordinates.
function journalLayer(p){
  const {canvas,frame}=p,scroller=frame.closest('#page-content');
  let owner,texture,previous=-1;
  function destroy(){
    if(texture)owner.gl.deleteTexture(texture.tex);
    texture=null;previous=-1;
  }
  return {
    get revision(){return p.rev},
    destroy,
    uniforms(app,sheet){
      if(!p.rev||!p.visible||!scroller||!sheet.el.contains(frame))return;
      const {g}=app,{gl}=g,w=canvas.width,h=canvas.height;
      if(owner!==g||texture?.w!==w||texture?.h!==h){
        destroy();owner=g;
        texture=g.texture(null,w,h,{wrap:'clamp'});
      }
      if(p.rev!==previous){
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture.tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
        previous=p.rev;
      }
      const box=app.box(sheet,frame),[,top,,height]=app.box(sheet,scroller);
      box[1]-=scroller.scrollTop;
      return {uPoster:texture,uPosterBox:box,uScrollClip:[top,top+height]};
    }
  };
}
