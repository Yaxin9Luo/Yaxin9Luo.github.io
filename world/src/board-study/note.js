// While a card opens, the front uses the browser's current map texture. A
// small clean crop supplies only what is *behind* the folded card. No clone,
// DOM rasterizer or second set of links. Invalidate on layout/theme changes.
const capture=`
uniform sampler2D uSource;
uniform vec4 uArea;
void main(){
  vec2 p=uArea.xy-46.+(uArea.zw+92.)*(gl_FragCoord.xy/uRes);
  o=texture(uSource,p/uView);
}`;
const flat=[0,0,1,0];

export function noteMotion(){
  let copy,crop,signature,id,from,axis;
  function reset(){copy=crop=signature=id=undefined}
  function step(app,layout,node,point,enabled,params){
    params.uLeaf=flat;
    const {g}=app,source=app.layers[2];
    const [x,y,w,h]=layout.mapbox, [cx,cy,cw,ch]=layout.card;
    if(!enabled||!w||!h||!source.w){id=node?.dataset.id;from=-1;return ''}
    // The board can remeasure the bio independently (especially in a short
    // viewport). Only the HTML actually in this crop invalidates it.
    const key=[window.__board.lang(),app.dark,x,y,w,h,source.w,source.h].join();
    if(!node||cw<2){
      id=null;
      if(key!==signature&&!node&&cw<2){
        copy??=g.prog(capture,'blank map behind a note');
        const k=Math.min(2,source.w/source.cw);
        crop=g.fit(crop,(w+92)*k,(h+92)*k);
        g.pass(copy,crop,{uSource:source,uArea:layout.mapbox});
        signature=key;
      }
      return '';
    }
    if(!point||key!==signature)return '';
    if(id!==node.dataset.id){
      id=node.dataset.id;from=app.time;
      const dx=cx+cw/2-x-point[0],dy=cy+ch/2-y-point[1];
      axis=Math.abs(dx/cw)>Math.abs(dy/ch)?[Math.sign(dx),.093]:[.095,Math.sign(dy)];
    }
    const t=Math.min(1,(app.time-from)/.425);
    if(t>=1)return '';
    const card=node.closest('.mapbox').querySelector('.pcard');
    // Do not hide a control under a moving fold when reached directly.
    if(node.matches(':focus-visible')||card?.matches(':hover,:focus-within')){
      from=-1;return '';
    }
    params.uMatTex=crop;
    params.uLeaf=[...axis,t,Math.min(1,(1-t)*4)];
    return t.toFixed(4);
  }
  return {reset,step};
}
