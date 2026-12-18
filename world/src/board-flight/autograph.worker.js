import '../board/vendor/paintsim.js';
import '../board/vendor/paintsim.recipes.js';
import '../board/hand.js';
import '../board/paintname.js';
import {impression} from './impression.js';

self.onmessage=({data})=>{
  const result=impression(data);
  const fields=Object.values(result.buffers);
  if(result.ground)fields.push(...Object.values(result.ground),result.when);
  self.postMessage(result,fields.map(a=>a.buffer));
};
