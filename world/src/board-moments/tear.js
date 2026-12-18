import {along,across,reach,middle,bank,parting} from './seam.js';
import seamArt from './art/seam.webp';
import {picture,PI,T,clamp,cos,sin,mix,ease,random,noise,colors,point} from './draw.js';

// The two ridges were painted separately on the same simulated ground
// as the peony. They can move apart without stretching any bristles.
export const ridges=picture(seamArt);

// Follow the complete perimeter clockwise, even on a portrait page.
export function edgeGrain(size,sideways=false){
  const rand=random(237);
  return Array.from({length:4*Math.ceil(size/4)},(_,i)=>{
    const t=i/(4*Math.ceil(size/4)),a=T*(t-.25),dx=cos(a),dy=sin(a);
    const v=clamp(.5+Math.asin(dy)/PI),u=clamp(.5+Math.asin(dx)/PI);
    const alongEdge=sideways?u:v,side=Math.sign(sideways?dy:dx);
    return {dx,dy,t:alongEdge,side,edge:bank(alongEdge,side),
      fold:12*sin(8.1*dy+dx)+4*sin(14.7*dy-3*dx)+13*(noise(22*t,4)-.5),
      rough:15*(noise(54*t,2)-.5)+8*(noise(183*t,1)-.5)+5*(rand()-.5),
      fibre:rand()**4,slant:rand()-.5};
  });
}

const signedPow=(x,n)=>Math.sign(x)*Math.pow(Math.abs(x),n);
function pathOf(list){
  const path=new Path2D();
  path.moveTo(list[0][0],list[0][1]);
  for(let i=1;i<list.length;i++)path.lineTo(list[i][0],list[i][1]);
  path.closePath();return path;
}
export function opening(grain,w,h,from,f,lift=0){
  const [cx,cy,length,sideways,,at=.5]=from;
  const small=length/along;
  const full=clamp(Math.min(w/1350,h/800),.63,1.36);
  // Open along the grain before pulling the two sides apart. Keep the
  // silhouette of the original rip until the edges slip past the viewport.
  const ux=ease(sideways?.01:.116,sideways?.71:1,f);
  const uy=ease(sideways?.092:.006,sideways?1:.68,f);
  const pull=ease(.25,.88,f);
  const horizontal=mix(sideways?1.12:2.15,.86,pull);
  const vertical=mix(sideways?2.22:1.28,.39,pull);
  const tension=sin(PI*ux);
  const scale=mix(small,full,ease(.12,.82,f));
  const midX=mix(cx,w*.5,ease(.025,.78,f)),midY=mix(cy,h*.5,ease(.03,.78,f));
  const line=[];
  for(const {t,side,edge,dx,dy,rough,fold} of grain){
    const spine=(t-.5)*reach*small;
    const depth=(edge+side*parting(t,lift,at))*small;
    const ax=sideways?spine:depth,ay=sideways?depth:spine;
    if(!f){line.push([cx+ax,cy+ay]);continue}
    const bx=.817*w*signedPow(dx,horizontal);
    const flex=sideways?0:(fold-43*dy+13*sin(dy*4.7))*tension;
    const x=midX+mix(ax,bx,ux)+(dx*rough*ux+flex)*scale;
    const wave=dy<0?16*cos(5*x/w)+15*sin(14*x/w):20*sin(8.1*x/w)+9*cos(17*x/w);
    const by=signedPow(dy,vertical)*h*(w<h?.309:.367)+scale*(wave+rough+9*(noise(22*x/w,dy<0?7:3)-.5));
    const y=midY+mix(ay,by,uy);
    line.push([x,y]);
  }
  return {line,gap:pathOf(line),scale,from,f,lift};
}

// An overhanging lip, its cool shadow inside the gap and individual fibres.
// Do not paint a page behind them. The actual board is visible right through.
export function rim(c,aperture,grain){
  const {gap,line,scale,from,f,lift}=aperture,k=scale;
  if(f<.192){
    const [x,y,length,horizontal,,at]=from;
    c.save();c.translate(x,y);c.scale(length/along,length/along);
    if(horizontal)c.transform(0,1,1,0,0,0);
    const start=ease(0,.192,f);
    c.scale(1+.42*start,1+.39*start);c.globalAlpha=1-start;
    banks(c,lift,at);c.restore();
  }
  c.save();c.globalAlpha=ease(.018,.14,f);c.lineJoin='round';c.lineCap='round';
  c.save();c.clip(gap);
  for(const [width,ink] of [[28,'#00143926'],[16,'#0017394b'],[10,'#0624437a'],[7,'#6993aa'],[5,'#d4e7ed']]){
    c.strokeStyle=ink;c.lineWidth=k*width;c.stroke(gap);
  }
  c.restore();
  c.save();
  c.shadowColor='#0a669e91';
  c.shadowBlur=k*17;c.shadowOffsetY=6*k;
  c.strokeStyle='#faffff';c.lineWidth=k*3.1;c.stroke(gap);
  c.restore();
  const strands=new Path2D();
  for(let i=0;i<line.length;i++){
    const {slant,fibre}=grain[i];if(fibre<.19)continue;
    const [x,y]=line[i],[xx,yy]=line[(i+1)%line.length];
    const l=k*6.5*fibre/(Math.hypot(xx-x,yy-y)||1);
    strands.moveTo(x,y);strands.lineTo(x+l*(y-yy+slant*(xx-x)),y+l*(xx-x+slant*(yy-y)));
  }
  c.strokeStyle='#f9ffffcb';c.lineWidth=.73;c.stroke(strands);
  c.restore();
}

// Draw runs of equal displacement in source pixels. At rest this takes
// exactly two blits. Only the portion beside the finger parts significantly.
function banks(c,open,at){
  if(!ridges.naturalWidth)return;
  const w=ridges.naturalWidth/2,h=ridges.naturalHeight,d=h/along;
  c.save();c.scale(1/d,1/d);c.translate(-w/2,-h/2);
  let old=0,top=0;
  for(let y=open<.012?h:1;y<=h;y++){
    const t=.5+(y-h*.5)/(d*reach);
    const dx=Math.round(d*parting(t,open,at));
    if(dx!==old||y===h){
      c.drawImage(ridges,0,top,w,y-top,-old,top,w,y-top);
      c.drawImage(ridges,w,top,w,y-top,old,top,w,y-top);
      old=dx;top=y;
    }
  }
  c.restore();
}
const upright=edgeGrain(444),horizontal=edgeGrain(444,true);
export function drawSlit(canvas,sideways,open=0,phase=0,at=.5,spark=0){
  const w=sideways?along:across,h=sideways?across:along;
  if(canvas.width!==w*3){canvas.width=w*3;canvas.height=h*3}
  const c=canvas.getContext('2d');
  c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);
  const cut=opening(sideways?horizontal:upright,w,h,[0,0,along,sideways,open,at],0,open);
  c.save();c.clip(cut.gap);
  const k=sideways?23:120;
  c.fillStyle=colors(c.createLinearGradient(0,-k,0,k),'#051949',[.13,'#16658c'],[.29,'#5bcac7'],
    [.435,'#0899ac'],[.61,'#014987'],[.82,'#051c5f'],'#071135');
  c.fillRect(-w,-h,2*w,2*h);
  const glint=middle(at),l=(at-.5)*reach,fx=sideways?l:glint,fy=sideways?glint:l;
  c.globalCompositeOperation='screen';
  const light=colors(c.createRadialGradient(fx,fy,0,fx,fy,43),'#c2fff8',[.25,'#24dfe7c0'],'#229de200');
  c.globalAlpha=.19+.58*open;point(c,fx,fy,43,light);
  const r=random(294);
  for(let i=0;i<81;i++){
    const y=-k*.395+(r()-.5)*k*.43;
    const a=(r()-.5)*w+sin(i+phase*.73)*4;
    c.lineWidth=.3+1.2*r();c.globalAlpha=.21+.46*r()*(.63+.36*cos(i+phase));
    c.beginPath();c.moveTo(a,y);c.quadraticCurveTo(a+4,y-.85,a+3+18*r(),y+r()-.5);
    c.strokeStyle='#eafcfc';c.stroke();
  }
  for(let i=0;i<11;i++){
    const x0=-17+38*r();c.globalAlpha=.066+.135*r();
    c.beginPath();c.moveTo(x0,-k*.48);c.lineTo(x0+3,-k*.48);c.lineTo(x0-24,40);c.closePath();
    c.fillStyle=colors(c.createLinearGradient(0,-k*.48,0,40),'#c5ffff','#96e8fc00');c.fill();
  }
  for(let i=0;i<42;i++){
    const xx=(r()-.5)*w*.85,yy=((r()*2*k-phase*(2+r()*4))%(2*k)+2*k)%(2*k)-k;
    point(c,xx,yy,.5+r()*.86,'#e6fffe');
  }
  c.globalCompositeOperation='source-over';
  for(let i=0;i<3;i++){
    const x0=(i-1)*(sideways?15:5)+4*sin(phase*.68+i),y0=(sideways?3:22)+i*(sideways?2:5.7);
    c.save();c.translate(x0,y0);c.rotate(-.29);
    c.globalAlpha=.56+.42*open;c.fillStyle=i===1?'#c8fff5':'#9fd8e7';
    c.beginPath();c.moveTo(5,0);c.quadraticCurveTo(1,-2.05,-3,0);c.lineTo(-5,-1.2);
    c.lineTo(-5,1.2);c.lineTo(-3,.4);c.quadraticCurveTo(2,1.9,5,0);c.fill();c.restore();
  }
  c.lineWidth=5;c.strokeStyle='#05133e6b';c.stroke(cut.gap);
  c.restore();
  if(sideways)c.transform(0,1,1,0,0,0);
  banks(c,open,at);
  if(spark>.003){
    c.globalCompositeOperation='source-atop';
    const x=bank(at,1)+parting(at,open,at)+3;
    c.globalAlpha=spark;
    const shine=colors(c.createRadialGradient(x,l,0,x,l,19),'#fffdf6',[.18,'#e6fbffb3'],'#cffaff00');
    point(c,x,l,19,shine);
    c.globalCompositeOperation='source-over';
    for(const d of [-1,1]){
      const px=bank(at,d)+d*(parting(at,open,at)+1.81);
      point(c,px,l,d>0?1.57:.96,'#fffce7');
    }
  }
  c.restore();
}
