import {PI,sin,cos} from './draw.js';

// Coordinates on the original botanical plate, before its 2.48x enlargement.
const head=[356,163],fork=[218,304];
const landmarks=[[40,234],[34,271],[60,193],[156,68],
  [95,133],[135,177],[191,148],[173,237],[242,316],[334,309],[304,369]];

// Walk back from the bloom to the first crossing of a circle just beyond
// its petals. Intersect the actual segment, even for a two-event swipe.
function junction(path,radius){
  const [x,y]=path.at(-1);
  for(let i=path.length-2;i>=0;i--){
    const [a,b]=path[i];
    if(Math.hypot(a-x,b-y)<radius)continue;
    const [u,v]=path[i+1],dx=a-u,dy=b-v;
    const k=dx*dx+dy*dy,q=dx*(u-x)+dy*(v-y);
    const t=(Math.sqrt(q*q+k*(radius*radius-(u-x)**2-(v-y)**2))-q)/k;
    return [u+t*dx,v+t*dy];
  }
}

// Carry the original spray of leaves and three nodding buds with the pen.
// Try both sides of the stroke. At the page edge the branch turns towards
// the open part of the viewport without moving the flower or its brush line.
export function branchPlan(path,radius,[left,top,right,bottom]){
  const [fx,fy]=path.at(-1);
  const joint=junction(path,radius*1.5)??junction(path,radius*1.23);
  const scale=radius/130;
  let best;
  const attach=(jointed,x,y,sx,angle,penalty)=>{
    const [u,v]=jointed?fork:head;
    const a=cos(angle),b=sin(angle);
    const tx=(p,q)=>[x+a*sx*(p-u)-b*scale*(q-v),y+b*sx*(p-u)+a*scale*(q-v)];
    let score=penalty;
    for(const mark of (jointed?landmarks:[[18,372],...landmarks])){
      const [px,py]=tx(...mark);
      const dx=Math.max(0,left+9-px,px-right+9),dy=Math.max(0,top+9-py,py-bottom+9);
      const hidden=Math.max(0,radius*1.12-Math.hypot(px-fx,py-fy));
      score+=dx*dx+dy*dy+hidden*hidden*1.33;
    }
    if(best&&best.score<=score)return;
    const corners=[[0,43],[366,43],[0,397],[366,397]].map(p=>tx(...p));
    const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]);
    best={x,y,angle,sx,scale,u,v,jointed,score,
      bounds:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
  };
  for(const dir of [1,-1]){
    if(joint){
      const [x,y]=joint;
      const start=Math.atan2(y-fy,x-fx)-Math.atan2(fork[1]-head[1],dir*(fork[0]-head[0]));
      for(const roll of [0,.34,-.34,.76,-.76,1.17,-1.17,1.7,-1.7]){
        attach(true,x,y,dir*scale,start+roll,roll*roll*radius*radius*.4);
      }
    }
    // A tap, a short flourish or a tight loop draws its own arcing stem.
    const tilt=.14*sin(.071*fx+.043*fy);
    for(let i=-6;i<=6;i++){
      attach(false,fx,fy,dir*scale,tilt+i*PI/6,
        (joint?radius*radius*2.1:0)+i*i*radius*radius*.013);
    }
  }
  return best;
}
