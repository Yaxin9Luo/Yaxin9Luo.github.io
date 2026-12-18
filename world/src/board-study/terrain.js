// The contour field is cut from the SVG's own ridge. It never changes a work's
// position, its label or its hit region. The vertical axis remains illustrative.
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;

export function skyline(map,width){
  const points=map.curve;
  const ridge=[], add=([x,y])=>ridge.push([x,y]);
  // Same initial straight lead and Catmull-Rom segments as mapSVG().
  add(points[0]);add(points[1]);
  for(let i=1;i<points.length-1;i++){
    const p=points[i],q=points[i+1],a=i===1?p:points[i-1],b=points[i+2]||q;
    for(let j=1;j<=60;j++){
      const t=j/60,v=1-t;
      const axis=k=>mix(p[k],q[k],t*t*(3-2*t))+.5*t*v*(v*(q[k]-a[k])-t*(b[k]-p[k]));
      add([axis(0),axis(1)]);
    }
  }
  for(const p of map.ext||[])if(p[0]>ridge.at(-1)[0])add(p);
  return x=>{
    if(x<ridge[0][0]||x>width)return null;
    let j=1;
    while(j<ridge.length&&ridge[j][0]<x)j++;
    if(j>=ridge.length)return ridge.at(-1)[1];
    const [ax,ay]=ridge[j-1],[bx,by]=ridge[j];
    return mix(ay,by,clamp((x-ax)/Math.max(.0001,bx-ax)));
  };
}

function fieldNoise(){
  // Seeded paper grain. It does not boil under a moving light.
  let key=926406;
  const data=Float32Array.from({length:128*128},()=>((key=Math.imul(1664525,key)+1013904223>>>0)/4294967296)-.5);
  const at=(x,y)=>data[(x&127)+((y&127)<<7)];
  return (x,y)=>{
    const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j);
    return mix(mix(at(i,j),at(i+1,j),a),mix(at(i,j+1),at(i+1,j+1),a),b);
  };
}

export function heightField(map,w,h,foot,cols=608,rows=472){
  const sky=skyline(map,w),grain=fieldNoise();
  const out=new Uint8Array(cols*rows*4);
  const peak=Math.min(...map.pts.map(q=>q[1]));
  for(let x=0;x<cols;x++){
    const u=(x+.5)/cols,top=sky(u*w);
    if(top===null||top>=foot-1)continue;
    const length=foot-top;
    const profile=clamp(length/(foot-peak));
    const end=map.ext?.[0][0]/w||1;
    const trail=smooth((u-end)*14);
    const endFade=smooth((1-u)/.084);
    const crest=.267+.064*Math.sin(u*19+.1)+.043*Math.sin(u*31+1.7);
    for(let y=0;y<rows;y++){
      const v=(y+.5)/rows,t=(v*h-top)/length;
      if(t<0||t>1)continue;
      // The upper saddle is broad, the descent into the margin shallow.
      const n0=grain(u*13,v*9),n1=grain(u*31+3,v*17),n2=grain(u*69,v*43);
      const fold=crest+n0*.102+n1*.032;
      const shoulder=smooth(t/(fold+.14))**.65;
      const footfall=smooth((1-t)/(.99-fold))**.92;
      const flank=smooth(t/.14)*smooth((1-t)/.18);
      const vein=grain(u*23+v*4,n0+v*7);
      const broken=(.21*n0+.059*n1+.025*n2+.143*vein)*flank;
      const z=clamp(profile**.81*(.113*flank+.885*shoulder*footfall+broken)*endFade*(1-.33*trail));
      const k=(x+y*cols)*4,d=Math.round(65535*z);
      out[k]=d>>8;out[k+1]=d&255;
      out[k+2]=Math.round(clamp(.5+.7*n0+.22*n1+.32*n2)*255);
      out[k+3]=Math.round(255*flank*endFade);
    }
  }
  return {data:out,width:cols,height:rows};
}
