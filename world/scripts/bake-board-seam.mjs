// Two separate PaintSim banks. Only the paint is baked. Their separation,
// the water and the travelling reflection follow live pointer coordinates.
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {bake,chance,prof} from '../src/board/baked/kit.mjs';
import {across,along,reach,bank} from '../src/board-moments/seam.js';

const scale=3;
const define={
  materials:{
    bed:{base:'oil',body:.41,ridges:.13,gloss:.2,reach:0,pickup:.1,merge:.17},
    ridge:{base:'oil',body:1.46,ridges:.2,gloss:.35,grain:.03,sharp:.5,reach:0,pickup:.03,merge:.1,bury:.89},
    skim:{base:'oil',body:.8,ridges:.15,gloss:.42,sharp:.57,reach:0,pickup:0,merge:0,bury:.88}
  },
  brushes:{
    loaded:{base:'filbert',clump:2.9,streak:1.36,wobble:.53,var:.25,vary:.09},
    knife:{base:'flat',clump:2.6,streak:1.38,wobble:.36,rag:2.2,var:.22,taper:.35},
    scratch:{base:'filbert',dry:.61,charge:.67,streak:1.7,wobble:.52}
  }
};
const pigments=['#101b4f','#173373','#2248ad','#4369bd','#288399','#5da6a7','#92afd2','#b4cbdf','#d2dfde','#ecebdc','#fff5d8'];
function paint(s){
  for(const side of [-1,1]){
    const {R,pick}=chance(side+72),offset=side<0?across/2:across*1.5;
    const breadth=t=>Math.sin(Math.PI*t)**.63*(12.7+3.2*Math.sin(17*t+side*1.8)+3.6*Math.cos(8.6*t+side));
    const xy=(t,d)=>[offset+bank(t,side)+d*side,along/2+(t-.5)*reach];
    // One slow pull, a return stroke and a few short loads across the lip.
    function pass(start,end,f,w,lo,hi,material,brush,bend=0){
      const steps=Math.max(6,Math.ceil(Math.abs(end-start)*116));
      const path=Array.from({length:steps+1},(_,i)=>{
        const u=i/steps,t=start+u*(end-start);
        return xy(t,f*breadth(t)+bend*Math.sin(u*Math.PI));
      });
      const pressure=prof(u=>{
        const t=start+u*(end-start);
        return (.15+.85*Math.sin(u*Math.PI)**.41)*(.22+.78*Math.sin(t*Math.PI)**.49);
      },23);
      s.paint({material,brush,path,pressure,width:w,color:pigments[lo],color2:pigments[hi],grad:-1});
    }
    pass(0,1,.53,19,1,6,'bed','loaded');
    pass(.996,.004,.27,12,0,4,'ridge','loaded');
    if(side<0){
      pass(.009,.63,.74,14,6,10,'ridge','knife',2.1);
      pass(.868,.273,.61,11,4,7,'ridge','loaded',-2.6);
      pass(.996,.68,.73,10,2,8,'ridge','knife');
      pass(.21,.46,.32,6.8,4,9,'ridge','loaded',1.6);
    }else{
      pass(.542,.02,.68,11,1,5,'ridge','knife',1.62);
      pass(.274,.823,.86,14,3,7,'ridge','loaded',2.75);
      pass(.962,.464,.54,11,8,10,'ridge','knife',-1.1);
      pass(.792,.987,.31,6.6,4,8,'ridge','loaded',1.2);
    }
    for(let i=0;i<21;i++){
      const a=R(.06,.94),b=Math.max(.008,Math.min(.993,a+R(.057,.267)*(i%2?-1:1)));
      const k=R(.16,1.26),shade=pick(k>.65?[3,5,7,8,8,9]:[0,1,2,3,5,6]);
      pass(a,b,k,R(1.62,5.62),shade,Math.min(10,shade+2),'skim',i%3?'knife':'scratch',R(-2.56,3.47));
    }
    pass(.042,.86,.052,3.42,0,4,'ridge','loaded',-.37);
    pass(.87,.309,.122,2.45,5,9,'skim','knife');
    pass(.358,.092,.165,1.63,8,10,'skim','loaded');
    for(const [t,f,b] of [[.117,1.22,.79],[.51,1.1,.75],[.717,1.22,.62],[.821,1.31,.54]]){
      const a=t+R(-.06,.06);
      pass(a,a+R(.065,.127),f,R(.91,2.41),6,10,'skim','scratch',b*R(1.7,5.1));
    }
    // The last few hairs of the knife trail off beyond the load. Let one
    // edge carry more colour at the top and the other one at the foot.
    const flip=side<0?1:-1;
    for(let i=0;i<7;i++){
      const a=side<0?R(.035,.132):R(.79,.95),b=a+flip*R(.13,.27);
      pass(a,b,R(.98,1.42),R(.91,3.24),i%2?1:5,i%2?7:9,'skim',i%3?'scratch':'knife',R(2,7));
    }
    for(const t of side<0?[.33,.479,.802]:[.175,.58,.604,.785]){
      const f=R(.77,1.23);
      pass(t,t+flip*R(.056,.134),f,R(4,8),t>.56?2:5,9,'ridge','knife',R(1.2,4.65));
      pass(t+.003,t+flip*.05,f-.07,2.2,7,10,'skim','scratch',2.2);
    }
    for(let i=0;i<14;i++){
      const t=R(.085,.914);
      s.paint({material:'skim',at:xy(t,breadth(t)+R(4.3,12.5)),r:R(.42,1.47),
        color:pigments[pick([1,4,7,9])],dome:.72});
    }
  }
}
const {w,h,rgba,relief}=bake({size:[2*across,along],name:'seam',paint,define,seed:37},{scale});
// Raking light from the upper left, with a narrow contact shadow that
// travels with each bank. Reflecting about the diagonal keeps this light
// direction for the horizontal brush mark on phones.
const bytes=new Uint8ClampedArray(rgba.length);
const at=(x,y)=>relief[(x+y*w)*3]/255;
for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const k=y*w+x,o=k*4,alpha=rgba[o+3]/255;
  const side=x<w/2?-1:1,t=.5+(y/scale-along/2)/reach;
  const r=(x/scale-(side<0?.5:1.5)*across-bank(t,side))*side;
  const h0=at(x,y);
  const nx=3.7*(at(x-1,y)-at(x+1,y)),ny=3.7*(at(x,y-1)-at(x,y+1));
  const nz=1/Math.hypot(nx,ny,1),sun=(.63-.55*(nx+ny))*nz;
  const glint=92*Math.max(0,(sun+nz)/Math.sqrt(3.26))**19;
  const occlusion=y>5&&x>5?Math.max(0,at(x-4,y-4)-h0):0;
  const lum=.74+sun*.47-.33*occlusion;
  const shade=y>13&&x>10?.42*at(x-6,y-11)+.38*at(x-3,y-6):0;
  const a=alpha*Math.min(1,Math.max(0,(r+2.7)*1.02));
  const cover=a+(1-a)*shade;
  if(cover<.004)continue;
  for(let ch=0;ch<3;ch++){
    const lit=rgba[o+ch]/Math.max(.01,alpha)*lum+glint;
    bytes[o+ch]=(lit*a+[21,28,69][ch]*shade*(1-a))/cover;
  }
  bytes[o+3]=cover*255;
}
const file=fileURLToPath(new URL('../src/board-moments/art/seam.webp',import.meta.url));
const info=await sharp(bytes,{raw:{width:w,height:h,channels:4}}).webp({quality:94,alphaQuality:97}).toFile(file);
console.log(info.size,'bytes');
