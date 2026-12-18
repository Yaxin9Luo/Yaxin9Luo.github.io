// Both the home board's oil and the visitor's petals read the same V5
// palette knife. Its alpha channel is a lossless 864 x 240 height map.
import url from './art/knife.webp';
import {picture,paper} from './draw.js';

let shared;
export function imprint(){
  if(!shared){
    const image=picture(url);
    shared=image.decode().then(()=>{
      const w=image.naturalWidth,h=image.naturalHeight;
      if(w!==864||h!==240)throw Error('Invalid material plate');
      const c=paper(w,h).getContext('2d',{willReadFrequently:true});
      c.drawImage(image,0,0);
      const pixels=new Uint8Array(c.getImageData(0,0,w,h).data.buffer);
      const height=new Uint8Array(w*h);
      for(let i=0;i<height.length;i++)height[i]=pixels[i*4+3];
      return {w,h,pixels,height};
    }).catch(error=>{shared=null;throw error});
  }
  return shared;
}
