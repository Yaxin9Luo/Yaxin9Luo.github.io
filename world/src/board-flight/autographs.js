import Pen from './autograph.worker.js?worker&inline';
import {impression} from './impression.js';

// The signature and the button atlas are independent. Each queue owns at
// most one running worker and two completed impressions. A resize supersedes
// a stale request. An unavailable worker falls back to the same recipe.
function queue(){
  const cache=new Map();
  let pending,failed=!globalThis.Worker;
  function put(id,result){
    if(cache.size>=2)cache.delete(cache.keys().next().value);
    cache.set(id,result);
    return result;
  }
  function cancel(){
    pending?.worker.terminate();
    pending=null;
  }
  function ready(id,spec){
    if(cache.has(id)||failed)return true;
    if(pending?.id===id){
      if(performance.now()-pending.start<6500)return false;
      cancel();failed=true;
      return true;
    }
    cancel();
    try{
      const worker=new Pen();
      pending={worker,id,start:performance.now()};
      worker.onmessage=({data})=>{
        if(pending?.worker!==worker)return;
        put(id,data);cancel();
      };
      worker.onerror=worker.onmessageerror=e=>{
        e.preventDefault();
        if(pending?.worker===worker){failed=true;cancel()}
      };
      worker.postMessage(spec);
      return false;
    }catch{
      failed=true;cancel();
      return true;
    }
  }
  return {ready,take:(id,spec)=>cache.get(id)??put(id,impression(spec))};
}

const names=queue(),marks=queue();
const key=(lang,size,scale)=>[lang,size,scale].join('/');
const stamp=(slots,scale)=>JSON.stringify([scale,slots.map(s=>[s.w,s.h,s.kind,s.lead,s.tail])]);

// Start as the renderer loads, then check against the actual CSS measurement
// before use. Early work can never resize the artwork or change its layout.
export function prime(lang,scale){
  const unit=Math.min(innerWidth*.01,innerHeight*.016);
  const size=Math.round(lang==='zh'?Math.min(160,Math.max(54,7.2*unit)):
    .9*Math.min(146,Math.max(50,6.6*unit)));
  names.ready(key(lang,size,scale),{lang,size,scale});
}
export const signatures={
  ready(lang,{nameSize:size,slots},scale){
    const nameReady=names.ready(key(lang,size,scale),{lang,size,scale});
    const marksReady=slots.length!==6||marks.ready(stamp(slots,scale),{slots,scale});
    return nameReady&&marksReady;
  },
  take(lang,size,scale){
    const result=names.take(key(lang,size,scale),{lang,size,scale});
    prime(lang==='zh'?'en':'zh',scale);
    return result;
  },
  strokes:(slots,scale)=>marks.take(stamp(slots,scale),{slots,scale})
};
