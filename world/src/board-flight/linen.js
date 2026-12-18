// Only expand the impression under the brush. The original linen uses a
// single scanline-ordered LCG. Jump to the start of each tile row so that a
// point has the exact same tooth, regardless of stroke order or direction.
export function linen(W,H,source,film,base,height,tooth){
  const tile=96,cols=Math.ceil(W/tile),rows=Math.ceil(H/tile);
  const loaded=new Uint8Array(cols*rows);
  const rowSeed=new Uint32Array(H),mul=new Uint32Array(cols),add=new Uint32Array(cols);
  const next=n=>(Math.imul(n,1664525)+1013904223)>>>0;
  let a=1,c=0;
  for(let x=0;x<W;x++){
    if(x%tile===0){mul[x/tile]=a;add[x/tile]=c}
    a=Math.imul(1664525,a);c=next(c);
  }
  rowSeed[0]=8127;
  for(let y=1;y<H;y++)rowSeed[y]=Math.imul(a,rowSeed[y-1])+c;
  function fill(i,j){
    const x0=i*tile,x1=Math.min(W,x0+tile),y0=j*tile,y1=Math.min(H,y0+tile);
    for(let y=y0;y<y1;y++){
      let seed=Math.imul(mul[i],rowSeed[y])+add[i];
      for(let x=x0,k=y*W+x0;x<x1;x++,k++){
        const p=4*k;
        seed=next(seed);
        tooth[k]=.41*(seed/4294967296-.5)+.13*(x%3-1)+.11*(y%3-1);
        base[k]=height[k]=source[p+3]*(8/255);
        film[p]=source[p];film[p+1]=source[p+1];film[p+2]=source[p+2];
      }
    }
    loaded[j*cols+i]=1;
  }
  return (l,t,r,b)=>{
    const x=Math.max(0,Math.floor(l/tile)),y=Math.max(0,Math.floor(t/tile));
    const endX=Math.min(cols-1,Math.floor(r/tile)),endY=Math.min(rows-1,Math.floor(b/tile));
    for(let j=y;j<=endY;j++)for(let i=x;i<=endX;i++){
      if(!loaded[j*cols+i])fill(i,j);
    }
  };
}
