import {pigmentTool} from '../wet-painting/transfer.js';
import {strokeHistory} from '../wet-painting/history.js';
import {linen} from './linen.js';
import {furrows} from './furrows.js';
import imprint from './imprint.glsl?raw';
import wet from './wet.glsl?raw';

export function wetPaint(g,vs,palette,plate){
  const {gl}=g;
  const print=g.prog(palette+imprint,'oil • take an impression');
  // Expand the height range on the GPU, avoiding a full-size float
  // upload when the brush first makes contact.
  const unroll=g.prog(`uniform sampler2D uSource;
    void main(){
      o=texelFetch(uSource,ivec2(gl_FragCoord.xy),0);
      o.a*=8.;
    }`,'oil • prepare relief');
  const show=g.mesh(vs,wet,'oil • wet relief');
  const mesh=g.geometry(show,[{name:'aUV',size:2,data:new Float32Array([0,0,1,0,0,1,1,1])}]);
  const quad={vao:mesh.vao,count:4,mode:gl.TRIANGLE_STRIP};
  let surface,serial=0;
  function create({app,clock,job,paint,knife,lay,noise}){
    const {W:width,H:heightCSS}=app.view;
    const scale=Math.min(1.36,1780/width,Math.sqrt(1810000/(width*heightCSS)));
    const W=Math.ceil(width*scale),H=Math.ceil(heightCSS*scale),size=W*H;
    const sx=W/width,sy=H/heightCSS;
    // The hero and flower live on separate planes. At rest each is sampled
    // at its own UV, before any lamp, grain, contact shadow or cursor glint.
    const dry=g.rt(W,H);
    g.pass(print,dry,{uGround:paint.rt,uLetters:job.tex.nameC,uRelief:job.tex.nameD,uBox:job.box,uKnife:knife,
      uPal:lay.pal,uAtlasC:job.tex.atlasC||job.tex.nameC,uAtlasD:job.tex.atlasD||job.tex.nameD,
      uSlotBox:job.slotBox,uSlotUV:job.slotUV,uNoise:noise});
    const source=new Uint8Array(size*4);
    gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const film=new Float32Array(size*4),tooth=new Float32Array(size);
    const base=new Float32Array(size),height=new Float32Array(size);
    const rgba=new Float32Array(size*4);
    const prepare=linen(W,H,source,film,base,height,tooth);
    const coat=g.rt(W,H,{fmt:'rgba16f'});
    g.pass(unroll,coat,{uSource:dry});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    let dirtyBox,bounds=[width,heightCSS,0,0],last,peel,releaseAt,rewind,distance;
    function dirty(l,t,r,b){
      const box=dirtyBox??=[W,H,-1,-1];
      box[0]=Math.max(0,Math.min(l-2,box[0]));
      box[1]=Math.max(0,Math.min(t-2,box[1]));
      box[2]=Math.min(W-1,Math.max(r+2,box[2]));
      box[3]=Math.min(H-1,Math.max(b+2,box[3]));
    }
    const history=strokeHistory(W,H,film,height,dirty);
    const profile=furrows(W,size,history,plate);
    const brush=pigmentTool(W,H,film,height,base,tooth,dirty,profile);
    function flush(){
      if(!dirtyBox)return;
      const [l,t,r,b]=dirtyBox;dirtyBox=null;
      if(r<l||b<t)return;
      // Show the bead sitting on the leading edge without ever charging
      // the surface twice for displaying the same stroke.
      // During rewind the union of two dirty rectangles may include
      // untouched paper between the strokes.
      prepare(l,t,r,b);
      brush.front();
      for(let y=t;y<=b;y++)for(let x=l,k=y*W+l;x<=r;x++,k++){
        const j=k*4;
        rgba[j]=film[j]/255;rgba[j+1]=film[j+1]/255;rgba[j+2]=film[j+2]/255;
        const h=height[k],paste=Math.min(1,Math.abs(h-base[k])*3,h*1.4);
        const cut=paste*profile.grooves[k];
        const grain=1+.22*cut;
        rgba[j]*=grain;rgba[j+1]*=grain;rgba[j+2]*=grain;
        rgba[j+3]=Math.max(0,h+cut*Math.min(h*.984,2.04));
      }
      brush.uncover();
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,coat.tex);
      gl.pixelStorei(gl.UNPACK_ROW_LENGTH,W);
      gl.texSubImage2D(gl.TEXTURE_2D,0,l,t,r-l+1,b-t+1,gl.RGBA,gl.FLOAT,rgba,(t*W+l)*4);
      gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);
      bounds=[Math.min(bounds[0],(l-18)/sx),Math.min(bounds[1],(t-18)/sy),
              Math.max(bounds[2],(r+18)/sx),Math.max(bounds[3],(b+18)/sy)];
      serial++;
    }
    let radius;
    function begin(point,well){
      radius=(well==='leaf'?23.5:well!==undefined?28.5:Math.min(45,Math.max(32,width*.031)))*scale;
      peel?.(1);peel=null;rewind=null;releaseAt=null;
      brush.begin();last=point;distance=0;
    }
    function drag(point,pressure){
      distance+=Math.hypot(point[0]-last[0],point[1]-last[1]);
      const push=pressure*(.61+.39*Math.min(1,distance*scale/(radius*1.5)));
      const x=last[0]*sx,y=last[1]*sy,X=point[0]*sx,Y=point[1]*sy;
      // Include the brush's corners, neighbouring cells and the longer
      // contact patch that forms when the brush lifts.
      const margin=radius*2.1+6;
      prepare(Math.min(x,X)-margin,Math.min(y,Y)-margin,Math.max(x,X)+margin,Math.max(y,Y)+margin);
      brush.drag(x,y,X,Y,radius,.845,false,push);
      last=point;
    }
    function end(){
      peel=brush.finish();releaseAt=clock.time;
    }
    function advance(){
      if(releaseAt!=null){
        const elapsed=clock.time-releaseAt;
        if(peel&&!peel(Math.min(1,elapsed/.205)))peel=null;
        if(elapsed>.87){
          rewind??=history.rewind(source,base);
          const t=Math.min(1,(elapsed-.87)/Math.min(2.2,.85+distance/670));
          rewind(t*t*(3-2*t));
          if(t>=1)return false;
        }
      }
      flush();
      return true;
    }
    function draw({uPose,uRot,uEye,uMargin},light){
      g.draw(show,null,quad,{uPose,uRot,uEye,uMargin,uDry:dry,uFilm:coat,
        uTree:light.atlas,uSun:light.sun,uLamp:light.lamp,uBounds:bounds},{blend:true});
    }
    return {begin,drag,end,advance,draw,free(){dry.free();coat.free()}};
  }
  function clear(){
    if(surface){surface.free();surface=null;serial++}
  }
  return {
    clear,
    begin(ctx,q,well){surface??=create(ctx);surface.begin(q,well)},
    drag(point,force){surface?.drag(point,force)},
    end(){surface?.end()},
    draw(u,light){surface?.draw(u,light)},
    step(){if(surface&&!surface.advance())clear();return surface?'wet'+serial:''},
    get active(){return !!surface}
  };
}
