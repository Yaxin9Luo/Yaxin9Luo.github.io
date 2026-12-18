import {knifeStudy} from '../material-lab/plates.js';

// Pack the actual V5 pigment and height field; lighting never repaints a stroke.
export function pigment(){
  const {buffers,pxWidth:w,pxHeight:h}=knifeStudy(0);
  const {HT,CR,CG,CB,PAPER}=buffers;
  const data=new Uint8ClampedArray(w*h*4);
  for(let i=0;i<HT.length;i++){
    data[4*i]=255*CR[i]; data[4*i+1]=255*CG[i]; data[4*i+2]=255*CB[i];
    data[4*i+3]=Math.min(255,HT[i]*14+PAPER[i]*2);
  }
  return {data:new Uint8Array(data.buffer),w,h};
}

// Draw a tree beyond the frame. Two penumbra widths share one mask texture.
export function foliage(){
  const canvas=document.createElement('canvas');
  canvas.width=960;canvas.height=510;
  const ctx=canvas.getContext('2d');
  let seed=571;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function branch(x,y,len,angle,depth){
    const X=x+Math.cos(angle)*len,Y=y+Math.sin(angle)*len;
    ctx.lineWidth=Math.max(1,len*.056);
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+X)/2+len*.08,(y+Y)/2,X,Y);ctx.stroke();
    if(depth<3)for(let i=0;i<6;i++){
      ctx.beginPath();ctx.ellipse(X+rand()*65-32,Y+rand()*58-29,10+rand()*18,3+rand()*6,angle+rand()*2-1,0,Math.PI*2);ctx.fill();
    }
    if(depth)for(const dir of [-1,1])branch(X,Y,len*(.63+.18*rand()),angle+dir*(.18+rand()*.6),depth-1);
  }
  branch(1040,-36,216,2.36,6);branch(-70,384,166,-.62,5);branch(26,-110,166,.36,5);
  const mask=canvas.cloneNode(),c=mask.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,960,510);
  c.filter='blur(4px)';c.drawImage(canvas,0,0);
  return mask;
}

// Three sets of branches at different distances from the canvas. Each twig
// inherits its parent's displacement. The narrow stems move more than the wood.
export function canopy(){
  const canvas=document.createElement('canvas');
  canvas.width=1280;canvas.height=832;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.translate(160,160);
  let seed=259;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function grow(angle,len,depth){
    const node={angle,len,depth,phase:rand()*6.28,leaves:[],forks:[]};
    if(depth<3){
      const count=depth===0?5:3;
      for(let j=0;j<count;j++)node.leaves.push({
        t:(j+.65)/count,dir:(j%2?-1:1)*(.42+rand()*1.04),
        length:27+rand()*54,width:3.8+rand()*7.7,phase:rand()*6.28
      });
    }
    if(depth){
      const sign=rand()>.5?1:-1;
      node.forks.push(grow(sign*(rand()*.54-.12),len*(.66+.14*rand()),depth-1),
        grow(-sign*(.48+rand()*.72),len*(.46+.23*rand()),depth-1));
    }
    return node;
  }
  const layers=[
    [[-75,352,-.42,148,3],[786,-78,2.53,137,3],[1040,357,3.73,118,3]],
    [[-106,116,.06,184,4],[975,-65,2.13,139,4],[1070,384,3.39,154,4],[54,630,-1.12,132,3]],
    [[-128,-46,.36,261,5],[1110,-77,2.89,250,5],[918,652,-1.96,190,5],[-125,523,-.34,147,4]]
  ].map(layer=>layer.map(([x,y,angle,len,d])=>({x,y,tree:grow(angle,len,d)})));
  layers[0].push({x:699,y:601,tree:grow(-2.13,113,2)});
  layers[1].push({x:966,y:566,tree:grow(-2.20,138,3)});
  function draw(layer,time,wind){
    ctx.fillStyle='black';ctx.fillRect(-160,-160,1280,832);
    ctx.lineCap='round';ctx.fillStyle=ctx.strokeStyle='white';
    const gust=wind*(.58+.26*Math.sin(.57*time)+.16*Math.sin(1.4*time));
    function branch({angle,len,depth,phase,leaves,forks},x,y,parent){
      const lag=time*1.47-x*.007+y*.004;
      const a=parent+angle+gust*(.19*Math.sin(lag)+.07*Math.sin(phase+2.23*time))/(1+depth*1.6);
      const dx=len*Math.cos(a),dy=len*Math.sin(a);
      ctx.lineWidth=.98+depth*depth*.32;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+dx*.53-dy*.066,y+dy*.53+dx*.066,x+dx,y+dy);ctx.stroke();
      for(const leaf of leaves){
        const {t,dir,length,width,phase}=leaf;
        const sway=gust*(.22*Math.sin(lag+phase)+.09*Math.sin(time*4.9+phase));
        const w=width*(.92+.35*Math.sin(phase+sway*3));
        const c=Math.cos(a+dir+sway),s=Math.sin(a+dir+sway);
        const bend=.132*t*(1-t);
        ctx.save();ctx.transform(c,s,-s,c,x+dx*t-dy*bend,y+dy*t+dx*bend);
        ctx.globalAlpha=.76+.22*Math.cos(phase*.5+sway);
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(6,0);
        ctx.bezierCurveTo(length*.36,-1.2*w,length*.62,-.66*w,length,-.82*w);
        ctx.bezierCurveTo(length*.68,.09*w,length*.49,1.32*w,6,1);
        ctx.closePath();ctx.fill();ctx.restore();
      }
      for(const child of forks)branch(child,x+dx,y+dy,a);
    }
    for(const {tree,x,y} of layers[layer])branch(tree,x,y,0);
    return canvas;
  }
  return draw;
}
