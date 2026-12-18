import {T,PI,abs,sin,cos,pow,clamp,ease,mix,random,poly,point} from './draw.js';

// Sample signed curvature at equal arc lengths. Direction turns the bloom,
// drawing speed affects its spread, the bend travels down each petal.
export function measured(pts){
 if(pts.length<2)return;
 const length=[0];
 for(let i=1;i<pts.length;i++)length.push(length.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 const total=length.at(-1),[x,y,t0]=pts[0],[X,Y,t1]=pts.at(-1);
 if(total<16)return;
 let vx=X-x,vy=Y-y;
 const chord=Math.hypot(vx,vy);
 if(chord<total*.2){
   const p=pts.find((q,i)=>length[i]>.37*total);
   vx=p[0]-x;vy=p[1]-y;
 }
 const angle=Math.atan2(vy,vx),ux=cos(angle),uy=sin(angle);
 const samples=new Float32Array(100),speed=total/(Math.max(66,t1-t0)+12);
 let k=1;
 for(let j=0;j<100;j++){
   const q=j/99,amount=total*q;
   while(k<pts.length-1&&length[k]<amount)k++;
   const f=clamp((amount-length[k-1])/Math.max(.001,length[k]-length[k-1]));
   const u=mix(pts[k-1][0],pts[k][0],f)-x,v=mix(pts[k-1][1],pts[k][1],f)-y;
   samples[j]=(.186+.049*ease(.15,.32,chord/total))*Math.tanh(5.75*(ux*v-uy*u)/total)*ease(.0,.16,q)*ease(1,.77,q);
 }
 for(let m=0;m<4;m++)for(let j=1;j<99;j++)samples[j]=(samples[j-1]+2*samples[j]+samples[j+1])*.25;
 const bend=samples.reduce((a,s)=>a+abs(s),0)/samples.length;
 return {arch:samples,flutter:1,rotation:angle+1.98,spread:clamp(1.114-.103*speed+.113*bend,.806,1.19),
  tempo:clamp(1.105-.09*speed,.805,1.1),bend,total,speed,angle,chord};
}
export function bristles(c,path){
 if(path.length<1)return;
 const rng=random(2419);
 const tip=path.at(-1);
 c.save();
 c.lineCap='round';c.lineJoin='round';
 if(path.length<2){point(c,tip[0],tip[1],13,'#1a3092');c.restore();return}
 const lengths=path.map((v,i)=>{
   const before=path[Math.max(0,i-2)],after=path[Math.min(i+2,path.length-1)];
   const a=Math.atan2(after[1]-before[1],after[0]-before[0]),f=i/(path.length-1);
   const w=24*pow(.089+.766*sin(f*PI)+.29*f,.75)*(.82+.188*sin(f*6.5));
   return [-sin(a)*w,cos(a)*w]
 });
 for(let j=0;j<34;j++){
   const k=(j-17)/17,fr=rng(),ph=rng()*T;
   const pts=path.map(([x,y],i)=>{
    const d=k+.036*sin(i*.28+ph)+.012*rng();
    return [x+lengths[i][0]*d,y+lengths[i][1]*d];
   });
   const shade=j%11===0?'#99c6f0':j%7===0?'#3976db':fr>.64?'#184e9a':fr>.22?'#182991':'#1a2063';
   c.globalAlpha=.72+.26*fr;poly(c,pts,null,shade,1.12+2.8*rng())
 }
 c.restore();
}
export function spine(d,style,t,w=0){
 const s=sin(t*PI);
 const x=t*d.len,y=d.len*(d.lean*s+d.bow*s*cos(PI*t)+style.arch[Math.min(t*99|0,99)]*style.flutter)+w*s;
 return [d.x+x*cos(d.a)-y*sin(d.a),d.y+x*sin(d.a)+y*cos(d.a)];
}
export function compass(c,art,t,X,Y,above,instrument){
 let v=ease(-.3,.43,t)*ease(2.95,1.66,t);
 if(v<=0)return;
 const w=ease(-.14,1.19,t)*T;
 const at=(a,t=1)=>[X+380*t*cos(a),Y+(309*sin(a)+32*cos(a))*t];
 if(!above){
  c.save();c.globalAlpha=v*.76;
  for(let j=0;j<3;j++){
   c.lineWidth=2;c.setLineDash(j===1?[13,5,2,5]:j===2?[33,18]:[]);
   const pts=[];for(let s=0;s<=w;s+=.044){
     const a=s+1.124;
     pts.push(at(a,(j===0?1:j===1?.97:.39)+.012*cos(a*8.3+.1)+.003*cos(a*21)));
   }
   poly(c,pts,null,['#bf5225','#dd9149','#c35c20'][j],j?.94:1.69);
  }
  c.setLineDash([12,6,1,7]);
  for(const [i,d] of art.dabs.entries()){
   const step=ease(.55+.063*i,.87+.063*i,t);
   if(!step)continue;
   const pt=spine(d,art.style,.92);for(const k of [-.73,.74]){
    const line=Array.from({length:28},(_,j)=>spine(d,art.style,j/27*step,k*d.radius));
    poly(c,line,null,'#a44514',1.52);
   }
   point(c,pt[0],pt[1],3.5,'#b64816');
  }
  c.restore();
 }else{
  const r=ease(1.14,1.94,t),angle=w+1.124,pt=at(angle,1+.012*cos(angle*8.3+.1)+.003*cos(angle*21));
  const x=mix(pt[0],-116,r),y=mix(pt[1],616,r);
  instrument(c,true,x,y,-.94+.16*sin(w+.3)-.37*r,2.26,v,r);
 }
}
export function brushTip(c,art,t,instrument){
 const list=art.dabs;
 let idx=list.findLastIndex(d=>d.begin<=t);
 if(idx<0)return;
 const d=list[idx],first=d.begin,life=d.duration,step=(t-first)/life;
 const idle=idx===list.length-1;
 const lift=ease(.72,1,step);
 const dist=.012+.932*ease(0,.735,step);
 const start=spine(d,art.style,dist);
 let [x,y]=start;
 const next=list[idx+1]||d,[nx,ny]=spine(next,art.style,.012);
 x=mix(x,nx,lift)+24*sin(lift*PI);
 y=mix(y,ny,lift)-40*sin(lift*PI);
 const done=list.at(-1).begin+life,toCenter=ease(.0,.23,t-done);
 if(idle&&step>1){
   const z=t-done,move=5*z+sin(11*z);
   x+=toCenter*62*cos(move);y+=toCenter*56*sin(move);
   const exit=ease(.56,1.36,z);
   x=mix(x,1488,exit);y=mix(y,171,exit);
 }
 const u=(.69+.125*cos(t*2.4)+.157*lift+.17*sin(t));
 const opacity=ease(-.1,.18,t);instrument(c,false,x,y,u,2.57,opacity,Math.max(sin(PI*lift),ease(.56,1.22,t-done)));
}
