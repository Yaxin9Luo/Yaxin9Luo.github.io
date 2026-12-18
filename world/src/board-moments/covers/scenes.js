// All coordinates are on the original prints, 1000 × 400 (600 × 400 for Muye).
// The drawing surface stays still. Only the things that live in it move.
import {T,PI,sin,cos,mix,clamp,ease,colors,point,poly,random,paper} from '../draw.js';
import {fry} from '../veiltail.js';

const fract=x=>x-Math.floor(x);
function halo(c,x,y,r,alpha,color='#ffb244'){
  if(alpha<.01)return;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=alpha;
  point(c,x,y,r,colors(c.createRadialGradient(x,y,0,x,y,r),color,color+'00'));
  c.restore();
}
function glint(c,x,y,r){
  if(r<1)return;
  halo(c,x,y,r*1.6,.37);
  poly(c,[[x-r,y],[x-r*.17,y-r*.15],[x,y-1.27*r],[x+r*.15,y-r*.15],
    [x+r,y],[x+r*.15,y+r*.12],[x,y+1.25*r],[x-r*.15,y+r*.12]],'#fffad9');
}
function line(c,x,y,u,v,color,width){
  c.strokeStyle=color;c.lineWidth=width;
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}

// A small flock in silhouette. The outer primaries lag the shoulder, while
// the streamers turn independently as each bird banks against the moon.
function swallow(c,phase){
  const beat=sin(phase),tip=sin(phase-.75),tail=sin(phase*.44);
  c.fillStyle='#091236';
  for(const side of [1,-1]){
    const elbow=-9*beat+side*5,wing=-16*tip+side*13;
    c.beginPath();c.moveTo(6,0);
    c.quadraticCurveTo(3,elbow,-2,elbow);
    c.quadraticCurveTo(-6,elbow,-18,wing);
    c.quadraticCurveTo(-12,elbow+2,-7,elbow*.58);
    c.lineTo(-3,1);c.fill();
  }
  poly(c,[[-22,-4+tail],[-7,-2],[5,-3],[10,-2],[15,0],[8,1],[2,3],
    [-9,2],[-22,5+tail],[-13,.2]],'#081235');
  line(c,7,1,2,2.5,'#ffe7b1',.9);
}

function academy(c,{t,k,x,y,since}){
  // Candlelight, astrolabe and the two clock towers have separate rhythms.
  const windows=[[457,152,22],[518,214,50],[655,150,79],[831,118,30],[832,166,35],[583,216,19],[709,223,26]];
  windows.forEach(([u,v,r],i)=>{
    const near=Math.max(0,1-Math.abs(u-x*1000)/260);
    halo(c,u,v,r*(1+.45*k),.16+.1*sin(t*2.3+i*17)+k*(.1+.32*near));
  });
  for(const [u,v,r] of [[831,118,11],[458,152,6]]){
    const a=t*.33+x*k*3;
    line(c,u,v,u+sin(a)*r,v-cos(a)*r,'#49223a',1.8);
    line(c,u,v,u-cos(a*.23)*r*.75,v+sin(a*.23)*r*.75,'#49223a',2.2);
  }
  // A comet crosses the upper sky. Its tail evaporates in the direction of travel.
  const pass=fract(t/6.8+.07)*4.2;
  if(pass<1){
    const u=540-pass*335,v=pass*162-13,shine=sin(PI*pass);
    const trail=colors(c.createLinearGradient(u,v,u+154,v-77),'#fff7cb','#ffb35400');
    c.save();c.globalAlpha=shine;
    poly(c,[[u-1,v-1.6],[u+154,v-79],[u+1,v+1.6]],trail);
    glint(c,u,v,shine*8);c.restore();
  }
  const stars=random(812);
  for(let i=0;i<30;i++){
    const u=180+stars()*463,v=stars()*166;
    glint(c,u,v,(2+stars()*4)*(.5+.5*sin(t*(1+stars())+u))**3);
  }
  const travel=fract(t*.133+.085);
  for(let i=6;i>=0;i--){
    const a=travel-i*.037;
    if(a<0)continue;
    const u=1030-a*870,v=74+41*sin(a*T+i*.25)+i*12-26*cos(i*14)+k*42*(y-.5);
    const z=(i ? .35+.13*cos(i*11) : .7)+.28*k;
    c.save();c.globalAlpha=ease(0,.07,a)*ease(.84,.52,a)*ease(1,.95,travel);
    c.translate(u,v);c.rotate(.16*cos(a*T+i*.25));c.scale(-z,z);
    swallow(c,t*12+i*2.3);c.restore();
  }
  // One close bird breaks away from the flock as the visitor approaches.
  if(since<2.1){
    const a=since/2.1,z=.8+1.28*sin(a*PI);
    c.save();c.translate(1040-850*a,186-118*sin(a*PI*1.4)+77*a);
    c.scale(-z,z);c.rotate(.43*cos(a*PI*1.4)-.18);
    c.globalAlpha=ease(1,.58,a);
    swallow(c,15*t);c.restore();
  }
  glint(c,655,26,5+2*sin(t*2)+5*k);
  glint(c,831,16,(4+k*5)*(.5+.5*sin(t*2.8)));
  // A moving point traces a tilted brass orbit around the planetarium.
  const a=t*.85+x*3*k;
  c.save();c.translate(657,151);c.rotate(-.42+(y-.5)*k*.48);
  c.strokeStyle='rgba(255,223,137,'+(.45*k)+')';c.lineWidth=1.2;
  c.beginPath();c.ellipse(0,0,86,28,0,a-2.87,a);c.stroke();
  glint(c,cos(a)*86,sin(a)*28,5+5*k);c.restore();
}

// Moving caustics fall only on the blue back. Their ridges meet and
// separate as the sinusoidal wave fronts at the surface cross.
function caustics(c,p){
  const {t,x,k}=p;
  p.back??=new Path2D('M396 201 Q470 172 535 161 Q565 148 539 141 Q548 126 596 142 Q655 140 749 101 Q908 41 980 43 Q897 72 849 114 Q760 130 720 157 Q688 175 659 190 L576 239 Q481 231 396 201Z');
  c.save();c.clip(p.back);c.globalCompositeOperation='lighter';
  const left=mix(629+172*sin(t*.81),clamp(x*1000,459,884),k);
  c.strokeStyle=colors(c.createLinearGradient(left-169,0,left+169,0),'#55dcff00','#77faff','#36d8ff00');
  c.globalAlpha=.105+.28*k;c.lineCap='round';
  for(let row=0;row<11;row++){
    c.beginPath();
    for(let u=left-170;u<=left+170;u+=5){
      const v=202-(u-460)*.25+(row-5)*15;
      c.lineTo(u+13*sin(2*t+v*.041)+7*sin(t+u*.042),v+10*cos(u*.061+t*1.4)+7*cos(t*2.6+row*.85+u*.11));
    }
    c.lineWidth=1.8+1.05*sin(t*1.5+row);c.stroke();
  }
  c.restore();
}

function ocean(c,p){
  const {t,k,x,y}=p;
  caustics(c,p);
  // Refracted fan of sunlight just below the torn white surface.
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<9;i++){
    const u=600+32*i+17*sin(t*.74+i*9),w=7+13*(1+sin(i*5+t*.61));
    const v=mix(u+(i-7)*47,260+x*720+(i-5)*72,k*.48);
    const depth=221+66*sin(i*8+1.3*t)+k*91;
    const ray=colors(c.createLinearGradient(u,34,v,depth),'#baf8eb','#4cdfee00');
    c.globalAlpha=(.09+.08*k)*(.83+.17*sin(t+i));
    poly(c,[[u,35],[u+w,35],[v+w*2,depth],[v-w,depth]],ray);
  }
  c.restore();
  halo(c,675+100*sin(t*.52),49,64,.26+.2*k,'#97e8ff');
  // Gold air beads slip past either side of the back, never over the eye.
  const rand=random(16);
  for(let i=0;i<27;i++){
    const phase=fract(t*(.08+.1*rand())+rand());
    const u=(i%3?286+207*rand():891+rand()*111)+sin(phase*7+i)*14;
    const v=332-315*phase;
    const r=(1+rand()**3*7)*sin(PI*phase);
    c.beginPath();c.arc(u,v,r,0,T);
    c.strokeStyle='#afffff99';c.lineWidth=.95;c.stroke();
    point(c,u+.35*r,v-.55*r,.34*r,'#fffacb');
  }
  // A wake of distinct fish follows the pointer in a widening spiral.
  const lead=t*1.06;
  for(let i=17;i>=0;i--){
    const a=lead-.145*i;
    const u=621+273*sin(a)+27*sin(i*73),v=318+23*cos(a*1.9)+25*cos(i*21);
    const r=52+5*i;
    const dx=mix(u,clamp(x*1000,327,872)+r*sin(a*1.7),k);
    const dy=mix(v,clamp(y*400,95,327)+r*.52*cos(a*1.7)+19*cos(i*21),k);
    const angle=Math.atan2(mix(-44*sin(a*1.9),-r*.88*sin(a*1.7),k),mix(273*cos(a),r*1.7*cos(a*1.7),k));
    const z=(i===0?1.85:.84+.65*sin(i*3.65)**2)*(.97+k*.51);
    c.save();c.translate(dx,dy);c.rotate(angle);c.scale(-z,z);
    fry(c,8*t+i,true);c.restore();
  }
  glint(c,463,67,4+4*sin(t*2.4));
  glint(c,948,153,4+4*cos(t*2.4));
}

// A pinwheel of five lobes. The two faces of a leaf alternate as it rolls.
function leaf(c,twist){
  c.scale(1,.86*cos(twist));
  const face=cos(twist)>0;
  poly(c,[[0,2],[-7,6],[-5,2],[-12,-2],[-6,-2],[-9,-9],[-3,-6],[0,-15],
    [3,-6],[8,-10],[6,-3],[12,-3],[6,2],[8,6]],face?'#c54b11':'#eb8620','#772808',.67);
  line(c,0,6,0,-12,'#ffcc63',.95);
  for(const side of [-1,1])line(c,0,1,side*7,-5,'#ffb12f',.72);
}
function garden(c,p){
  const {t,k,x,y,since}=p;
  const rand=random(416);
  c.save();c.lineCap='round';
  // Each filament accelerates as it drops from the stone shell.
  for(let i=0;i<36;i++){
    const u=706+rand()*61,h=41-rand()*5;
    const a=fract(t*(1.26+rand()*.71)+rand()),v=279+h*a*a;
    line(c,u,v,u+.6*sin(t*3+i),Math.min(321,v+3+a*9),'#fff9cead',.65+rand()*1.6);
    point(c,u,321-6*Math.abs(sin(14*t+i)),rand()*1.6,'#fff8d2cd');
  }
  for(let i=0;i<8;i++){
    const u=697+rand()*80,a=fract(t*.86+i*.24);
    c.beginPath();c.ellipse(u,322+i*1.8,a*59,a*6.7,0,0,T);
    c.strokeStyle='rgba(255,253,201,'+(.85*(1-a))+')';c.lineWidth=1.55-a;c.stroke();
  }
  // Broken, horizontal highlights register to the reflections of the stairs.
  for(let i=0;i<86;i++){
    const v=322+rand()*77,u=[506,554,666,737,747,862,967][i%7]+rand()*50-25;
    const a=sin(v*4.6+i+t*(2+rand()*2));
    // Advance the same seeded sequence even as individual glints fade.
    const w=rand()*18*(1+a),width=1.15+1.25*rand();
    if(w<2)continue;
    const dx=6*sin(v+t*1.68);
    line(c,u+dx,v,u+w+dx,v+.72,'#ffe88fa6',width);
  }
  c.restore();
  halo(c,738,306,52,.16+k*.26,'#ffdf8d');
  const breeze=k*(x-.55)*117;
  for(let i=0;i<10;i++){
    const a=fract(t*(.103+rand()*.088)+i*.206);
    const u=(i%3?990:591)-a*(203+i*27)+55*sin(7*a+i*3)+breeze;
    const v=a*393-25-17*sin(10*a+i)+k*(y-.5)*52;
    const z=(i%4 ? .35+.45*rand() : 1.04+.38*rand())*(1+.24*k);
    c.save();c.globalAlpha=ease(0,.09,a)*ease(1,.83,a);
    c.translate(u,v);c.rotate(a*9+i+.42*sin(i+t*2.39));c.scale(z,z);
    leaf(c,a*19+i);c.restore();
  }
  // Catch a maple leaf on the pool beneath the cursor. On contact the
  // landing site locks, so the ripple stays behind even if the hand moves.
  if(since<3.1){
    const u=clamp(since/1.55),s=clamp((since-1.55)/1.55);
    if(u<1)p.landing=clamp(x*1000,345,930);
    const dx=mix(936,p.landing,u)+sin(u*T)*67,dy=22+326*u-51*sin(u*PI*2);
    c.save();c.globalAlpha=ease(1,.52,s);c.translate(dx,dy);
    if(s>0){
      c.strokeStyle='#fff0a4bb';c.lineWidth=2-s;
      for(const r of [s,s-.16,s-.3]){
        if(r>0){c.beginPath();c.ellipse(0,0,r*128,r*25,0,0,T);c.stroke()}
      }
    }
    c.translate(s*16,0);c.scale(2-.56*u,(2-.56*u)*(1-.56*ease(.91,1,u)));
    c.rotate(.7+u*T+.16*sin(6*s));leaf(c,2*T*u);c.restore();
  }
  // The sun travels between the actual windows of the pavilion.
  const west=mix(721+128*sin(t*.79),395+525*x,k);
  for(const u of [478,567,657,721,796,884]){
    const near=ease(80,0,Math.abs(west-u));
    halo(c,u,151,48,near*(.24+.29*k),'#ffcd72');
    glint(c,u,127,near*(5+6*k));
  }
}

// Isolate the printed gold once, at native resolution. A narrow moving
// reflection can now follow the bridle and armour without washing out the ink.
function goldLeaf(image){
  const mask=paper(630,420),m=mask.getContext('2d');
  m.drawImage(image,0,0,630,420);
  const pixels=m.getImageData(0,0,630,420),rgba=pixels.data;
  for(let i=0;i<rgba.length;i+=4){
    const r=rgba[i],g=rgba[i+1],b=rgba[i+2];
    const gilt=Math.min(ease(53,130,g),ease(.36,.59,g/(r+1)),ease(.69,.37,b/(g+1)));
    rgba[i]=255;rgba[i+1]=224;rgba[i+2]=128;rgba[i+3]=255*gilt;
  }
  m.putImageData(pixels,0,0);
  const strip=paper(630,420),s=strip.getContext('2d');
  return (c,u,k)=>{
    s.globalCompositeOperation='copy';s.drawImage(mask,0,0);
    s.globalCompositeOperation='source-in';
    const x=u*630;
    s.fillStyle=colors(s.createLinearGradient(x-92,192,x+57,246),'#ffad2900','#ffc54b77','#fffcc5','#ffce7788','#ffcf5c00');
    s.fillRect(0,0,630,420);
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.62+.35*k;
    c.drawImage(strip,0,0,600,400);c.restore();
  };
}

// Tapered silk strands with a travelling wave. The knot stays fixed, the
// free end gains amplitude, and separate thin strands shear in a crosswind.
function streamer(c,t,x,y,length,width,slope,wind,color){
  const path=[],edge=[];
  for(let i=0;i<=24;i++){
    const p=i/24,q=p**1.26;
    const a=x-p*length;
    const b=y+p*slope+q*width*(1.4*sin(6.1*p-t)+.36*sin(p*15-1.6*t)+wind);
    const fold=width*ease(0,.145,p)*(1-p)*(.74+.34*cos(p*5-t));
    path.push([a,b]);edge.unshift([a,b+fold]);
  }
  poly(c,path.concat(edge),color);
  if(width>=10){
    poly(c,path,null,'#52080887',.85);
    poly(c,edge,null,'#ff9b473d',.72);
  }
}

// The bowshot follows a ballistic arc behind the rider; each arrow turns
// along the tangent. Only the sky is visible past the cape and the spear.
function volley(c,elapsed){
  if(elapsed>2.1)return;
  c.save();
  poly(c,[[0,0],[600,0],[600,162],[550,155],[495,136],[431,97],[328,118],
    [301,71],[232,90],[177,94],[132,79],[68,45],[0,22]]);
  c.clip();
  const rand=random(24);
  for(let i=0;i<10;i++){
    const a=(elapsed-i*.065)*(.84+.29*rand());
    const len=15+24*rand(),alt=49+53*rand(),fall=120*rand(),opacity=.24+.35*rand();
    if(a<0||a>1)continue;
    const u=-23+658*a,v=101-4*a*(1-a)*alt+a*fall;
    c.save();c.translate(u,v);c.rotate(Math.atan2(4*alt*(2*a-1)+fall,658));
    c.globalAlpha=opacity;
    line(c,0,0,-len,0,'#331812',1);
    poly(c,[[0,-1.8],[6,0],[0,1.8]],'#21100c');
    poly(c,[[-len+6,0],[-len-1,2],[-len,0],[-len-1,-2]],'#321513');
    c.restore();
  }
  c.restore();
}

function muye(c,p){
  const {t,k,x,y}=p,wind=(y-.5)*k*2.4;
  volley(c,Math.min(p.since,(t+10.9)%12));
  // Streamers grow out of the real cape and crest, leaving the rider still.
  streamer(c,t*3.59,246,108,272,15,-64,wind,'#c31911dc');
  streamer(c,t*3.59+.54,236,114,245,10,-51,wind,'#7f0c0ad6');
  streamer(c,t*3.59+.62,239,111,245,6,-64,wind,'#f02a148c');
  streamer(c,t*5.26,308,72,91,5,-15,wind,'#211210');
  streamer(c,t*5.26+.4,309,74,78,4,-3,wind,'#38100ee6');
  for(const [u,v,len] of [[20,235,104],[544,269,84],[7,295,47],[506,304,39]]){
    streamer(c,t*4+u,u,v,-len,7,len*.2,wind,'#a4110cf0');
    streamer(c,t*4.1+u,u,v+5,-len*.82,5,len*.15,wind,'#451c12ac');
  }
  // Field wind carries grit and embers up from the charge.
  const rand=random(813);
  for(let i=0;i<108;i++){
    const d=rand(),a=fract(t*(.11+.21*d)+rand()),v=rand();
    const u=fract(v-a*(.43+d*.73))*600,ground=259+rand()*172;
    const h=ground-a*(108+rand()*289)+sin(a*7+i)*13+wind*17;
    const len=(.85+d*d*8.8)*(1+k*.45);
    c.save();c.globalAlpha=sin(a*PI)*(.64+.36*d);
    c.translate(u,h);c.rotate(.42+.32*sin(t*2+v*21));
    const ink=i%3===0?'#f1350a':i%7===0?'#351607':'#ffd068';
    poly(c,[[0,0],[len,-.65*d],[len*.62,1.24*d],[0,1.75*d]],ink);
    c.restore();
  }
  p.gold??=goldLeaf(p.image);
  p.gold(c,mix(1.57*fract(.19*t+.28)-.29,x+.07*sin(t*3),k),k);
  glint(c,578,40,(4+5*k)*(.5+.5*cos(t*3.7)));
  glint(c,416,221,(5+k*4)*(.5+.5*sin(t*3)));
  halo(c,300+86*sin(t),342,106,.06+.055*k);
}

export const scenes={academy,ocean,garden,muye};
