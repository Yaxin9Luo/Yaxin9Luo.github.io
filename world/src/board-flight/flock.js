import {COUNT,swallow,samples} from './swallow.js';
import vertex from './flight.vert?raw';
import fragment from './flight.frag?raw';

export function murmuration(g){
  const {gl}=g;
  const flight=g.mesh(vertex,fragment,'flight • ink swallows');
  let flock,trip,clock=0;
  function refill(oldPrint,newPrint){
    const old=samples(oldPrint),next=oldPrint===newPrint?old:samples(newPrint);
    const fields=[old.pos,next.pos,old.rgb,next.rgb];
    if(!flock){
      const {points,pigment}=swallow();
      flock=g.geometry(flight,[
        {name:'aCorner',size:2,data:new Float32Array([-1,-1,1,-1,-1,1,1,1])},
        ...['aStart','aEnd','aOld','aNew'].map((name,i)=>({name,size:4,data:fields[i],divisor:1,dynamic:true})),
        {name:'aBird',size:4,data:points,divisor:1},{name:'aInk',size:4,data:pigment,divisor:1}]);
    }else fields.forEach((data,i)=>g.update(flock.buffers[i+1],data));
  }
  function clear(){
    if(trip?.old)for(const tex of Object.values(trip.old))gl.deleteTexture(tex);
    trip=null;clock=0;
  }
  function start(ctx,previous,next,swap=false){
    clear();refill(previous,next);
    const old={};
    if(swap){
      // PaintSim normally reuses these three textures. Keep the departing
      // calligraphy alive just until the last stroke leaves the paper.
      for(const field of ['nameD','nameC','nameG']){
        old[field]=ctx.job.tex[field];ctx.job.tex[field]=null;
      }
    }
    const from=previous.box.slice(),to=next.box.slice();
    // Keep the departing signature above the new affiliation even if
    // the new language has placed that line higher up the page.
    from[1]=Math.min(from[1],to[1]+to[3]-from[3]);
    trip={from,to,time:ctx.clock.time,old:swap?old:null};
    // The flight advances through uniforms. The HTML layers did not change.
  }
  function step(ctx){
    if(!trip)return '';
    clock=Math.min(1,(ctx.clock.time-trip.time)/(trip.old?2.58:4.2));
    if(clock>=1){clear();return ''}
    return 'flight'+clock.toFixed(5);
  }
  function sheet(u){
    if(!trip)return;
    // Keep the short language transition. On entry and replay the middle
    // of the ink timeline stretches to fit the crossing and the turn.
    const ink=trip.old?clock:Math.min(.43,clock*2)+Math.max(0,clock-.55)*(.57/.45);
    u.uFlight[0]=ink;
    // The original shader writes the new pearl strokes over a continuous
    // blue coat. Removing individual letter pixels would leave white holes.
    u.uWrite=ink<.43?1.01:Math.max(-.01,Math.min(1.01,(ink-.796)/.175));
    if(clock<.43&&trip.old){
      u.uName=trip.from;
      const [x,y,w,h]=trip.from;
      const area=u.uInk.slice();
      const right=Math.max(area[4]+area[6],x+w+2);
      const bottom=Math.max(area[5]+area[7],y+h+2);
      area[4]=Math.min(area[4],x-2);area[5]=Math.min(area[5],y-2);
      area[6]=right-area[4];area[7]=bottom-area[5];u.uInk=area;
      u.uNameD=trip.old.nameD;u.uNameC=trip.old.nameC;u.uNameG=trip.old.nameG;
    }
    const {uRot,uPose,uEye}=u;
    trip.uniforms={uFrom:trip.from,uTo:trip.to,uProgress:ink,uJourney:trip.old?-1:clock,uRot,uPose,uEye};
  }
  function draw(){
    if(!trip||clock<=0)return;
    const what={vao:flock.vao,count:4,instances:COUNT,mode:gl.TRIANGLE_STRIP};
    for(const uShadow of [1,0])g.draw(flight,null,what,{...trip.uniforms,uShadow},{blend:true});
  }
  return {start,step,sheet,draw,clear,get active(){return !!trip},
    get gust(){return Math.pow(Math.sin(Math.PI*clock),2)}};
}
