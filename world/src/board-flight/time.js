// Use elapsed time for fluid motion, with a cap on the first frame back
// after a stall. The board's manual clock still drives reproducible frames.
export function timeline(){
  let last=null,manual=null;
  const clock={time:0,dt:0,step(app){
    const source=app.clock?app.time:performance.now()*.001;
    clock.dt=last===null||manual!==app.clock?app.dt:Math.min(.132,Math.max(0,source-last));
    last=source;manual=app.clock;clock.time+=clock.dt;
  }};
  return clock;
}
