import {PI,T,clamp,cos,sin,mix,ease,random,noise,colors,point} from './draw.js';

// Follow the complete perimeter clockwise. The same paper fibres line the
// little slit and the first frame of the opening, even on a portrait page.
export function edgeGrain(size){
  const rand=random(237);
  return Array.from({length:4*Math.ceil(size/4)},(_,i)=>{
    const t=i/(4*Math.ceil(size/4)),a=T*(t-.25),dx=cos(a),dy=sin(a);
    const v=clamp(.5+Math.asin(dy)/PI),u=clamp(.5+Math.asin(dx)/PI);
    return {dx,dy,u,v,
      fold:12*sin(8.1*dy+dx)+4*sin(14.7*dy-3*dx)+13*(noise(22*t,4)-.5),
      rough:15*(noise(54*t,2)-.5)+8*(noise(183*t,1)-.5)+5*(rand()-.5),
      fibre:rand()**4,slant:rand()-.5};
  });
}

const signedPow=(x,n)=>Math.sign(x)*Math.pow(Math.abs(x),n);
function seam(t){
  return 18-35*t-5.6*sin(t*7.2)+3.1*sin(t*16.3)+7*(noise(t*11,7)-.5);
}
function profile(t,side,lift){
  const fullness=Math.pow(Math.max(0,sin(PI*t)),.82);
  return seam(t)+side*fullness*(15.3+lift*7.3+2.9*sin(17*t)+1.9*cos(8.1*t+side));
}
function pathOf(list){
  const path=new Path2D();
  path.moveTo(list[0][0],list[0][1]);
  for(let i=1;i<list.length;i++)path.lineTo(list[i][0],list[i][1]);
  path.closePath();return path;
}
export function opening(grain,w,h,from,f,lift=0){
  const [cx,cy,length,sideways]=from;
  const small=length/270;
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
  for(const {u,v,dx,dy,rough,fold} of grain){
    const t=sideways?u:v,side=Math.sign(sideways?dy:dx);
    const spine=(t-.5)*238*small;
    const depth=(profile(t,side,lift)+rough*.42)*small*(sideways?.75:1);
    const ax=sideways?spine:depth,ay=sideways?depth:spine;
    const bx=.817*w*signedPow(dx,horizontal);
    const flex=sideways?0:(fold-43*dy+13*sin(dy*4.7))*tension;
    const x=midX+mix(ax,bx,ux)+(dx*rough*ux+flex)*scale;
    const wave=dy<0?16*cos(5*x/w)+15*sin(14*x/w):20*sin(8.1*x/w)+9*cos(17*x/w);
    const by=signedPow(dy,vertical)*h*(w<h?.309:.367)+scale*(wave+rough+9*(noise(22*x/w,dy<0?7:3)-.5));
    const y=midY+mix(ay,by,uy);
    line.push([x,y]);
  }
  return {line,gap:pathOf(line),scale};
}

// An overhanging lip, its cool shadow inside the gap and individual fibres.
// Do not paint a page behind them. The actual board is visible right through.
export function rim(c,aperture,grain,mini=false){
  const {gap,line,scale}=aperture,k=scale;
  c.save();c.lineJoin='round';c.lineCap='round';
  c.save();c.clip(gap);
  for(const [width,ink] of [[28,'#00143926'],[16,'#0017394b'],[10,'#0624437a'],[7,'#6993aa'],[5,'#d4e7ed']]){
    c.strokeStyle=ink;c.lineWidth=k*width*(mini?.55:1);c.stroke(gap);
  }
  c.restore();
  c.save();
  c.shadowColor=mini?'#05305579':'#0a669e91';
  c.shadowBlur=k*(mini?10:17);c.shadowOffsetY=(mini?3:6)*k;
  c.strokeStyle='#faffff';c.lineWidth=k*(mini?1.55:3.1);c.stroke(gap);
  c.restore();
  const strands=new Path2D();
  for(let i=0;i<line.length;i++){
    const {slant,fibre}=grain[i];if(fibre<.19)continue;
    const [x,y]=line[i],[xx,yy]=line[(i+1)%line.length];
    const l=k*(mini?3.4:6.5)*fibre/(Math.hypot(xx-x,yy-y)||1);
    strands.moveTo(x,y);strands.lineTo(x+l*(y-yy+slant*(xx-x)),y+l*(xx-x+slant*(yy-y)));
  }
  c.strokeStyle='#f9ffffcb';c.lineWidth=mini?.66:.73;c.stroke(strands);
  c.restore();
}

const short=edgeGrain(312);
function curl(c,sideways,lift){
  const points=[],flap=[];
  for(let n=0;n<=120;n++){
    const t=.29+n*.0045,side=1;
    const line=(t-.5)*238,edge=profile(t,side,lift)*(sideways?.75:1);
    const bend=Math.pow(sin(n/120*PI),1.3)*(8.9+4*lift)*(1+.3*cos(t*14))+1.4*noise(t*63,1);
    points.push(sideways?[line,edge-1]:[edge-1,line]);
    flap.push(sideways?[line,edge+bend]:[edge+bend,line]);
  }
  const strip=pathOf(points.concat(flap.reverse()));
  c.save();c.shadowColor='#1b3a5475';c.shadowOffsetX=sideways?1:3;c.shadowOffsetY=4;c.shadowBlur=7;
  c.fillStyle='#d2dfe6';c.fill(strip);c.restore();
  c.fillStyle=colors(sideways?c.createLinearGradient(0,9,1,28):c.createLinearGradient(10,8,31,12),
    '#becdd7',[.41,'#fff'],[.73,'#fafdff'],'#8ba3b3');
  c.fill(strip);
}

export function drawSlit(canvas,sideways,open=0,phase=0){
  const w=sideways?270:98,h=sideways?98:270;
  if(canvas.width!==w*3){canvas.width=w*3;canvas.height=h*3}
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.setTransform(3,0,0,3,0,0);c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);
  const cut=opening(short,w,h,[0,0,270,sideways],0,open);
  curl(c,sideways,open);
  c.save();c.clip(cut.gap);
  const k=sideways?19:120;
  c.fillStyle=colors(c.createLinearGradient(0,-k,0,k),'#031942',[.17,'#066287'],[.31,'#40d6de'],
    [.4,'#0097bf'],[.6,'#005287'],[.8,'#032963'],'#021138');
  c.fillRect(-w,-h,2*w,2*h);
  c.globalCompositeOperation='screen';
  const x=9+sin(phase*.7)*7;
  c.fillStyle=colors(c.createRadialGradient(x,-k*.42,0,x,-k*.34,49),'#acfff2','#5beaf158','#1043cd00');
  c.fill(cut.gap);
  const r=random(294);
  for(let i=0;i<130;i++){
    const y=-k*.45+(r()-.5)*k*.41;
    const a=(r()-.5)*w+sin(i+phase*.58)*4;
    c.lineWidth=.3+1.2*r();c.globalAlpha=.25+.49*r()*(.63+.36*cos(i+phase));
    c.beginPath();c.moveTo(a,y);c.quadraticCurveTo(a+4,y-.85,a+3+18*r(),y+r()-.5);
    c.strokeStyle='#eafcfc';c.stroke();
  }
  for(let i=0;i<13;i++){
    const x0=-18+42*r();
    c.globalAlpha=.08+.15*r();
    c.beginPath();c.moveTo(x0,-k*.48);c.lineTo(x0+3,-k*.48);c.lineTo(x0-24,40);c.closePath();
    c.fillStyle=colors(c.createLinearGradient(0,-k*.48,0,40),'#c5ffff','#96e8fc00');c.fill();
  }
  for(let i=0;i<47;i++){
    const xx=(r()-.5)*w*.85,yy=((r()*2*k-phase*(2+r()*4))%(2*k)+2*k)%(2*k)-k;
    point(c,xx,yy,.5+r()*1.08,'#e6fffe');
  }
  c.globalCompositeOperation='source-over';
  // Three quick, silver strokes below the surface.
  for(let i=0;i<3;i++){
    const x0=(i-1)*(sideways?14:6)+6*sin(phase*.68+i),y0=(sideways?5:31)+i*(sideways?2:5.7);
    c.save();c.translate(x0,y0);c.rotate(-.26);
    c.globalAlpha=.77;c.fillStyle=i===1?'#94eff3':'#9fcbdc';
    c.beginPath();c.moveTo(5,0);c.quadraticCurveTo(1,-2.05,-3,0);c.lineTo(-5,-1.2);
    c.lineTo(-5,1.2);c.lineTo(-3,.4);c.quadraticCurveTo(2,1.9,5,0);c.fill();c.restore();
  }
  c.restore();rim(c,cut,short,true);
  for(const [x1,y1,rad] of [[-19,-44,2.38],[-24,-50,1.29],[18,62,1.55]]){
    const x=sideways?y1:x1,y=sideways?x1:y1;
    point(c,x,y,rad,'#00699c');point(c,x-rad*.28,y-rad*.38,rad*.42,'#c8fcff');
  }
  c.restore();
}
