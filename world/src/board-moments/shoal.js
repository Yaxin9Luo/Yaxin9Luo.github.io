import {T,PI,cos,sin,mix,clamp,ease,point,colors,cubic,openFrames} from './draw.js';
import {veiltail,fry} from './veiltail.js';

// A few of the 20px registration marks on the gesso break formation. The
// controls remain in the gutter even when a ripple travels onto another sheet.
const unit=240,side=400;
const marks=[[-1,-2],[0,2],[-2,2],[1,-4],[-1,4],[0,-3],[-2,-1],[1,1],[0,5],[-1,-5],[0,3],[-1,2]];
export function gridPoints([x,y],size,snap){
  return marks.map(([a,b])=>{
    const [u,v]=snap(x+a*20,y+b*20);
    return [(u-x)*unit/size,(v-y)*unit/size];
  });
}

function ring(c,x,y,r,t,alpha,dark){
  if(alpha<.01||r<1)return;
  c.save();c.translate(x,y);c.scale(1,.76);
  const g=colors(c.createLinearGradient(-r,0,r,r),dark?'#45b0dd':'#1a6b9c','#a3ecf0','#fffef3','#3c92c2');
  c.lineCap='round';
  for(const [dr,w,ink,a] of [[2.3,3,'#1177bd',.09],[.9,1.45,'#008db5',.23],[0,1.76,'#ffffff',.94],[-1.4,.94,g,.74]]){
    c.globalAlpha=alpha*a;c.lineWidth=w;c.strokeStyle=ink;
    c.beginPath();
    for(let i=0;i<=104;i++){
      const a=T*i/104,q=r+dr+1.13*sin(3*a+t)+.42*cos(7*a-t);
      c.lineTo(cos(a)*q,sin(a)*q);
    }
    c.stroke();
  }
  c.globalAlpha=alpha*.42;c.lineWidth=.96;c.strokeStyle=dark?'#a6fff3':'#167baa';
  for(const a of [.29,2.36,4.08]){
    c.beginPath();c.arc(0,0,r+3.1+2*cos(t+a),a+t*.12,a+.59+t*.12);c.stroke();
  }
  c.restore();
}

// The head travels along an ellipse while the wake and paired fins lag
// behind. At either end of a turn the original resting posture is recovered.
export function course(i,t,turn,lift,x,y){
  const lead=i<2,second=i%2;
  const home=second?PI:0;
  const heading=turn*T+home;
  const arc=lead?heading:heading-.74-i*.35;
  const rx=lead?47-6*second:32+i*2.9,ry=lead?51-7*second:44+i*3.3;
  const angle=heading+PI*.5+(lead?.29:.41)+sin(t*1.75+i)*.15-lift*(heading-arc);
  const homeX=(second?14:-9)+sin(i*3.57+t*.81)*(lead?4:13);
  const homeY=lead?(second?54:-57)+6*sin(1.14*t+i):(second?-1:1)*(34+i*5.3)+8*cos(t*1.5+i);
  return [mix(homeX,x-rx*cos(arc),lift),mix(homeY,y-ry*sin(arc),lift),
    angle,lead?(second?.68:1.01)*(1-.14*lift):.47+.47*sin(13*i)**2];
}

function school(c,state,dark){
  const {t,turn,lift,x,y,appear,wave,grid}=state;
  const a=ease(0,.54,appear);
  const light=colors(c.createRadialGradient(x,y,0,x,y,76+lift*33),'#329fcd5e','#36bbdb2a','#87efff00');
  c.globalAlpha=(.39+lift*.61)*a;point(c,x,y,116,light);
  const wet=sin(PI*wave);
  if(wet>.001){
    ring(c,x,y,8+wave*129,t,wet*.93,dark);
    if(wave>.22)ring(c,x,y,6+(wave-.22)*111,t,wet*.63,dark);
  }
  ring(c,x,y,36+lift*25+sin(t*2)*2,t,(.13+.29*lift)*a*(1-wet),dark);

  for(let i=grid.length-1;i>=0;i--){
    const [sx,sy]=grid[i],v=ease(i*.022,.76+i*.021,appear);
    const [dx,dy,angle,k]=course(i,t,turn,lift,x,y);
    const u=mix(sx,dx,v)+sin(PI*v)*sy*.48,h=mix(sy,dy,v)-sin(PI*v)*sx*.43;
    if(v<.99){
      c.globalAlpha=.23+.6*sin(v*PI);point(c,u,h,1.1+1.7*sin(v*PI),dark?'#99e6ff':'#2549a9');
    }
    if(v<.11)continue;
    const size=k*ease(.11,.95,v),warm=i===1||i===6;
    c.save();
    c.globalAlpha=ease(.11,.71,v)*(i<2?1:.45+.45*k);
    c.translate(u,h);c.rotate(angle);c.scale(size,size);
    if(i<2){
      const beat=t*3.36+i*2.65;
      // A soft moving contact shadow under the trunk. The veils are clear.
      const shade=colors(c.createRadialGradient(0,0,0,0,0,1),'#05215362','#0d71ae00');
      c.save();c.translate(31,5);c.scale(41,16);point(c,0,0,1,shade);c.restore();
      if(dark){
        const glow=colors(c.createRadialGradient(22,0,0,22,0,42),warm?'#ffae5c66':'#4cdfff7a','#2acdfa00');
        point(c,22,0,42,glow);
      }
      veiltail(c,beat,-.045-lift*1.16+.23*cos(beat*.56),warm,dark);
    }else fry(c,5.8*t+i,warm);
    c.restore();
    if(i>1||v<.8)continue;
    for(let j=0;j<4;j++){
      const f=(t*.47+j*.25)%1;
      c.globalAlpha=.76*sin(PI*f);
      const px=u+(i?1:-1)*(5+f*8)+6*sin(j*3.7+t),py=h+(i?1:-1)*(7+22*f);
      const r=1+1.45*cos(j*2.58)**2;
      c.strokeStyle=dark?'#97e5ff':'#2983b5';c.lineWidth=.62;
      c.beginPath();c.arc(px,py,r,0,T);c.stroke();point(c,px-.26*r,py-.38*r,.54*r,'#fff');
    }
  }
}

export function createShoal(canvas,land,row,quiet){
  const c=canvas.getContext('2d');
  const state={t:0,turn:0,lift:0,x:0,y:0,wave:1,appear:1,grid:marks.map(([x,y])=>[x*20,y*20])};
  let tx=0,ty=0,near=0,over=false,clock=0,until=0;
  const field=[0,0,0,0]; // cursor offset, crest radius, lens strength
  const frames=openFrames(step,30);
  function draw(){
    const d=Math.min(2,Math.ceil(devicePixelRatio));
    if(canvas.width!==side*d)canvas.width=canvas.height=side*d;
    c.setTransform(d,0,0,d,d*side/2,d*side/2);c.clearRect(-side/2,-side/2,side,side);
    c.save();if(row())c.rotate(PI*.5);
    school(c,state,land.classList.contains('dark'));c.restore();
    const k=state.lift;
    field[0]=state.x;field[1]=state.y;field[2]=state.wave<1?8+state.wave*129:-1;
    field[3]=quiet()?0:Math.max(state.wave<1?.9*sin(state.wave*PI):0,k);
  }
  function step(dt){
    const s=state;
    clock+=dt;
    const target=over?1:.56*near;
    const moving=clock<until||s.wave<1||s.appear<1;
    s.appear=Math.min(1,s.appear+dt*1.14);
    s.wave=Math.min(1,s.wave+dt*.81);
    if(moving)s.t+=dt*(.81+.52*target)*ease(0,.51,until-clock);
    const follow=1-Math.exp(-dt*10);
    s.x+=((near?tx:0)-s.x)*follow;s.y+=((near?ty:0)-s.y)*follow;
    s.lift+=(target-s.lift)*follow;
    if(Math.abs(s.lift-target)<.002)s.lift=target;
    if(target>0)s.turn=(s.turn+dt*s.lift*.227)%1;
    else{
      if(s.turn>.5)s.turn--;
      s.turn*=Math.exp(-dt*6.1);
      if(Math.abs(s.turn)<.0006)s.turn=0;
    }
    draw();
    return moving||s.lift!==target||(!target&&!!s.turn);
  }
  function wake(seconds){
    if(quiet())return;
    until=Math.max(until,clock+seconds);frames.start();
  }
  function approach(dx,dy,size){
    if(quiet())return;
    const a=unit/size,u=row()?dy*a:dx*a,v=row()?-dx*a:dy*a;
    const d=Math.hypot(u,Math.max(0,Math.abs(v)-91)*1.39);
    const next=ease(104,21,d);
    if(!near&&!next)return;
    if(!near&&next)state.wave=0;
    near=next;tx=clamp(u,-36,36)*near;ty=clamp(v,-67,67)*near;
    wake(near?3.1:.81);
  }
  function focus(on){
    if(on===over)return;
    if(on&&!quiet())state.wave=0;
    over=on;wake(on?4.6:.78);
  }
  function invite(){
    if(quiet()||over||near)return;
    state.appear=0;state.wave=0;wake(3.4);
  }
  function reset(){
    frames.stop();near=0;over=false;until=clock;
    Object.assign(state,{lift:0,x:0,y:0,turn:0,wave:1,appear:1});
    draw();
  }
  return {redraw:draw,approach,focus,invite,reset,field,stop:frames.stop,destroy:frames.destroy,
    grid(list){state.grid=list},
    pauseAtDots(){
      if(quiet()||near||over)return;
      frames.stop();state.appear=0;draw();
    },
    depart(x,y,size){
      const copy={...state,dark:land.classList.contains('dark')},turn=row()?PI*.5:0;
      return (c,f,w,h)=>dive(c,copy,x,y,size/unit,turn,f,w,h);
    },
    drift(){if(state.appear===1&&!near&&!over)wake(2.1)}};
}

// Keep both fish in view as the paper floods. Continue from their actual
// position and tangent, then dive to the scale of the silver shoals at depth.
function dive(c,{t,turn,lift,x,y,appear,dark},cx,cy,scale,rotate,f,w,h){
  if(appear<.48)return;
  for(let i=0;i<2;i++){
    const u=clamp((f-i*.045)/.55);
    if(u>=1)continue;
    const [a,b,heading,len]=course(i,t,turn,lift,x,y);
    const start=[cx+scale*(a*cos(rotate)-b*sin(rotate)),cy+scale*(a*sin(rotate)+b*cos(rotate))];
    const angle=heading+rotate,run=scale*107;
    const first=[start[0]-cos(angle)*run,start[1]-sin(angle)*run];
    const dir=cos(angle)>0?-1:1,up=sin(angle)>0?-1:1;
    const arc=q=>cubic(start,first,[cx+dir*w*.07,cy+up*h*.265],
      [w*(.5+dir*.33),h*(.5+up*.135)],q);
    const [px,py]=arc(u),[nx,ny]=arc(u+.005);
    const k=scale*len*(1-.83*ease(.01,.96,u));
    c.save();c.translate(px,py);c.rotate(Math.atan2(py-ny,px-nx));c.scale(k,k);
    c.globalAlpha=ease(1,.55,u)*ease(.48,.84,appear);
    const beat=t*3.36+i*2.65+10*u;
    veiltail(c,beat,-.045-lift*1.16*(1-u)+.23*cos(beat*.56),i,dark);
    c.restore();
  }
}
