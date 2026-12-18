// The original HTML sheet contains the SVG filbert and pencil. Once it
// is painted, the shader can lift either tool by its nib without asking
// Chrome to upload the viewport-sized annotations layer on every frame.
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const hidden=[-1e4,-1e4];
const rest=[-1e4,-1e4,-1e4,-1e4];
function nib(el){
  const at=el.style.translate.split(' ').map(parseFloat);
  if(at.length!==2)return null;
  const prop=name=>parseFloat(el.style.getPropertyValue(name))||0;
  return {at,home:add(at,[prop('--rx'),prop('--ry')]),scale:prop('--s')||1};
}
function curve(t){
  const s=1-t;
  return [54*t*s*s+120*t*t*s+74*t*t*t,-27*t*s*s+15*t*t*s-7*t*t*t];
}
export function instruments(){
  const clocks=new Map();
  let brush,pencil,version,grab=0,guided,tilt=0,hide=0,state;
  let blueKey,orangeKey,patch;
  function include(ctx,tool,dx,dy){
    if(!tool)return;
    // The working tip travels from its rest point to its mark and back.
    // Allow for its full length, swing, label and contact shadow.
    const [x,y]=tool.home,[u,v]=tool.at;
    patch??=[Infinity,Infinity,-Infinity,-Infinity];
    for(const a of [Math.min(x,u)-dx[0],Math.max(x,u)+dx[1]]){
      for(const b of [Math.min(y,v)-dy[0],Math.max(y,v)+dy[1]]){
        const [px,py]=ctx.project(ctx.app,3,a,b);
        patch[0]=Math.min(patch[0],px);patch[1]=Math.min(patch[1],py);
        patch[2]=Math.max(patch[2],px);patch[3]=Math.max(patch[3],py);
      }
    }
  }
  function start(ctx,el,run,period){
    if(!ctx)return false;
    clocks.set(el.classList.contains('d')?'d':'c',{start:ctx.clock.time,run,period});
    return true;
  }
  function progress(id,t){
    const cycle=clocks.get(id);
    if(!cycle)return [1,0];
    const {start,run,period}=cycle;
    return [sat((t-start)/run),1-smooth(((t-start)/period-.70)/.20)];
  }
  function step(ctx,dragging){
    const {app,clock,lay,pose,reading,toSheet}=ctx;
    if(version!==lay.ver){
      version=lay.ver;
      brush=lay.brush?nib(document.querySelector('#notes .tool.d')):null;
      pencil=nib(document.querySelector('#notes .tool.c'));
    }
    // A brush can only make one stroke at a time.
    const visitor=app.moments?.ink;
    const away=dragging||grab>0||ctx.oil.active||!!visitor?.brush;
    if(away&&clocks.has('d'))clocks.get('d').start+=clock.dt;
    const [b,bo]=progress('d',clock.time),[c,co]=progress('c',clock.time);
    const ink=smooth((b-.278)/.333),circle=sat((c-.217)/.479);
    hide=sat(hide+clock.dt*(away?9:-4));
    const markD=brush?[...brush.at,ink,bo*(1.-hide)]:[...hidden,0,0];
    const markC=pencil?[...pencil.at,circle,co]:[...hidden,0,0];
    let blue=rest,orange=rest,angle=0,lift=0,tag=1,toolAngle=0;
    if(brush){
      let tip=add(brush.at,curve(ink));
      const contact=smooth(b/.278)*(1-smooth((b-.611)/.389));
      tip=mix(brush.home,tip,contact);
      const take=!!(dragging&&!reading&&pose.e<.01);
      grab=sat(grab+clock.dt*(take?6.7:-2.9));
      if(take){
        guided=toSheet(app,3,app.ptr.x,app.ptr.y)||tip;
        tilt+=sat(14*clock.dt)*(.19*Math.tanh(app.ptr.vx/830)-tilt);
      }
      if(grab>0&&guided){
        const s=smooth(grab);
        tip=mix(tip,guided,s);
        tip[1]-=Math.sin(grab*Math.PI)*28;
        lift=4*s+Math.sin(grab*Math.PI)*23;
        toolAngle=s*(.17+tilt)+.22*Math.sin(grab*Math.PI);
        tag=1-smooth(grab*2.6);
      }else if(b<1){
        toolAngle=-.084*contact+.092*Math.sin(ink*Math.PI*1.4)*contact;
        lift=9*Math.sin(contact*Math.PI);
      }
      blue=[...brush.home,...tip];
    }
    if(pencil){
      const a=6.67*circle;
      let tip=[pencil.at[0]+14.9*Math.cos(a),pencil.at[1]+12.1*Math.sin(a)+.9*Math.cos(2.*a)];
      const s=smooth(c/.217)*(1-smooth((c-.696)/.304));
      tip=mix(pencil.home,tip,s);
      tip[0]-=11*Math.sin(Math.PI*s);
      orange=[...pencil.home,...tip];angle=-1.292*s;
    }
    state={
      uBrush:blue,uPencil:orange,uDab:markD,uRing:markC,
      uGrip:[toolAngle,tag,lift,angle],
      uWorking:[+(!!brush&&(b<1||grab>0)),+(!!pencil&&c<1),pencil?.scale??1,smooth(c/.13)*(1-smooth((c-.826)/.174))]
    };
    // Lift the same two tools from the HTML sheet. At the end of a
    // visitor's stroke the house animation resumes from its paused pose.
    function guide(position,tool,pen){
      if(!position||!tool)return;
      const [x,y,a,f,h]=position;
      const target=toSheet(app,3,x,y);
      if(!target)return;
      const data=pen?blue:orange;
      data[2]+=(target[0]-data[2])*f;
      data[3]+=(target[1]-data[3])*f-Math.sin(f*Math.PI)*32;
      state.uWorking[pen?0:1]=1;
      if(pen){
        state.uGrip[0]=a*f;state.uGrip[1]=1-f;state.uGrip[2]=h*f;
      }else{
        state.uGrip[3]=a*f;state.uWorking[3]=f;
      }
    }
    guide(visitor?.brush,brush,true);guide(visitor?.pencil,pencil,false);
    patch=null;
    const blueNow=b+'/'+bo,orangeNow=c+'/'+co;
    const local=!ctx.busy&&!ctx.reading&&!away&&!hide&&!grab&&pose.e===0;
    if(local){
      if(blueKey!==blueNow)include(ctx,brush,[65,150],[240,65]);
      if(orangeKey!==orangeNow)include(ctx,pencil,[64,217],[220,103]);
    }
    blueKey=blueNow;orangeKey=orangeNow;
    // Changing whether a tool casts a shadow affects the other sheets.
    // During its stroke, only the area around the instrument changes.
    return local?'local'+state.uWorking[0]+state.uWorking[1]:
      [b,c,bo,co,grab,hide].map(v=>v.toFixed(3)).join('_');
  }
  function sheet(i,u,knife){
    if(i===3)Object.assign(u,state,{uPaint:knife});
    else if(state.uWorking[0]||state.uWorking[1])u.uCast[2-i]=0;
  }
  function extend(clip){
    if(!patch)return;
    clip[0]=Math.min(clip[0],patch[0]);clip[1]=Math.min(clip[1],patch[1]);
    clip[2]=Math.max(clip[2],patch[2]);clip[3]=Math.max(clip[3],patch[3]);
  }
  return {start,step,sheet,extend,get brush(){
    return brush&&[state.uBrush[2],state.uBrush[3],state.uGrip[0]];
  }};
}
