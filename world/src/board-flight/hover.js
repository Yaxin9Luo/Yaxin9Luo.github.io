// updateElementGeometry can bring a real node under a stationary pointer
// without firing pointerover, e.g. on the last few frames of a Space press.
// Ask the browser which live node it now hits. Leave keyboard focus and the
// normal grace period for travelling from a node to its card intact.
export function followMap(){
  let stamp='',rescued,away=0;
  return (app,pose,site,blocked)=>{
    const p=app.ptr;
    if(blocked||!p.in||p.down||p.type==='touch'||!site||pose.e>.03||pose.target>0){
      rescued=null;stamp='';away=0;return;
    }
    const key=[p.x,p.y,pose.px,pose.py,pose.e].join('/');
    if(stamp===key&&!away)return;
    stamp=key;
    const target=document.elementFromPoint(p.x,p.y);
    const node=target?.closest('.mapbox .node');
    if(node&&site.root.contains(node)){
      away=0;
      if(!node.classList.contains('on')&&!site.root.querySelector('.node:focus-visible')){
        site.showCard(node.dataset.id);
        rescued=node;
      }
    }else if(rescued){
      if(!rescued.classList.contains('on')||target?.closest('.pcard')||
          site.root.querySelector('.node:focus-visible,.pcard:focus-within')){
        rescued=null;away=0;
      }else if(!away)away=performance.now();
      else if(performance.now()-away>190){site.hideCard();rescued=null;away=0}
    }
  };
}
