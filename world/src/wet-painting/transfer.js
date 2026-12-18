// A moving contact line and two finite charges per bundle. The leading edge
// picks up pigment. The belly carries some into the next colour. Each cell
// stores pigment * volume in RGB and volume in channel 3.
export function pigmentTool(W,H,film,height,base,tooth,dirty,journal){
  const {smooth,clamp,vnoise}=PaintSim.util;
  const noise=(s,b)=>vnoise(s,b)-.5;
  const L=64,tip=new Float32Array(4*L),belly=new Float32Array(4*L);
  const quick=new Float32Array(L),slow=new Float32Array(L);
  // Scratch space for one swept strip, including the wider patch at lift-off.
  const maxRadius=128*.74*W/1100,capacity=Math.ceil(3*maxRadius+8)**2;
  const index=new Int32Array(capacity),lane=new Float32Array(capacity);
  const flow=new Float32Array(capacity),split=new Float32Array(capacity);
  const rise=new Float32Array(capacity);
  let distance,seed,last,used,remaining,loaded;
  function begin(){
    journal.begin();tip.fill(0);belly.fill(0);
    last=null;distance=0;remaining=0;loaded=false;
  }
  function pickup(k,j,f,amount,fast){
    const q=4*k,a=j*4;
    if(amount<=0)return;
    journal.record(k);height[k]-=amount;
    for(let c=0;c<4;c++){
      const volume=c===3?amount:amount*film[q+c];
      const left=volume*(1-f),right=volume*f;
      tip[a+c]+=left*fast;tip[a+4+c]+=right*fast;
      belly[a+c]+=left*(1-fast);belly[a+4+c]+=right*(1-fast);
    }
  }
  // A loaded brush takes one extra charge in the colour it first touches.
  // Keep separate streaks from the two sides of that patch. A bare ground
  // cannot load the brush. At zero body the tool only moves existing paint.
  function loadColour(r,body){
    let volume=0,red=0,green=0,blue=0;
    for(let a=0;a<4*L;a+=4){
      volume+=tip[a+3]+belly[a+3];
      red+=tip[a]+belly[a];green+=tip[a+1]+belly[a+1];blue+=tip[a+2]+belly[a+2];
    }
    const unit=1.64*r*r/L;
    if(volume<.054*r*r)return;
    loaded=true;
    const average=[red/volume,green/volume,blue/volume];
    const charge=Math.min(1,.62+volume/(1.02*r*r))*body;
    const white=[238,244,247];
    for(let j=0;j<L;j++){
      const a=j*4,depth=tip[a+3]+belly[a+3],coverage=depth/(depth+.47*unit);
      const v=j/(L-1),tuft=noise(seed,v*7);
      const bristle=noise(v*29,seed);
      const band=noise(1.14+seed,8.5*v);
      const stripe=smooth((tuft+.49*bristle+.21*band-.22)*5.5);
      const light=Math.exp(-((v-.244-.09*band)**2)*414);
      const mass=charge*unit*(36+21*tuft+10*bristle)*(.61+.39*coverage)*(.41+.59*smooth(7*v*(1-v)));
      for(let c=0;c<3;c++){
        const tint=average[c]+coverage*((tip[a+c]+belly[a+c])/(depth+.0001)-average[c]);
        const tone=clamp(tint*(1.125+.54*band+.33*tuft+.12*bristle),0,255);
        belly[a+c]+=mass*(tone+(white[c]-tone)*(.43*stripe+.37*light));
      }
      belly[a+3]+=mass;
    }
  }
  function diffuse(cells,rate){
    // Work in alternating pairs. Only neighbouring bundles can trade paint.
    for(let parity=0;parity<2;parity++){
      for(let a=parity*4;a<4*(L-1);a+=8)for(let j=a;j<a+4;j++){
        const flux=(cells[j]-cells[j+4])*rate;
        cells[j]-=flux;cells[j+4]+=flux;
      }
    }
  }
  function contact(k,v,weight,mix,peel){
    const i=used++,j=v|0,f=v-j;
    lane[i]=v;index[i]=k;flow[i]=weight;split[i]=mix;rise[i]=peel;
    const a=weight*mix,b=weight*(1-mix);
    quick[j]+=a*(1-f);quick[j+1]+=a*f;
    slow[j]+=b*(1-f);slow[j+1]+=b*f;
  }
  function rate(field,scale,limit){
    for(let j=0;j<L;j++){
      const w=field[j];
      field[j]=w>0?Math.min(limit,1-Math.exp(-scale*w))/w:0;
    }
  }
  function discharge(body,scrape,from,to){
    for(let i=0;i<used;i++){
      const k=index[i],q=k*4,v=lane[i],j=v|0,f=v-j,a=4*j;
      let w=flow[i];
      if(to<1||from>0){
        const start=rise[i]*.68;
        w*=smooth((to-start)/.32)-smooth((from-start)/.32);
        if(w<=0)continue;
      }
      const t=w*split[i],b=w-t;
      const t0=t*(1-f)*quick[j],t1=t*f*quick[j+1];
      const b0=b*(1-f)*slow[j],b1=b*f*slow[j+1];
      const volume=t0*tip[a+3]+t1*tip[a+7]+b0*belly[a+3]+b1*belly[a+7];
      if(volume<.000001)continue;
      // Thin remnants show through. A thick deposit mostly hides what lies
      // under it. The surface colour is distinct from the unlit paper.
      journal.record(k);
      const retain=height[k]*(scrape?.25:.64-body*.36);
      for(let c=0;c<3;c++){
        const n=a+c;
        const ink=t0*tip[n]+t1*tip[n+4]+b0*belly[n]+b1*belly[n+4];
        film[q+c]=(ink+retain*film[q+c])/(volume+retain);
      }
      height[k]+=volume;
    }
  }
  // Yield only where the slope overcomes the paste's resistance. This
  // spreads a high crest onto its own shoulders, leaving low brushwork set.
  function exchange(a,b,yieldStress){
    if(height[a]===base[a]||height[b]===base[b])return;
    if(height[a]<height[b]){const tmp=a;a=b;b=tmp}
    const extra=height[a]-height[b]-yieldStress;
    if(extra<=0)return;
    journal.record(a);journal.record(b);
    const flux=extra*.169;
    height[a]-=flux;height[b]+=flux;
    const alpha=flux/height[b];
    for(let i=4*a,j=4*b,c=0;c<3;c++)film[j+c]+=(film[i+c]-film[j+c])*alpha;
  }
  function settle(body){
    const resistance=.036+body*.092;
    for(let i=0;i<used;i++){
      const k=index[i];
      if(k%W<W-1)exchange(k,k+1,resistance);
      if(k<W*(H-1))exchange(k,k+W,resistance);
    }
  }
  const debitFast=new Float32Array(L),debitSlow=new Float32Array(L);
  function transfer(radius,body,scrape,lift){
    debitFast.set(quick);debitSlow.set(slow);
    const unit=L/(radius*radius*1.7);
    rate(quick,unit*(scrape?.18:3.95-1.5*body),lift?.96:.56);
    rate(slow,unit*(scrape?.12:1.08-.96*body),lift?.66:.37);
    if(lift)return;
    discharge(body,scrape,0,1);
    if(!scrape)settle(body);
    for(let j=0;j<L;j++){
      const a=1-quick[j]*debitFast[j],b=1-slow[j]*debitSlow[j];
      for(let c=j*4;c<j*4+4;c++){tip[c]*=a;belly[c]*=b}
    }
  }
  function sweep(x,y,dx,dy,step,r,body,scrape,force,lift=false){
    const first=!last;
    let turn=0;
    if(first)seed=97+vnoise(x/18,y/18)*234;
    else if(!lift){
      const dot=dx*last.dx+dy*last.dy;
      if(dot<-.62){
        // Reversing the handle does not exchange its two physical corners.
        for(const cells of [tip,belly])for(let j=0;j<L/2;j++)for(let c=0;c<4;c++){
          const a=j*4+c,b=(L-1-j)*4+c,z=cells[a];
          cells[a]=cells[b];cells[b]=z;
        }
      }else{
        const follow=1-Math.exp(-step/(r*.22));
        dx=last.dx+(dx-last.dx)*follow;dy=last.dy+(dy-last.dy)*follow;
        const norm=Math.hypot(dx,dy);dx/=norm;dy/=norm;
        turn=clamp((last.dx*dy-last.dy*dx)*r/step,-1.25,1.25);
      }
    }
    distance+=step;
    last={x,y,dx,dy,r,body,scrape,force};
    journal.position(x,y,dx,dy,distance,r);
    const widening=.64+.128*smooth(distance/(r*.82))+.33*noise(distance/(r*1.15),seed)+.073*noise(distance/41,seed+3);
    const spread=.16+.84*force;
    const span=r*(scrape?.82:widening-.066*Math.abs(turn))*spread;
    last.span=span;
    const kernel=Math.max(4.25,r*.131*(.43+.57*spread));
    const tipLine=(scrape?.073:.164)*r*spread,backLine=-r*(scrape?.063:.113)*spread;
    const forward=lift?1.36*r:tipLine+kernel;
    const back=first?-r*.76:backLine-kernel;
    // Project the narrow contact strip into page coordinates. The moving
    // bead needs a slightly wider dirty rectangle than the physical sweep.
    const lo=back-r*spread*(scrape?.38:.54),hi=forward+r*spread*(scrape?.38:.034);
    const cross=span*1.16;
    const x0=Math.max(0,Math.floor(x+Math.min(dx*lo,dx*hi)-Math.abs(dy)*cross));
    const x1=Math.min(W-1,Math.ceil(x+Math.max(dx*lo,dx*hi)+Math.abs(dy)*cross));
    const y0=Math.max(0,Math.floor(y+Math.min(dy*lo,dy*hi)-Math.abs(dx)*cross));
    const y1=Math.min(H-1,Math.ceil(y+Math.max(dy*lo,dy*hi)+Math.abs(dx)*cross));
    used=0;quick.fill(0);slow.fill(0);
    if(x0>x1||y0>y1)return;

    for(let Y=y0;Y<=y1;Y++)for(let X=x0,k=Y*W+x0;X<=x1;X++,k++){
      const ux=X-x,uy=Y-y,b=uy*dx-ux*dy;
      const h=b/span;
      if(Math.abs(h)>1.16)continue;
      const z=ux*dx+uy*dy;
      const curve=scrape?.32*h:.17*h-.24*h*h;
      const a=z-r*spread*curve;
      if(a>forward||a<back)continue;
      const s=(distance+z),t=s/53+seed;
      const bunch=noise(t*.72,b/17+seed);
      const drag=noise(s/24+seed,b/5.7+.8*bunch);
      const fiber=b+3.8*bunch+1.8*drag;
      const hairs=noise(s/32+seed*2,fiber*.58);
      const u=h+.115*bunch+.092*drag+.028*hairs;
      const side=Math.abs(u);
      if(side>1.04)continue;
      const v=clamp(((u+.056*bunch+.036*drag)*.459+.5)*(L-1),0,L-1.0001);
      const j=v|0;
      const edge=smooth((1.013-side)*11);
      const sweepSize=step*clamp(1-turn*b/r,.24,1.85);
      if(!lift&&height[k]>.00001){
        const front=(a-tipLine)/kernel;
        let take=0;
        if(first){
          take=smooth((a/(r*spread)+.63-.24*u*u+.16*drag)*5)*smooth((1-front)*.69);
        }else if(Math.abs(front)<1){
          take=1-Math.exp(-.94*(1-front*front)**2*sweepSize/kernel*(scrape?9:3.66));
        }
        if(take>0){
          const contact=scrape?1:clamp(.97+drag*.34+bunch*.4+hairs*.23+tooth[k]*.085,.33,1);
          // A blade bridges the hollows of the weave. Stained fibres remain
          // under the straight cut and will colour the next pass very lightly.
          const stain=scrape?.009+.037*smooth(.45-tooth[k]*1.31+.46*hairs):0;
          const amt=Math.max(0,height[k]-stain)*take*edge*contact*(first&&!scrape?.75:1)*(.29+.71*force);
          const fast=clamp(.65-.41*body+.39*bunch+.31*hairs,.12,.85);
          pickup(k,j,v-j,amt,fast);
        }
      }
      const distanceToBack=(a-backLine)/kernel;
      if(!lift&&Math.abs(distanceToBack)>=1)continue;
      const fleck=noise(s/3.7+seed,b/2.7);
      const cut=tooth[k]*.07+fleck*.07;
      const pressure=.86+.13*u+.95*bunch+.48*drag+.29*hairs+cut;
      const charge=(tip[4*j+3]+belly[4*j+3])*L/(1.68*r*r);
      const coat=.23*smooth(.43*charge)*smooth(1.12-1.61*u*u)*smooth(.81+bunch);
      const dry=coat+(1-coat)*smooth((pressure-.803+.38*Math.min(1,charge*.47)-side*side*.33)*4.65);
      let start=0,stop=0,tipFold=0;
      if(lift){
        const end=r*(.43+.57*spread)*((scrape?.24:.64)+.18*body-.41*u*u+.24*u+.39*bunch+.155*drag+.07*fleck);
        const gap=end-a;
        if(gap<0||distanceToBack<=-1)continue;
        stop=smooth(gap/(1.1+1.4*(1+drag)))*smooth(.5+.55*distanceToBack);
        const roll=(gap-4-1.4*drag)/(2.26+.84*body);
        tipFold=Math.exp(-roll*roll)*(2.4+2.1*body)*smooth(1.44-1.4*side);
        start=clamp((a-backLine)/(Math.max(r*.23,end-backLine)),0,1);
      }
      // A flat loaded face, a rolled bank, and ridges where fresh oil has
      // folded over old oil. Break the edge where the last hairs run dry.
      const bank=(.86-u)*span-1.85*drag;
      const curl=bank/(bank<0?1.67:4.72);
      const rim=Math.exp(-curl*curl)*smooth(.74+bunch+.42*drag);
      const plane=noise(t+.13*drag+.004*b,fiber/17+.43*bunch);
      const knife=noise(t*1.23-.84+.005*b+.16*drag,b/26+.22*bunch);
      const chip=knife+.14*plane+.047*drag;
      const ledge=Math.exp(-(chip*chip)*178)*smooth(.53+drag-.41*bunch);
      const slope=smooth(chip*12+.5);
      const fold=Math.exp(-((plane-.11)**2)*113)*smooth(.61+bunch-.39*drag);
      const clump=(.69+.39*slope+.29*drag+.072*hairs+.22*plane+.13*bunch+cut)*dry;
      const face=.7+.3*smooth(1-2*knife);
      let w=clump*face+(.47+.73*body)*(3.44*rim+1.07*fold*dry+1.57*ledge*dry+tipFold);
      if(scrape){
        const scratches=smooth(3.6*hairs+.41)*smooth(.63+bunch+drag);
        w=lift?tipFold*2.9+.24:rim*4.75+.16*scratches+.008;
      }
      const contactWidth=lift?stop:.9375*(1-distanceToBack*distanceToBack)**2*sweepSize/kernel;
      const weight=w*edge*contactWidth*(.12+.88*force);
      if(weight<=0)continue;
      const mix=.16+.68*smooth(.47+1.22*plane+.28*hairs+.49*bunch);
      contact(k,v,weight,mix,start);
    }
    if(!lift){
      if(!loaded&&!scrape&&body>0)loadColour(r,body);
      const exchange=Math.min(.3,step/r*(3.73-1.5*body));
      diffuse(tip,exchange*.83);diffuse(belly,exchange*.23);
    }
    transfer(r,body,scrape,lift);
    const border=Math.ceil(.19*r)+2;
    dirty(x0-border,y0-border,x1+border,y1+border);
  }
  // Fixed spatial samples make transfer independent of pointer event cadence.
  function drag(x0,y0,x1,y1,r,body,scrape,pressure=1){
    const length=Math.hypot(x1-x0,y1-y0);
    if(length<.001)return;
    const u=(x1-x0)/length,v=(y1-y0)/length;
    const spacing=Math.max(1.75,Math.min(8.5,r*.062));
    const to=clamp(pressure,.02,1),from=last?.force??to;
    for(;remaining<=length;remaining+=spacing){
      const force=from+(to-from)*remaining/length;
      sweep(x0+u*remaining,y0+v*remaining,u,v,last?spacing:0,r,body,scrape,force);
    }
    remaining-=length;
  }
  function finish(){
    if(!last)return;
    const {x,y,dx,dy,r,body,scrape,force}=last;
    sweep(x,y,dx,dy,0,r,body,scrape,force,true);
    const frames=scrape?1:Math.round(5+7*body);
    let phase=0;
    return (to=Math.min(1,phase+1/frames))=>{
      discharge(body,scrape,phase,to);
      phase=last.peel=to;
      if(!scrape)settle(body);
      const reach=Math.ceil(r*1.45);
      dirty(Math.floor(x-reach),Math.floor(y-reach),Math.ceil(x+reach),Math.ceil(y+reach));
      if(phase>=1)last=null;
      return phase<1;
    };
  }
  // The leading bead is still on the tool. Include it while exposing the
  // surface and then put the underlying pixels back. Only discharge() leaves
  // material behind, irrespective of how often a frame is displayed.
  const saved=new Float32Array(Math.ceil(2.45*maxRadius+5)**2*5);
  let size=0;
  function front(){
    if(!last)return;
    const {x,y,dx,dy,r,span,body,scrape,force,peel=0}=last;
    const grip=(1-smooth(peel*1.36))*force;
    if(grip<.01)return;
    const spread=.16+.84*force;
    const back=r*(.21+(scrape?.32:.41)*spread),ahead=r*(scrape?.62:.45);
    const x0=Math.max(0,Math.floor(x+Math.min(-dx*back,dx*ahead)-Math.abs(dy)*span));
    const x1=Math.min(W-1,Math.ceil(x+Math.max(-dx*back,dx*ahead)+Math.abs(dy)*span));
    const y0=Math.max(0,Math.floor(y+Math.min(-dy*back,dy*ahead)-Math.abs(dx)*span));
    const y1=Math.min(H-1,Math.ceil(y+Math.max(-dy*back,dy*ahead)+Math.abs(dx)*span));
    const unit=1.64*r*r/L;
    for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){
      const b=(Y-y)*dx-(X-x)*dy,h=b/span;
      if(Math.abs(h)>1)continue;
      const z=(X-x)*dx+(Y-y)*dy;
      const a=z-r*spread*(scrape?.32*h:.17*h-.24*h*h);
      if(a<-.21*r||a>.44*r)continue;
      const drag=noise(distance/28+seed,b/7);
      const nose=(scrape?.076:.212)+drag*.088+.19*peel;
      const d=(nose-a/r)*(scrape?1.65:1);
      if(d<0||d>.41)continue;
      const v=(.5+.486*h)*(L-1),j=v|0,f=v-j,l=4*j;
      const share=scrape?1:.42;
      const mass=(tip[l+3]+share*belly[l+3])*(1-f)+(tip[l+7]+share*belly[l+7])*f;
      if(mass<.0001)continue;
      const curl=(d-.064)*19;
      const shape=smooth(d*26)*smooth((.41-d)*5)*smooth((1-Math.abs(h))*7);
      const amount=grip*shape*Math.min(4.5,Math.sqrt(mass/unit)*1.62)*
        (.81+.39*body+.36*drag+1.19*Math.exp(-curl*curl));
      if(amount<.001)continue;
      const k=Y*W+X,q=k*4;
      saved[size++]=k;saved[size++]=height[k];
      const tint=amount/(amount+.38*height[k]);
      for(let c=0;c<3;c++){
        saved[size++]=film[q+c];
        const sum=(tip[l+c]+share*belly[l+c])*(1-f)+(tip[l+4+c]+share*belly[l+4+c])*f;
        film[q+c]+=tint*(sum/mass-film[q+c]);
      }
      height[k]+=amount;
    }
  }
  function uncover(){
    for(let i=0;i<size;i+=5){
      const k=saved[i],q=4*k;
      height[k]=saved[i+1];film[q]=saved[i+2];film[q+1]=saved[i+3];film[q+2]=saved[i+4];
    }
    size=0;
  }
  function cancel(){
    if(!last)return;
    const {x,y,r}=last;
    last=null;
    dirty(Math.floor(x-1.3*r),Math.floor(y-1.3*r),Math.ceil(x+1.3*r),Math.ceil(y+1.3*r));
  }
  return {begin,drag,finish,front,uncover,cancel};
}
