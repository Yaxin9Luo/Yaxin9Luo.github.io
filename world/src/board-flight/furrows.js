// Use the V5 palette knife as a *relief*, aligned with the actual contact
// line. The V3 brush remains the sole owner of pigment colour and volume.
// No microrelief survives once the corresponding paint has been lifted.
export function furrows(width,size,journal,{w,h,pixels}){
  const grooves=new Float32Array(size);
  const {vnoise}=PaintSim.util;
  const last=new Uint16Array(size);
  let x,y,dx,dy,distance,r,pass=0;
  // Mirror a strip at the edges to avoid seams on long strokes.
  function sample(s,b){
    const a=Math.abs(s%(2*w)-w),c=Math.abs(b%(2*h)-h);
    return pixels[4*(Math.min(h-1,c|0)*w+Math.min(w-1,a|0))+3];
  }
  return {
    grooves,
    begin(){
      if(++pass>65535){last.fill(0);pass=1}
      journal.begin();
    },
    position(X,Y,u,v,s,radius){
      journal.position(X,Y,u,v,s,radius);
      x=X;y=Y;dx=u;dy=v;distance=s;r=radius;
    },
    record(k){
      journal.record(k);
      if(last[k]===pass)return;
      last[k]=pass;
      const u=k%width-x,v=(k/width|0)-y;
      const s=distance+u*dx+v*dy,b=v*dx-u*dy;
      const split=vnoise(s*.027,b*.071+3.1)-.5;
      const fibre=b+3.1*split;
      const tuft=vnoise(s*.018+pass,fibre*.32)-.5;
      const hair=vnoise(s*.037+7.4,fibre*.81)-.5;
      const a=sample(1.43*s+pass*109,2.5*fibre+113);
      const c=sample(.83*s+pass*91,1.1*b+61);
      const edge=Math.min(1,Math.abs(b)/(r*.81));
      // Narrow separated tufts at the sides. Break a few of the hairs
      // but leave continuous flat planes where the belly bears down.
      const ragged=Math.max(0,edge-.53)*Math.min(1,Math.max(0,.16-2.26*tuft-.91*hair+split));
      const crest=(a-62)*.0076+(c-63)*.005+.67*tuft+.31*hair+.23*split;
      grooves[k]=Math.max(-1,Math.min(.81,crest)-1.69*ragged);
    }
  };
}
