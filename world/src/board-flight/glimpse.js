import vertex from './glimpse.vert?raw';
import fragment from './flight.frag?raw';
import {random} from './swallow.js';

export function firstTouch(g){
  const program=g.mesh(vertex,fragment,'flight • first touch');
  let flock,began,time,uniforms,armed=true;
  function scatter(ctx){
    const {N}=ctx.print;
    const [x,y,w,h]=ctx.job.box;
    const {pw,ph,buffers}=N;
    const point=ctx.toSheet(ctx.app,1,ctx.app.ptr.x,ctx.app.ptr.y);
    if(!point)return;
    const rand=random(248);
    const centre=Math.max(.18,Math.min(.82,(point[0]-x)/w));
    const starts=new Float32Array(7*4);
    for(let i=0;i<7;i++){
      const u=centre+(rand()-.5)*.273;
      const column=(u*pw)|0;
      let row=0;
      while(row<ph&&buffers.HT[column+row*pw]<.23)row++;
      starts.set([x+w*u,y+row*h/ph,rand(),centre>.66?-1:1],i*4);
    }
    if(!flock){
      flock=g.geometry(program,[{name:'aCorner',size:2,data:new Float32Array([-1,-1,1,-1,-1,1,1,1])},
        {name:'aOrigin',size:4,data:starts,divisor:1,dynamic:true}]);
    }else g.update(flock.buffers[1],starts);
    began=ctx.clock.time;
  }
  function step(ctx,hover){
    const {app,clock}=ctx;
    if(ctx.busy||ctx.reading||ctx.oil.active||app.ptr.down||ctx.pose.e>.01){
      began=null;time=null;armed=false;return '';
    }
    if(hover<.024)armed=true;
    if(began==null&&armed&&hover>.32){armed=false;scatter(ctx)}
    if(began==null)return '';
    time=(clock.time-began)/1.28;
    if(time>=1){began=time=null;return ''}
    return time.toFixed(4);
  }
  function sheet({uRot,uPose,uEye}){
    if(time!=null)uniforms={uRot,uPose,uEye,uShadow:0,uBeat:time};
  }
  function draw(){
    if(time==null||!flock||!uniforms)return;
    g.draw(program,null,{vao:flock.vao,count:4,instances:7,mode:g.gl.TRIANGLE_STRIP},uniforms,{blend:true});
  }
  return {step,sheet,draw};
}
