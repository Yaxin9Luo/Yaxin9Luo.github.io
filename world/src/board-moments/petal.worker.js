import {dab} from './pigment.js';

self.onmessage=({data:{dabs,style,knife}})=>{
  for(const [i,d] of dabs.entries()){
    const tile=dab(d,style,knife);
    self.postMessage({i,tile},[tile.pixels.buffer]);
  }
};
