// Use the same HIC compositor in the site and the single-file preview.
// The individual studies stay independently buildable for comparisons.
import {fileURLToPath} from 'node:url';
import {extendScene} from '../board-study/integrate.mjs';
import {extendFlight} from '../board-flight/integrate.mjs';

const scene=fileURLToPath(new URL('../board/scene.js',import.meta.url));
export function boardMoments(){
  return {
    name:'board-moments',enforce:'pre',
    transform(code,id){
      if(id!==scene)return;
      return extendFlight(extendScene(code),{shared:true});
    }
  };
}
