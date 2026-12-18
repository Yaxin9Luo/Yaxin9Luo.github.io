// Input goes through the board's own inverse perspective projection. No
// transparent overlay, parallel set of links or cached client rectangles.
function inPaint([x,y],box,mask){
  if(!mask||!box)return false;
  const [l,t,w,h]=box;
  const u=(x-l)/w,v=(y-t)/h;
  if(u<0||v<0||u>=1||v>=1)return false;
  return mask.data[((v*mask.height|0)*mask.width+(u*mask.width|0))*4+3]>28;
}
function locate(ctx,x,y,masks){
  const {app,job,lay,print,toSheet}=ctx;
  const upper=toSheet(app,1,x,y);
  if(!upper)return;
  const [left,top,w,h]=job.box;
  const u=(upper[0]-left)/w,v=(upper[1]-top)/h;
  if(u>0&&u<1&&v>0&&v<1){
    const {pw,ph,buffers,when}=print.N;
    const k=Math.floor(v*ph)*pw+Math.floor(u*pw);
    if(buffers.HT[k]>.04)return {point:upper,layer:1,letter:when[k]<1.5};
  }
  const q=toSheet(app,0,x,y);
  if(!q)return;
  if(inPaint(q,lay.baked.bloom,masks.bloom))return {point:q,layer:0};
  if(inPaint(q,lay.baked.branch,masks.branch))return {point:q,layer:0,well:'leaf'};
  if(lay.pal?.[0]>0){
    const [x0,y0,pitch]=lay.pal;
    for(let i=0;i<5;i++){
      const cx=x0+i*pitch,cy=y0+2.2*Math.sin(i*2.3);
      if(Math.hypot(q[0]-cx,q[1]-cy)<12.5)return {point:q,layer:0,well:i};
    }
  }
}

export function gestures(context,startFlight){
  let held,hover=0,cursor;
  // Reuse the alpha of the two assets which are actually on the board.
  // Transparent gaps between leaves are still ordinary, writable paper.
  const masks={};
  function artwork(name,bitmap){
    const width=name==='branch'?480:130,height=name==='branch'?45:135;
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(bitmap,0,0,width,height);
    masks[name]=ctx.getImageData(0,0,width,height);
  }
  function canNudge(lay,a,b){
    if(held||context()?.oil.active)return false;
    // Legacy hover advection copies a patch of paint by the full distance
    // since the previous frame. Protect the edges on *both* ends of a jump.
    for(const box of [lay.baked.bloom,lay.baked.branch]){
      if(!box)continue;
      const [l,t,w,h]=box;
      for(const [x,y] of [a,b])if(x>l-27&&x<l+w+27&&y>t-27&&y<t+h+27)return false;
    }
    return true;
  }
  const allowed=ctx=>ctx&&ctx.app.live&&!ctx.reading&&ctx.pose.e<.01&&ctx.pose.target===0&&
    !ctx.busy&&ctx.print&&ctx.paint.rt&&ctx.job.key===ctx.lay.key;
  const style=document.createElement('style');
  style.textContent='html.gl[data-brush=paint] #hic,html.gl[data-brush=paint] .board :is(.name,.status,#ground,.main,.hero,.bio){cursor:grab!important}'+
    'html.gl[data-brush=pull] #hic,html.gl[data-brush=pull] #hic *{cursor:grabbing!important;user-select:none}';
  document.head.appendChild(style);
  function setCursor(mode){
    if(cursor===mode)return;
    cursor=mode;
    if(mode)document.documentElement.dataset.brush=mode;
    else delete document.documentElement.dataset.brush;
  }
  function down(e){
    if(!e.isPrimary||e.button||held||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    const ctx=context();
    if(!allowed(ctx)||e.target?.closest?.('button,a,.sheet,.top,.labbar,.mascot-guide,.pcard,.node,[role=button],.xbtn'))return;
    const hit=locate(ctx,e.clientX,e.clientY,masks);
    if(!hit)return;
    // A drag beginning on a pearl letter stays available to native text
    // selection. A tap on either colour can still send up the flock.
    held={...hit,id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,time:e.timeStamp,previous:hit.point,velocity:0};
    if(!hit.letter){
      e.preventDefault();
      setCursor('pull');
    }
  }
  function move(e){
    if(!held||e.pointerId!==held.id)return;
    const ctx=context();
    if(!allowed(ctx)){cancel();return}
    if(!held.drag){
      if(Math.hypot(e.clientX-held.x,e.clientY-held.y)<4)return;
      if(held.letter){held=null;return}
      ctx.oil.begin(ctx,held.point,held.well);
      held.drag=true;
    }
    const events=e.getCoalescedEvents?.();
    for(const pt of events?.length?events:[e]){
      const q=ctx.toSheet(ctx.app,held.layer,pt.clientX,pt.clientY);
      if(!q)continue;
      const dt=Math.max(5,pt.timeStamp-held.time);
      const v=Math.hypot(q[0]-held.previous[0],q[1]-held.previous[1])/dt;
      held.velocity=.72*held.velocity+.28*v;
      const pen=pt.pointerType==='pen'&&pt.pressure>0;
      const pressure=pen?Math.min(1,pt.pressure*1.43):1-.38*PaintSim.util.smooth((held.velocity-.42)/1.68);
      ctx.oil.drag(q,pressure);
      held.time=pt.timeStamp;held.previous=q;
    }
  }
  function up(e){
    if(!held||e.pointerId!==held.id)return;
    move(e);
    if(!held)return;
    const {drag,layer}=held;
    held=null;setCursor('');
    if(drag)context()?.oil.end();
    else if(layer===1)startFlight();
  }
  function cancel(){
    if(held?.drag)context()?.oil.end();
    held=null;setCursor('');
  }
  addEventListener('pointerdown',down,{capture:true,passive:false});
  addEventListener('pointermove',move,{capture:true,passive:true});
  addEventListener('pointerup',up,true);
  addEventListener('pointercancel',cancel,true);
  addEventListener('blur',cancel);
  // Escape normally reopens the last section. While there is fresh oil,
  // give the first press to the brush. Preserve all panel shortcuts.
  addEventListener('keydown',e=>{
    const ctx=context();
    if(e.key!=='Escape'||!ctx||ctx.reading||(!held&&!ctx.oil.active))return;
    e.preventDefault();e.stopImmediatePropagation();
    cancel();ctx.oil.clear();
  },true);
  addEventListener('keydown',e=>{
    if(e.code==='KeyF'&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.isComposing&&
       !e.target?.closest?.('textarea,input,select,[contenteditable]')&&allowed(context()))startFlight();
  });
  function step(){
    const ctx=context();
    if(!allowed(ctx)){if(held||cursor)cancel();hover=0;return 0}
    const {app}=ctx;
    const hit=app.ptr.in&&locate(ctx,app.ptr.x,app.ptr.y,masks);
    if(!held)setCursor(hit&&!hit.letter?'paint':'');
    const wanted=hit?.layer===1?1:0;
    hover=Math.abs(wanted-hover)<.002?wanted:wanted+(hover-wanted)*Math.exp(-ctx.clock.dt*11);
    return hover;
  }
  return {step,cancel,artwork,canNudge,owns:e=>e.pointerId===held?.id,get dragging(){return !!held?.drag}};
}
