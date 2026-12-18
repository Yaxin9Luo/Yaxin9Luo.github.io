// A barn swallow seen in a bank. Each sample has an anatomical attachment,
// span coordinate and feather colour. The two wing joints, primaries and
// independent tail streamers articulate in the vertex shader.
export const COUNT=8420;
export function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

export function swallow(){
  const rand=random(29571);
  const points=new Float32Array(COUNT*4),pigment=new Float32Array(COUNT*4);
  let index=0;
  const indigo=[.021,.058,.232],blue=[.061,.171,.612],cobalt=[.128,.349,.88];
  const sky=[.5,.735,.94],pearl=[1.,.97,.89],rust=[.886,.247,.082],black=[.01,.02,.067];
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  function add(x,y,part,t,colour,w=1){
    const gain=.81+.31*rand();
    points.set([x,y,part,t],index*4);
    pigment.set([colour[0]*gain,colour[1]*gain,colour[2]*gain,w],index*4);
    index++;
  }
  function curve([x0,y0,x1,y1,x2,y2,x3,y3],t){
    const l=1-t,a=l*l*l,b=3*l*l*t,c=3*l*t*t,d=t*t*t;
    return [x0*a+x1*b+x2*c+x3*d,y0*a+y1*b+y2*c+y3*d];
  }
  // Place paint by area, so the narrow tips don't become solid blobs.
  function strip(n,outer,inner,part,colour,w=1,limit=90){
    for(let j=0;j<n;){
      const t=rand(),q=rand(),a=curve(outer,t),b=curve(inner,t);
      if(Math.hypot(a[0]-b[0],a[1]-b[1])<rand()*limit)continue;
      const x=a[0]*(1-q)+b[0]*q,y=a[1]*(1-q)+b[1]*q;
      add(x,y,part,t,colour(t,q),w);j++;
    }
  }
  // Far and near streamers. Each bows independently in the slipstream.
  strip(435,[-54,1,-126,10,-167,-31,-240,-39],[-73,16,-158,8,-168,-26,-240,-39],
    3,(t,q)=>q<.29?blue:indigo,.9,24);
  strip(510,[-74,6,-118,12,-137,50,-230,62],[-57,24,-113,27,-151,60,-230,62],
    4,(t,q)=>q>.56?indigo:blue,.95,26);
  strip(305,[-49,0,-78,4,-99,11,-139,1],[-64,25,-87,27,-102,29,-130,42],
    0,(t,q)=>t>.84&&q>.26&&q<.68?sky:indigo,1.,45);

  function wing(side,n,outer,inner){
    strip(n,outer,inner,side,(t,q)=>{
      // Long primary barbs give way to fine, scalloped coverts at the elbow.
      const band=.5+.5*Math.cos(49*q+10*t+1.7*Math.sin(14*t));
      const patch=.5+.5*Math.sin(t*20+Math.sin(q*6)*1.4+band*.78);
      if(q<.08)return mix(indigo,cobalt,.6*(1-t));
      if(t>.51&&band>.87&&q>.24)return mix(blue,sky,.52);
      if(t<.66&&patch>.87&&band>.48)return mix(cobalt,sky,.52);
      if(q>.89)return indigo;
      return mix(indigo,t>.74?blue:cobalt,.08+band*.38+patch*.32);
    });
    // Separated feather tips on the trailing edge, in the same wing space.
    for(let f=0;f<7;f++){
      const u=f/6,offset=side===1?-1:1;
      const a=curve(inner,.055+.54*u),b=curve(inner,.16+.67*u);
      const end=[b[0]-10-8*u,b[1]+offset*(2+3*u)];
      const t0=(.05+.56*u),t1=(.19+.64*u);
      for(let i=0;i<47;i++){
        const t=rand(),across=rand(),bow=4*Math.sin(t*Math.PI);
        add(a[0]+(end[0]-a[0])*t-bow*across,a[1]+(end[1]-a[1])*t+offset*bow*(across-.7),
          side,t0+(t1-t0)*t,across<.14?sky:mix(indigo,blue,u),.74);
      }
    }
  }
  wing(1,1990,[23,-12,33,-84,-24,-118,-130,-139],[-42,-3,-53,-64,-81,-102,-130,-139]);
  // Tapered body. The creamy belly is a continuous stroke joining the bib.
  strip(1080,[-96,11,-24,-15,18,-19,71,-18],[-96,16,-21,23,17,33,71,2],
    0,(t,q)=>q<.33?indigo:q<.47?mix(blue,cobalt,t):q<.68?sky:q<.92?pearl:blue,1,48);
  strip(335,[28,-11,61,-22,69,-12,82,-13],[22,19,61,25,71,-1,82,-13],
    0,(t,q)=>q<.67?indigo:rust,1.,44);
  wing(2,2280,[18,0,10,55,-64,86,-157,92],[-42,-9,-61,31,-94,73,-157,92]);

  // The small, high-contrast landmarks are assembled last.
  function patch(n,cx,cy,rx,ry,tilt,tint,scale){
    for(let i=0;i<n;i++){
      const a=rand()*2*Math.PI,r=Math.sqrt(rand());
      const x=rx*r*Math.cos(a);
      add(cx+x,cy+ry*r*Math.sin(a)+x*tilt,0,0,tint,scale);
    }
  }
  patch(348,61,-12,26,17,-.05,indigo,.93);
  patch(118,68,-2,14,6,-.27,rust,.75);
  patch(70,79,-18,6.8,4,.59,rust,.66);
  strip(94,[78,-15,89,-14,103,-13,110,-12],[75,-5,85,-6,98,-10,110,-12],
    0,()=>black,.69,14);
  patch(33,70,-15,4.5,4.3,0,black,.79);
  patch(8,71,-16,1.3,1.1,0,pearl,.44);
  // Individuals that never settle into the silhouette.
  while(index<COUNT){
    const side=rand(),angle=(rand()-.5)*3.1;
    const reach=.12+rand()*.92;
    add(-66-190*reach*Math.cos(angle),-25+reach*110*Math.sin(angle),5,side,
      side<.043?rust:side<.41?cobalt:indigo,side<.172?2.25:1.10);
  }
  return {points,pigment};
}

// Distribute samples over the actual strokes, retaining both the source
// pigment and the time the pen first crossed this part of the lettering.
export function samples(target){
  const {N,lang}=target,{buffers:b,pw,ph,when}=N;
  const rand=random(lang==='en'?334:991);
  const pos=new Float32Array(COUNT*4),rgb=new Float32Array(COUNT*4);
  for(let i=0;i<COUNT;i++){
    let k;
    do k=(rand()*b.HT.length)|0;while(b.HT[k]<.054);
    const u=(k%pw+.5)/pw,v=(Math.floor(k/pw)+.5)/ph;
    pos.set([u,v,when[k],b.HT[k]],i*4);
    rgb.set([b.CR[k],b.CG[k],b.CB[k],b.SP[k]],i*4);
  }
  return {pos,rgb};
}
