import {canopy} from '../lighting-lab/scene.js';
import {fragment} from '../lighting-lab/shader.js';

// Reuse the Lab's extended-disk integrator, with a gutter for parallax.
// Cache three different penumbras together. Moving a page or a light only
// changes where this texture is read, not how many times we blur the tree.
const part=(from,to)=>fragment.slice(fragment.indexOf(from),fragment.indexOf(to));
const skyProgram=[
  'uniform sampler2D uTree; uniform float uWidth;',
  part('mat2 rot(','float rect('),part('float shade(','void main()'),
  'void main(){',
  '  vec2 p=(fragPx()/uRes)*vec2(1152.,704.)-96.;',
  '  o=vec4(shade(uTree,p,uWidth));',
  '}'
].join('\n');

export function sunshine(g){
  const {gl}=g;
  const cast=g.prog(skyProgram,'foliage • penumbras');
  const tree=canopy();
  let mask,stamp=-1,atlas,angle=0,tipX=0,tipY=0;
  const widths=[2.65,7.9,23];
  function paint(i,t){
    const c=tree(i,t,.39);
    if(!mask)mask=g.texture(c,c.width,c.height,{wrap:'clamp',mips:true});
    else{
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mask.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    // Only one distance moved. Keep the other two channels in the atlas.
    gl.colorMask(i===0,i===1,i===2,false);
    try{g.pass(cast,atlas,{uTree:mask,uWidth:widths[i]})}
    finally{gl.colorMask(true,true,true,true)}
  }
  function step(app,clock,paused,flutter){
    const {time,dt}=clock,{view,ptr}=app;
    const move=ptr.in&&!paused;
    const targetX=move?Math.min(1,Math.max(-1,2*ptr.sx/view.W-1)):0;
    const targetY=move?Math.min(1,Math.max(-1,2*ptr.sy/view.H-1)):0;
    const delta=1-Math.exp(-dt*5);
    const next=(x,y)=>Math.abs(x-y)<.001?y:x+delta*(y-x);
    tipX=next(tipX,targetX);tipY=next(tipY,targetY);
    // Stagger the three distances and hold the sky still behind a paper.
    const now=Math.floor(time*13);
    if(!atlas||(!paused&&stamp!==now)){
      if(!atlas){
        atlas=g.rt(816,500);
        for(let i=0;i<3;i++)paint(i,time*.67);
      }else paint(now%3,time*.67);
      stamp=now;
    }
    const t=stamp/13;
    angle=-2.25+.64*tipX-.26*tipY+.083*Math.sin(t*.58)+flutter*.34;
    const el=.656-.14*tipY+.04*Math.sin(t*.4);
    const lamp=[Math.cos(angle)*Math.cos(el),Math.sin(angle)*Math.cos(el),Math.sin(el)];
    const x=tipX*43+13*Math.sin(t*.49)+flutter*29;
    const y=tipY*29+8*Math.cos(t*.6)-flutter*14;
    const sun=[x,y,flutter,1];
    return {atlas,lamp,sun,key:[stamp,tipX.toFixed(3),tipY.toFixed(3)].join('/')};
  }
  return {step};
}
