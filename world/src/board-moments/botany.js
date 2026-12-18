import {ease,paper,random} from './draw.js';

// The botanical study's lobed leaves and seed pods. Paint them once into
// individual cells, then uncover each blade along its own midrib. Keeping the
// stems separate lets them be drawn from the visitor's actual point of release.
const width=108,height=84,res=2,columns=5;
export const leafEnd=1.64;
let plate;
function prepare(){
 const sheet=paper(width*columns*res,height*4*res);
 const c=sheet.getContext('2d'),cells=[],r=random(717);
 c.setTransform(res,0,0,res,0,0);c.lineCap=c.lineJoin='round';
 const pi=Math.PI,tau=pi*2,ink='#483925';
 function line(path,color,width=.65,alpha=1,fill=false){
   c.globalAlpha=alpha;c.lineWidth=width;c.strokeStyle=c.fillStyle=color;
   const p=typeof path==='string'?new Path2D(path):path;
   if(fill)c.fill(p);else c.stroke(p);
   c.globalAlpha=1;
 }
 function dot(x,y,size,color,a=1,angle=0,ratio=1){
   const p=new Path2D();p.ellipse(x,y,size,size*ratio,angle,0,tau);line(p,color,0,a,true);
 }
 function grad(x,y,u,v,colors){
   const g=c.createLinearGradient(x,y,u,v);
   colors.forEach((s,j)=>g.addColorStop(j/(colors.length-1),s));return g;
 }
 // Let the contour wander away from the wash, with intermittent dry marks.
 function contour(p,strength=1){
   c.save();
   line(p,ink,.55,.54*strength);
   for(let i=0;i<3;i++){
     c.setLineDash([2+r()*25,2+r()*18,5+r()*8,6+r()*32]);
     c.translate(r()*2-1,r()*2-1);
     line(p,ink,.33+r()*.65,(.15+r()*.37)*strength);
   }
   c.restore();
 }
 // Draw in a moving frame along the midrib. The two margins can fold
 // independently, so a turn can expose the pale back of a leaf.
 function blade(L,W,tone,bend,curl,fold=0){
   const palette=[['#354833','#637957','#a2ac77'],['#183f3d','#395f50','#869676'],['#636633','#a9a056','#cabb78'],['#55684d','#8e9c77','#d5cd9a']][tone];
   const axis=t=>bend*t*t+curl*Math.sin(pi*t);
   const pt=(t,h)=>[L*t,axis(t)+W*h];
   const mid=new Path2D();
   for(let i=0;i<=44;i++)mid.lineTo(...pt(i/44,0));
   line(mid,'#574827',1.35,.83);
   for(const s of [-1,1]){
     const p=new Path2D(),ribs=[];
     const width=(.73+r()*.45)*(s===1?1+fold:1-fold);
     const edge=(t,h)=>pt(t,s*width*h);
     p.moveTo(0,0);
     const n=2+Math.floor(r()*2),start=.18;
     p.quadraticCurveTo(...edge(start*.7,.02),...edge(start,.06));
     for(let i=0;i<n;i++){
       const t=start+(.79-start)*(i+.13*r())/n;
       const size=(.56+r()*.62)*(1.1-.55*t);
       const u=t+(.99-t)*(.16+r()*.22);
       const v=t+(.79-start)*.83/n;
       p.bezierCurveTo(...edge(t-.04,.24),...edge(t-.02,size*.84),...edge(u-.04,size*.84));
       p.quadraticCurveTo(...edge(u-.08,size*1.01),...edge(u+.04,size));
       p.bezierCurveTo(...edge(u,size*.7),...edge(t+.1,size*.35),...edge(v,.08+r()*.14));
       ribs.push([t,u,size]);
     }
     p.bezierCurveTo(...edge(.8,.57),...edge(.94,.11),...edge(1,0));
     for(let j=40;j>=0;j--)p.lineTo(...pt(j/40,-s*.009));
     p.closePath();
     const back=fold*s<-.35;
     line(p,grad(0,0,L,bend,back?['#86845c','#b1b68d','#bcb080']:palette),1,s>0?.9:.73,true);
     c.save();c.clip(p);
     for(const [t,u,h] of ribs){
       const rib=new Path2D();rib.moveTo(...pt(t,0));
       rib.quadraticCurveTo(...edge(t+.04,h*.64),...edge(u,h));
       line(rib,'#333e24',.85,.53);c.save();c.translate(.3,.58);line(rib,'#fceab7',.6,.68);c.restore();
       for(let j=0;j<6;j++){
         const q=new Path2D();q.moveTo(...edge(t+r()*.09,.05));
         q.quadraticCurveTo(...edge(t+.06,h*.55),...edge(u+.17*r(),h*r()));
         line(q,j%2?'#ffedac':'#213e31',r()*2,.15);
       }
     }
     for(let j=0;j<33;j++)dot(...edge(r(),r()),r()*W*.86,j%3?'#f6dd8a':'#16372e',r()*.18,r()-.5,.12+r()*.7);
     c.restore();contour(p,.74);
   }
   line(mid,'#e3d799',.68,.77);
 }
 // Each petal has its own silhouette. Fibres fan out from the point of attachment.
 function wash(path,x,y,u,v,colors,width=45){
   const p=new Path2D(path);line(p,grad(x,y,u,v,colors),1,.92,true);
   const len=Math.hypot(u-x,v-y),a=Math.atan2(v-y,u-x);
   c.save();c.clip(p);c.translate(x,y);c.rotate(a);
   for(let i=0;i<80;i++){
     const h=(r()-.5)*width*3.5,bend=(r()-.5)*width*.85;
     const d='M'+(-10+r()*21)+' '+(h*.08)+' Q'+len*.7+' '+(h*.45+bend)+' '+len*1.45+' '+h;
     line(d,i%3?'#fff5df':'#4e1d26',i%5?.25+r()*.65:2+r()*9,.014+r()*.078);
   }
   for(let j=0;j<90;j++)dot(len*r(),(r()-.5)*width*2,1+r()*16,j%3?'#fff7dc':'#72262b',r()*.118,r()-.5,.14+r()*.79);
   c.restore();contour(p,.87);
 }
 function bud(){
   wash('M0 0 C3 -12 27 -18 44 -4 Q48 3 37 10 C16 19 3 7 0 0Z',0,0,43,-5,['#373d26','#80834a','#c4b962'],12);
   line('M-3 0 Q7 -7 47 -3 M0 0 Q15 13 45 -3',ink,.9,.86);
   for(let i=0;i<53;i++){
     const X=r()*42,Y=Math.sin(X*pi/44)*(r()>.5?13:-13);
     line('M'+X+' '+Y+' l2 '+Y*.24,ink,.36,.67);
   }
 }

 function add(time,x,y,a,k,...args){
   const u=cells.length%columns*width,v=Math.floor(cells.length/columns)*height;
   c.save();c.translate(u+6,v+height/2);
   if(args.length)blade(...args);else bud();
   c.restore();
   cells.push({time,x,y,a,k,u,v,len:(args[0]||48)+10});
 }
 function fan(t,x,y,a,k){
   const spread=.48+r()*.51;
   add(t,x,y,a-spread,k,46+r()*15,14,3,-14,5,-.21);
   add(t+.065,x,y,a+spread,k,48+r()*21,16,0,11,-4,.52);
   add(t+.115,x,y,a+.05,k,72+r()*21,20,1,-9,8,.15);
 }
 fan(.75,92,287,3.8,.82);
 add(.65,161,221,-2.46,1,61,16,0,-5,-7,.3);
 add(.58,166.7,243.8,-1.21,1,53,11,1,13,-3,-.19);
 add(.73,155,189,-2.23,1,45,11,3,11,-4,-.12);
 add(.93,177,156,-.9,1,28,6,0,-9,-1,.4);
 add(.82,142,251,-1.16,1,28,8,0,3,-2,.1);
 add(.72,137.5,267,-2.31,1,44,10,1,3,1,.22);
 fan(.65,254,315,-.04,.84);
 add(.77,275,325,.32,1,45,9,3,3,-4,.24);
 add(.44,207,312,-2.12,1,36,7,2,-3,-1,.46);
 fan(.37,218,304,.17,.52);
 add(1.24,175,97,-2.12,.73);
 add(1.08,82,153,2.09,.92);
 add(.95,47,286,-2.34,.44);
 return {sheet,cells};
}

// Each dash is timed to reach its next fork before that side shoot starts.
const bridge=new Path2D('M218 304 Q191 322 167 327');
const stems=[
  [0,.35,218,4.8,'M356 163 C283 197 290 257 218 304'],
  [.34,.79,224,4.2,'M218 304 Q191 322 167 327 C121 337 76 345 18 372'],
  [.34,1.08,254,2.54,'M218 304 C135 267 179 166 124 137 Q102 126 82 153'],
  [.75,1.24,122,1.64,'M155 189 Q176 175 177 156 Q190 124 175 97'],
  [.48,.95,149,1.85,'M167 327 C135 303 110 275 80 290 Q60 295 47 286'],
  [.48,.83,102,1.53,'M167 327 C130 310 125 270 142 251'],
  [.41,.74,83,1.79,'M207 312 Q242 305 273 325']
].map(([a,b,len,w,line])=>({a,b,len,w,path:new Path2D(line)}));

export function foliage(c,t,{x,y,u,v,angle,sx,scale,jointed}){
  plate??=prepare();
  c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,scale);c.translate(-u,-v);
  c.lineCap=c.lineJoin='round';
  // A long gesture already joins the bloom to its first fork.
  if(jointed)t+=.09;
  for(const {a,b,len,w,path:full} of stems){
    if(t<=a||jointed&&a===0)continue;
    const path=jointed&&full===stems[1].path?bridge:full;
    c.setLineDash(t>=b?[]:[len*ease(a,b,t),len*2]);
    c.lineWidth=w+.83;c.strokeStyle='#494329de';c.stroke(path);
    c.lineWidth=w*.84;c.strokeStyle='#6d8149';c.stroke(path);
    c.save();c.translate(-w*.16,-.3);
    c.lineWidth=w*.27;c.strokeStyle='#f7dea2ce';c.stroke(path);c.restore();
  }
  for(const cell of plate.cells){
    const {time,x,y,a,k,u,v,len}=cell;
    if(t<=time)continue;
    const q=ease(time,time+.4,t),exposed=6+(len-6)*q;
    c.save();c.translate(x,y);c.rotate(a+.13*(1-q));c.scale(k,k*(.43+.57*q));
    c.drawImage(plate.sheet,u*res,v*res,exposed*res,height*res,-6,-height/2,exposed,height);
    c.restore();
  }
  c.restore();
}
