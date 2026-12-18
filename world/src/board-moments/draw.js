// The painted studies share this drawing space. Positions on the *page*
// always use the board's current projection, in viewport CSS pixels.
export const W=1440,H=900,PI=Math.PI,T=2*PI;
export const {cos,sin,pow,exp,abs,sqrt}=Math;
export const mix=(a,b,t)=>a+(b-a)*t;
export const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
export function smooth(t){t=clamp(t);return t*t*(3-2*t)}
export const ease=(a,b,t)=>smooth((t-a)/(b-a));
export function random(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
export function noise(a,b){
  const hash=(x,y)=>{
    let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;
    h=Math.imul(h^h>>>13,1274126177);
    return ((h^h>>>16)>>>0)/4294967296;
  };
  const x=Math.floor(a),y=Math.floor(b),u=smooth(a-x),v=smooth(b-y);
  return mix(mix(hash(x,y),hash(x+1,y),u),mix(hash(x,y+1),hash(x+1,y+1),u),v);
}
export function paper(w=W,h=H){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
export function picture(src){const img=new Image();img.src=src;return img}
export function colors(g,...stops){
  stops.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(stops.length-1),s));
  return g;
}
export function point(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,T);c.fill();
}
export function poly(c,points,fill,stroke,width=1){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
export function cubic(a,b,c,d,t){
  const s=1-t;
  return [0,1].map(i=>s*s*s*a[i]+3*s*s*t*b[i]+3*s*t*t*c[i]+t*t*t*d[i]);
}
export function openFrames(render,fps=60,host=globalThis){
  const {document}=host;
  let id=0,last=null,due=0,stopped=true;
  const draw=now=>{
    id=0;
    if(stopped||document.hidden)return;
    if(last===null||now+1.1>=due){
      const step=1000/(typeof fps==='function'?fps():fps);
      const dt=last===null?0:Math.min(.1,(now-last)*.001);
      // Carry fractional refresh intervals forward (e.g. 90 Hz → 60 fps).
      // After a stall drop missed frames and start a fresh interval.
      due=(last===null||now>=due+step?now:due)+step;
      last=now;
      if(render(dt)===false){stopped=true;return}
    }
    if(!stopped&&!id)id=host.requestAnimationFrame(draw);
  };
  function start(){
    stopped=false;
    if(!id&&!document.hidden){last=null;id=host.requestAnimationFrame(draw)}
  }
  function pause(){host.cancelAnimationFrame(id);id=0}
  function stop(){stopped=true;pause()}
  function visibility(){
    if(document.hidden)pause();
    else if(!stopped)start();
  }
  document.addEventListener('visibilitychange',visibility);
  return {start,stop,destroy(){stop();document.removeEventListener('visibilitychange',visibility)}};
}
