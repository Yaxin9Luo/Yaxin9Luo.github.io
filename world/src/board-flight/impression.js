// Keep just the fields used by the shaders and the swallow. The simulator's
// full surface (including all of its scratch arrays) can be released.
export function impression({lang,size,slots,scale}){
  const source=slots?NAMEPAINT.strokes(PaintSim,slots,scale):NAMEPAINT.paint(PaintSim,lang,size,scale);
  const {W,H,pw,ph,buffers}=source,{CR,CG,CB,SP,HT}=buffers;
  const result={W,H,pw,ph,buffers:{CR,CG,CB,SP,HT}};
  if(slots){
    const {rects,mx,my}=source;
    return {...result,rects,mx,my};
  }
  const {r,g,b,h}=source.ground;
  return {...result,ground:{r,g,b,h},when:source.when};
}
