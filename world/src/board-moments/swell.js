import {T,PI,mix,ease,sin,cos,clamp,random,point,colors} from './draw.js';

// Shared clockwise silhouette for the water, the whale and the gesture test.
// No material is cut away. A lens grows from the touch into a long swell.
export function bearings(n){
  const count=4*Math.ceil(clamp(n,240,960)/4);
  return Array.from({length:count},(_,i)=>{
    const a=T*(i/count-.25);
    return {a,dx:cos(a),dy:sin(a)};
  });
}
const power=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k);
export function waveLine(grain,w,h,from,f){
  const [cx,cy]=from;
  const drift=ease(.01,.83,f),pull=ease(.11,.86,f);
  const x0=mix(cx,w*.5,drift),y0=mix(cy,h*.5,drift);
  const k=clamp(Math.min(w/1350,h/800),.61,1.35);
  const inner=24*ease(0,.115,f);
  const rx=inner+.755*w*ease(.023,.97,f);
  const ry=inner+(h*(h>w?.301:.362)-24)*ease(0,.77,f);
  const beat=sin(PI*f);
  const line=grain.map(({a,dx,dy})=>{
    const lens=1+beat*(.057*sin(3*a+f*6)+.039*sin(7*a-f*8)+.015*cos(13*a+6*f));
    const x=x0+rx*lens*dx;
    const along=x/w;
    const tide=dy<0?17*cos(7*along)+13*sin(14*along-.8):21*sin(7*along)+8*cos(16*along);
    const capillary=1.7*sin(35*along+dy*7)+.61*sin(62*along-3*dy);
    const y=y0+ry*lens*power(dy,1-.61*pull)+k*pull*(tide+capillary);
    return [x,y];
  });
  return {line,x0,y0,k,f};
}

export function opening(grain,w,h,from,f){
  const shape=waveLine(grain,w,h,from,f);
  const gap=new Path2D();
  for(const [x,y] of shape.line)gap.lineTo(x,y);
  gap.closePath();
  return {...shape,gap};
}

// The board is already paused behind the dialog. Refract its actual last
// frame on the advancing lip, leaving the rest of the page transparent.
export function refraction(c,frame,w,h,{gap,f,x0,y0,k}){
  if(!frame||f<=0||f>=1)return;
  const t=sin(f*PI);
  c.save();c.translate(x0,y0);
  c.scale(1+.16*t,1+.15*t);c.translate(-x0,-y0);
  c.clip(gap);c.globalAlpha=.96*t;
  c.translate(x0,y0);c.scale(.958,.963);c.translate(-x0,-y0);
  c.drawImage(frame,0,0,w,h);
  c.strokeStyle='#a8f8ff8a';c.lineWidth=3.7*k;c.stroke(gap);
  c.restore();
}

export function crest(c,{gap,line,x0,y0,k,f},grain){
  if(!f)return;
  const pulse=sin(PI*f);
  c.save();c.lineJoin='round';c.globalAlpha=ease(0,.082,f);
  // Reflected skylight on the upper meniscus, a cool shadow below.
  // Change the weight with the normal so there is no uniform white outline.
  const tint=colors(c.createLinearGradient(0,line[0][1],0,line[line.length/2][1]),
    '#c9fefbc7','#34b3d86b','#187ba88a','#0e4a8180','#387797a6');
  for(const [ink,width] of [['#075fa31b',16],['#1977a536',8.4],[tint,5.7],['#e9fffdc2',1.85]]){
    c.strokeStyle=ink;c.lineWidth=k*width;c.stroke(gap);
  }
  const reflection=new Path2D(),glint=new Path2D();
  for(let i=0;i<line.length;i++){
    const {a,dx,dy}=grain[i],[x,y]=line[i];
    const incidence=sin(a*9+f*6)+.5*cos(a*21+f*2)+.3*sin(a*47);
    const d=k*(2.7+2.8*pulse+incidence);
    if(incidence>-.26)reflection.lineTo(x-dx*d,y-dy*d);
    else reflection.moveTo(x-dx*d,y-dy*d);
    if(incidence<-.66)glint.lineTo(x-dx*.6,y-dy*.6);
    else glint.moveTo(x-dx*.6,y-dy*.6);
  }
  c.lineCap='round';c.lineWidth=1.02*k;c.strokeStyle='#cbfff1b4';c.stroke(reflection);
  c.lineWidth=2.2*k;c.strokeStyle='#f5fffbef';c.stroke(glint);
  c.translate(x0,y0);c.scale(1.008+.08*pulse,1.008+.087*pulse);c.translate(-x0,-y0);
  c.strokeStyle='#247faf47';c.lineWidth=.76*k;c.stroke(gap);
  c.translate(0,-1.3*k);c.strokeStyle='#ffffffd5';c.lineWidth=1.4*k;c.stroke(gap);
  c.restore();
  if(f>.87)return;
  const rand=random(738);
  for(let i=0;i<54;i++){
    const j=Math.floor(rand()*line.length),{dx,dy}=grain[j];
    const t=clamp((f-rand()*.23)/.64);
    const drift=sin(t*PI),r=k*(1.4+rand()**2*5.7)*drift;
    if(r<.18)continue;
    const distance=(12+68*rand())*drift*k;
    const x=line[j][0]+dx*distance,y=line[j][1]+dy*distance;
    point(c,x+.8,y+1.7,r,'#10497733');
    point(c,x,y,r,'#199ec395');
    point(c,x,y,r*.79,'#d1fcffaf');
    point(c,x-r*.29,y-r*.36,r*.31,'#fff');
  }
}
