// The plate lives in the standalone preview. Prepare it once at build time,
// so visitors don't pay for the many passes of the Material Lab V5 knife.
import '../board/vendor/paintsim.js';
import '../board/vendor/paintsim.recipes.js';
import {paletteKnife} from '../material-lab/knife.js';

export function plate(){
  const surface=PaintSim.create({width:576,height:160,scale:1.5,seed:83,
    ground:{base:'canvas',color:'#182773',tooth:.17,pitch:2.2}});
  const {pull,settle}=paletteKnife(surface);
  const colors=['#15216a','#0c3498','#1e36aa','#141e6a','#2859c4','#15277f','#1549ae'];
  const rand=surface.random;
  for(let j=0;j<6;j++){
    let y=j*31+5;
    pull(-36,y,649,y-27,56,colors[j],1.09,{bend:-.021,broken:.09});
  }
  // Longer ridges than in the still-life. Cut back against the main stroke
  // on the return passes to reveal a ragged lip and a few pale streaks.
  for(let j=0;j<61;j++){
    const x=rand()*720-160,y=rand()*188-14;
    const l=rand()*134+50,side=j%2?1:-1;
    pull(x,y,x+l,y-l*(.25*rand()-.075),6+rand()*35,colors[j%7],.71+1.65*rand(),
      {angle:rand()-.62,bend:rand()*.31-.18,side,broken:.14+rand()*.36,cut:.54});
  }
  for(let j=0;j<34;j++){
    const x=rand()*630-42,y=rand()*157;
    pull(x,y,x+18+rand()*75,y-22+35*rand(),3+rand()*12,j%5?'#295ac2':'#77a6ea',.87+rand(),
      {broken:.45,bend:rand()*.3-.24,side:1,cut:.26});
  }
  settle();
  const {HT,CR,CG,CB}=surface.buffers;
  const rgba=new Uint8ClampedArray(HT.length*4);
  for(let i=0;i<HT.length;i++){
    rgba[4*i]=CR[i]*255;rgba[4*i+1]=CG[i]*255;rgba[4*i+2]=CB[i]*255;
    rgba[4*i+3]=HT[i]*20;
  }
  return {w:surface.pxWidth,h:surface.pxHeight,rgba:Buffer.from(rgba).toString('base64')};
}
