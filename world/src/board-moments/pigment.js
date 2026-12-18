import {PI,T,cos,sin,abs,sqrt,pow,exp,mix,random,noise,ease} from './draw.js';

// Paint relief sampled in the moving frame of each brush, along each
// of the bristle bundles, so two different gestures lay down different paint.
export function dab({len:L,radius:R,a,key,shade,leaf,lean=0,bow=0},style,knife){
 const pad=8,dx=Math.ceil(L*1.18)+2*pad,yOff=Math.ceil(R*1.55+Math.abs(lean)*L+13),dy=yOff*2;

 const bytes=new Uint8ClampedArray(4*dx*dy),H0=new Float32Array(dx*dy);
 const rng=random(674+key*3768|0),phase=T*rng(),base=rng()*920;
 const sat=(t,n,m)=>t<n?n:t>m?m:t;
 const thick=.7+R/137;
 const arch=style.arch,flutter=style.flutter;
 const colors=leaf?[[6,18,34],[10,38,45],[13,66,64],[21,99,82],[45,123,95],[101,156,120],[163,189,145],[222,221,167],[255,247,219]]:
   [[10,12,39],[19,21,68],[16,38,115],[26,64,164],[42,89,193],[74,132,209],[137,180,233],[204,223,237],[249,240,214],[255,249,231]];
 const span=colors.length-1;
 const stain=rng(),flake=stain>.79;

 // Slanting loads of two colours share a single irregular lip.
 for(let x=pad;x<dx-3;x++){
   const f=(x-pad)/L,t=Math.min(1,f),s=sin(PI*t);
   const cur=leaf?0:arch[Math.min(99,t*99|0)];
   const mid=yOff+L*(lean*s+bow*s*cos(PI*t)+cur*flutter)+R*.048*sin(10.1*t+phase);
   const breadth=leaf?R*(.017+.98*pow(sin(PI*pow(t,.794)),.72)):
    R*(.039+.96*pow(sin(Math.min(1,.683*t)*PI),1.24))*(1+.041*sin(11*t+phase)+.034*cos(20*t+key));

   const far=1.19*breadth+5;
   const ra=sin(5*t+phase),bend=.14*sin(t*6+phase)*.142;

   const soft=2.6+3.5*t;
   for(let y=Math.max(1,Math.floor(mid-far));y<Math.min(dy-1,mid+far);y++){
    const k=x+y*dx,idx=k*4,V=y-mid,v=V/breadth,z=abs(v);
    const unit=V/(.35+.65*t)+2.7*sin(v*6+f*4+phase)+.38*sin(f*18+v*2);
    const fuzz=noise(unit*.19+base,x*.039)-.5,chip=noise(unit*.89+x*.085,base*.13+x*.085)-.5;
    const crest=sin(v*4.7+.61*ra+phase);
    const ruffle=sin(v*14.8+bend+phase+.54*crest),grip=sin(v*27+1.91*phase+ra);
    const side=(1-z)*breadth+2.7*fuzz+.75*chip+R*.032*sin(x*.069+v*1.1+phase)+R*.039*cos(x*.021+phase+v*3.1);
    const end=leaf?L-x+pad:L*(.693+.287*sqrt(Math.max(0,1-v*v))+.036*crest+.019*ruffle+.006*grip+.002*sin(46*v+phase)-f)+3.7*fuzz+1.95*chip;
    const edge=Math.min(side,end,x-pad);
    if(edge<-.4)continue;
    const u=noise(v*6+phase,t*1.9+phase)-.5;
    const blade=Math.floor(base+1.48*x+V*.12)%864;
    const hair=Math.abs((Math.floor(3*base+1.21*unit+8*crest+fuzz*3)%480+480)%480-240);
    const g=(knife[blade+Math.min(239,hair)*864]-63)*.012;
    const glass=(.46+.5*crest)*pow(abs(ruffle),1.9);
    const rim=exp(-abs(edge-2.8)/3.43);
    const baseTone=.254+.335*ease(.12,.96,t)+shade+.057*crest+.034*ruffle+.054*ra-.061*v*v;
    let value=baseTone+.296*u+.082*fuzz+.017*chip+g*.088;
     const streak=ease(.56,.99,t)*(.55+.45*crest);
     value+=rim*(.19+.15*stain)+.056*glass+.087*streak;
     value+=pow(Math.max(0,cos(v*7.71+phase+1.8*t)),9.4)*(.246+.12*glass)*ease(.53,.94,t);
     value-=.19*ease(.36,.08,t)+.106*ease(.33,.05,t)*cos(v*13);
     if(flake&&v<-.36)value+=.11;
    if(leaf){
      // A folded blade, a pale and broken midrib, a dark return load.
      const vein=exp(-abs(V-.56*ra)*.74);
      value=.354-v*.225+.13*crest+.24*u+.35*vein+.14*glass+.07*g+shade+.08*rim;
    }
    const at=sat(value*span,.001,span-.001),i=at|0,frac=at-i,sa=colors[i],sb=colors[i+1];
    bytes[idx]=mix(sa[0],sb[0],frac)+7*ra;
    bytes[idx+1]=mix(sa[1],sb[1],frac)+stain*6;
    bytes[idx+2]=mix(sa[2],sb[2],frac)+9*ruffle;
    bytes[idx+3]=255*ease(-.42,1.35,edge);
    const fold=leaf?.44*crest+.79*exp(-abs(V)*.7):.54*crest+.23*ruffle+.81*u;
    const depth=1.93+1.23*(1-z*z)+fold+1.61*g+fuzz*.63+chip*.126+1.57*rim+.46*glass;
    H0[k]=Math.max(.22,depth)*ease(-1,soft*.68,edge)*thick;
   }
 }
 const ca=cos(a),sa=sin(a);
 const lx=ca*(-.54)+sa*(-.653),ly=ca*(-.653)-sa*(-.54),lz=.526;
 const magH=1/sqrt(2+2*lz);
 for(let k=dx+1;k<H0.length-dx-1;k++){
   if(!H0[k])continue;
   const u=(H0[k-1]-H0[k+1])*.54,v=(H0[k-dx]-H0[k+dx])*.54;
   const scale=1/sqrt(1+u*u+v*v);
   const sun=(lx*u+ly*v+lz)*scale;
   const tooth=pow(Math.max(0,(sun+scale)*magH),23);
   const spec=79*tooth;
   const lambert=.721+.49*sun+.035*scale;
   const j=k*4;
   bytes[j]=lambert*bytes[j]+spec;
   bytes[j+1]=lambert*bytes[j+1]+spec;
   bytes[j+2]=lambert*bytes[j+2]+spec*.94;
 }
 return {pixels:bytes,dx,dy,pad,yOff};
}
