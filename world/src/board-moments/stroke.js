import {T,PI,abs,sin,cos,clamp,ease,mix,random,poly,point} from './draw.js';

// Measure the gesture at equal arc lengths so its curve can travel down the petals.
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
export function spine(d,style,t,w=0){
 const s=sin(t*PI);
 const x=t*d.len,y=d.len*(d.lean*s+d.bow*s*cos(PI*t)+style.arch[Math.min(t*99|0,99)]*style.flutter)+w*s;
 return [d.x+x*cos(d.a)-y*sin(d.a),d.y+x*sin(d.a)+y*cos(d.a)];
}

// Keep every bend in the visitor's line. One family of bristles rides each
// side of it, with a darker contact edge and occasional broken high points.
export function bristles(c,path,unit){
  const [x,y]=path[0];
  if(path.length===1){
    point(c,x,y,6.2*unit,'#132663');
    point(c,x-1,y-1,4.8*unit,'#224db8');
    point(c,x-2,y-2,1.5*unit,'#a9def3');
    return;
  }
  const length=[0];
  for(let i=1;i<path.length;i++)length.push(length[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
  const total=length.at(-1);
  const sides=path.map(([x,y,,pressure],i)=>{
    const a=path[Math.max(0,i-2)],b=path[Math.min(i+2,path.length-1)];
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),s=length[i]/(total||1);
    const velocity=Math.hypot(b[0]-a[0],b[1]-a[1])/Math.max(12,b[2]-a[2]);
    const load=pressure>0?.55+.96*pressure:1.07-.3*clamp(velocity*.59);
    const taper=.2+.8*ease(0,Math.min(total*.35,38),length[i]);
    const r=taper*(2.9+5.8*Math.sin(PI*(.13+.83*s))**.69+1.1*cos(length[i]*.042))*load*unit;
    return [x,y,-sin(angle)*r,cos(angle)*r];
  });
  c.save();c.lineCap='round';c.lineJoin='round';
  poly(c,path.map(([x,y])=>[x+1,y+2]),null,'#0e215f3a',6*unit);
  poly(c,path,null,'#142861',4*unit);
  // Load a few ridges of different widths. Stable seeds per bristle keep
  // the wet light fixed as extra pointer samples are appended to the line.
  const inks=['#071c51','#246eae','#21337a','#175198','#172671','#2354b1','#142653'];
  function filament(k,j){
    const rng=random(2419+j*837),ph=rng()*T;
    const pts=sides.map(([x,y,a,b],i)=>{
      const d=k+.069*sin(length[i]*.048+ph)+.046*(rng()-.5);
      return [x+a*d,y+b*d];
    });
    if(j%3===0&&pts.length>2){
      const [a,b]=pts[0],[u,v]=pts[1],w=Math.hypot(u-a,v-b)||1;
      const reach=(1+rng()*7)*unit;
      pts.unshift([a+(a-u)*reach/w,b+(b-v)*reach/w]);
    }
    return pts;
  }
  for(let j=0;j<=20;j++){
    c.globalAlpha=.84;
    poly(c,filament(.1*j-1,j),null,inks[Math.floor(.33*j)],(1.9+.57*sin(j*21))*unit);
  }
  for(const [j,k] of [-.95,-.76,-.34,.07,.32,.71,.92].entries()){
    const pts=filament(k,j+32);
    c.globalAlpha=.56;
    poly(c,pts,null,j===1||j===3?'#87cce2':'#5483d0',1.06*unit);
    c.setLineDash([2.3,3,j*5+9,j*3+7,1,24-j*2,6,j*3+11]);
    c.lineDashOffset=j*12;
    c.globalAlpha=j===1||j===4?.86:.57;
    poly(c,pts,null,j===1?'#fffce4':'#ade3f5',(.74+.3*cos(j*7))*unit);
    c.setLineDash([]);
  }
  c.restore();
}

// A release can be a tap, an open curve or a loop. The centre is always
// the pen's last coordinate, including when a bloom crosses the page edge.
export function flowerPlan(path,w,h){
  const [x,y]=path.at(-1),actual=measured(path);
  const style=actual||{arch:new Float32Array(100),flutter:0,rotation:0,spread:1,tempo:1,bend:0,speed:0,total:0};
  const seed=Math.round(109*x+71*y+19*style.total+380*style.bend);
  const rng=random(seed>>>0),r=(a,b)=>mix(a,b,rng());
  const unit=clamp(Math.min(w,h)/800,.54,1.18);
  const radius=Math.min(w*.238,h*.229,unit*(82+65*ease(0,445,style.total)+r(-4,8)));
  const count=clamp(Math.round(7+11*style.bend+.004*style.total+r(-.48,.82)),7,11);
  const start=style.rotation-1.98+r(-.3,.3);
  style.flutter=.61;
  const dabs=[];
  let begin=.38;
  // Paint opposing lobes in pairs, then fold two shorter strokes over them.
  const n=count-2;
  for(let j=0;j<count;j++){
    const inner=j>=n,idx=inner?(j-n)*n/2+.68:(j>>1)+(j%2)*Math.ceil(n/2);
    const theta=start+T*idx/n+r(-.162,.162);
    const a=Math.atan2(.84*sin(theta)+.08*cos(theta),cos(theta));
    const len=(inner?r(162,219):r(301,375))*(1-.14*abs(sin(theta)));
    const duration=style.tempo*(j<2?.43:inner?.237:.314)*r(.91,1.07);
    dabs.push({x:9*cos(theta),y:7*sin(theta),a,len,
      radius:(inner?92:clamp(666/n+58,115,187))*style.spread*r(.91,1.08),
      shade:r(-.115,.158)+(inner?.015:0),key:r(3,72),lean:r(-.09,.118),bow:r(-.048,.048),begin,duration});
    begin+=duration;
  }
  // Place a few folded green dabs by arc length. Interpolate within a
  // segment so a fast straight swipe works as well as a slow curve.
  const sprigs=[];
  if(style.total>=106){
    const places=[r(.16,.27),r(.39,.48),r(.61,.68)];
    let l=0,j=0;
    for(let i=1;i<path.length&&j<places.length;i++){
      const [ax,ay]=path[i-1],dx=path[i][0]-ax,dy=path[i][1]-ay;
      const len=Math.hypot(dx,dy);
      while(j<places.length&&l+len>=style.total*places[j]){
        const f=(style.total*places[j]-l)/(len||1),k=j++;
        const px=ax+f*dx,py=ay+f*dy;
        if(Math.hypot(px-x,py-y)<radius*.81)continue;
        const reach=Math.min(radius*r(.31,.445),style.total*.27);
        const angle=Math.atan2(dy,dx),side=k===1?-1:1;
        const leaf=(turn,length,begin)=>{
          sprigs.push({x:px,y:py,a:angle+turn,leaf:true,len:135,scale:length/135,
            radius:r(16,25),lean:r(-.104,.128),bow:r(-.059,.075),key:r(1,73),
            shade:r(-.07,.123),begin,duration:r(.265,.401)});
        };
        leaf(side*r(.59,1.21),reach,.055+.16*k);
        if(!k&&reach>37)leaf(-side*r(.52,.98),reach*.57,.173);
      }
      l+=len;
    }
  }
  return {x,y,seed,style,dabs,sprigs,radius,unit,end:begin};
}
