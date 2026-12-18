// Sparse before-images in brush order. A return pass rewinds the actual
// colours and relief, including intersections. It can be paused and overpainted.
export function strokeHistory(W,H,film,height,dirty){
  const {vnoise,smooth}=PaintSim.util;
  const seen=new Uint16Array(W*H),strokes=[];
  const blockSize=1536,soft=96;
  let stamp=0,blocks=0,active,archive,archived=0;
  let cx,cy,ux,uy,clock,radius;
  function clear(){
    strokes.length=0;blocks=0;active=null;archive=null;archived=0;
  }
  function begin(){
    if(++stamp>65535){seen.fill(0);stamp=1}
    active=null;
  }
  function position(x,y,dx,dy,at,r){
    cx=x;cy=y;ux=dx;uy=dy;clock=at;radius=r;
  }
  // Merge older gestures into one sparse undercoat. Only their order is
  // needed, since taking those off always uncovers the original page.
  function foldOldest(){
    archive??={marked:new Uint8Array(W*H),order:new Uint32Array(W*H)};
    const {marked,order}=archive;
    const oldest=strokes.shift();blocks-=oldest.parts.length;
    for(const {values:a,n} of oldest.parts)for(let i=0;i<n;i+=6){
      const k=a[i];
      if(!marked[k]){marked[k]=1;order[archived++]=k}
    }
  }
  function record(k){
    if(seen[k]===stamp)return;
    seen[k]=stamp;
    if(!active){
      active={parts:[],lo:Infinity,hi:-Infinity,at:Infinity};
      strokes.push(active);
    }
    let part=active.last;
    if(!part||part.n===blockSize*6){
      part={values:new Float32Array(blockSize*6),n:0,lo:Infinity,hi:-Infinity};
      active.parts.push(part);active.last=part;blocks++;
      // Keep recent strokes independently reversible. Bound memory even
      // during a long session with the painting pinned.
      while(strokes.length>1&&(blocks>576||strokes.length>16))foldOldest();
    }
    const x=k%W,y=(k/W)|0;
    const along=clock+(x-cx)*ux+(y-cy)*uy;
    const b=(y-cy)*ux-(x-cx)*uy;
    const pull=.67*b*b/radius+radius*(vnoise(along/130,b/22)*.71+vnoise(along/83,b/6)*.25);
    const t=along+pull+9*vnoise(x/13,y/12)+4*vnoise(x/3,y/3);
    const a=part.values,i=part.n,q=k*4;
    a[i]=k;a[i+1]=t;a[i+2]=height[k];a[i+3]=film[q];a[i+4]=film[q+1];a[i+5]=film[q+2];part.n+=6;
    if(t<part.lo)part.lo=t;if(t>part.hi)part.hi=t;
    if(t<active.lo)active.lo=t;if(t>active.hi)active.hi=t;
  }
  // A newly typeset page replaces only the dry support in an undo record.
  // Paint laid over other strokes still uncovers the stroke below it.
  function rebase(old,oldBase,ink,base){
    for(const {parts} of strokes)for(const {values:a,n} of parts){
      for(let i=0;i<n;i+=6){
        const k=a[i],q=k*4;
        if(a[i+2]!==oldBase[k]||a[i+3]!==old[q]||a[i+4]!==old[q+1]||a[i+5]!==old[q+2])continue;
        a[i+2]=base[k];a[i+3]=ink[q];a[i+4]=ink[q+1];a[i+5]=ink[q+2];
      }
    }
  }
  function reverse(stroke,time){
    const previous=stroke.at;
    if(time>=previous)return;
    let l=W,r=-1,t=H,b=-1;
    for(const part of stroke.parts){
      if(part.hi<time-soft||part.lo>previous)continue;
      const a=part.values;
      for(let i=0;i<part.n;i+=6){
        const u=a[i+1];
        if(u<=time-soft||u>previous)continue;
        const k=a[i],q=k*4,x=k%W,y=(k/W)|0;
        if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
        if(u>=time){
          height[k]=a[i+2];film[q]=a[i+3];film[q+1]=a[i+4];film[q+2]=a[i+5];
          continue;
        }
        // The receding edge rolls back into itself before breaking up. Keep
        // a pigment's chroma on bare cloth until its thickness runs out.
        const m=smooth((time-u)/soft),p=smooth((previous-u)/soft);
        if(p<.000001)continue;
        const h0=a[i+2],delta=height[k]-h0;
        const roll=delta>0?(1+6.8*m*m*(1-m))/(1+6.8*p*p*(1-p)):1;
        height[k]=h0+delta*(m/p)*roll;
        if(h0>.012){
          const alpha=Math.sqrt(m/p);
          for(let c=0;c<3;c++)film[q+c]=a[i+3+c]+(film[q+c]-a[i+3+c])*alpha;
        }
      }
    }
    stroke.at=time;
    if(r>=l)dirty(l,t,r,b);
  }
  function remove(){
    const stroke=strokes.pop();
    if(stroke){blocks-=stroke.parts.length;active=null}
    return stroke;
  }
  function undo(){
    const stroke=remove();if(stroke)reverse(stroke,-Infinity);
  }
  function rewind(source,base){
    const path=strokes.map(stroke=>{
      const from=Math.min(stroke.hi+soft,stroke.at);
      return {stroke,from,span:from-stroke.lo+1};
    });
    const total=path.reduce((n,p)=>n+p.span,0);
    const count=archived;
    const travel=total+count/185;
    let done=0;
    return f=>{
      const target=travel*f;
      while(path.length){
        const {stroke,from,span}=path[path.length-1];
        const d=target-done;
        if(d<span&&f<1){reverse(stroke,from-d);break}
        reverse(stroke,-Infinity);
        path.pop();remove();done+=span;
      }
      if(!archived||target<total)return;
      const end=f===1?0:Math.max(0,count-Math.floor((target-total)*185));
      let l=W,r=-1,t=H,b=-1;
      while(archived>end){
        const k=archive.order[--archived],q=k*4,x=k%W,y=(k/W)|0;
        archive.marked[k]=0;
        height[k]=base[k];film[q]=source[q];film[q+1]=source[q+1];film[q+2]=source[q+2];
        if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
      }
      if(l<=r)dirty(l,t,r,b);
    };
  }
  return {begin,clear,position,record,rebase,rewind,undo,canUndo:()=>strokes.length>0,painted:()=>archived>0||strokes.length>0};
}
