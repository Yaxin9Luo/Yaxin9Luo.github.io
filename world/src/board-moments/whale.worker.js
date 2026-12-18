import {cetacean} from './whale.js';

// Creating even a tiny GL context may block a CPU-only browser for half a
// second. The paper can already be opening while this worker starts up.
let sheet,whale;
self.onmessage=({data})=>{
  if(data.canvas){
    sheet=data.canvas;
    whale=cetacean(sheet);
    if(!whale){self.postMessage(false);return}
    sheet.addEventListener('webglcontextlost',()=>self.postMessage(false),{once:true});
  }
  if(!whale)return;
  if(sheet.width!==data.w||sheet.height!==data.h){sheet.width=data.w;sheet.height=data.h}
  whale.draw(...data.pose);
  self.postMessage(true);
};
