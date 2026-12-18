import {PI,clamp,cos,sin,noise} from './draw.js';

// The knife leans to one side, then turns as the load runs out. The same
// centre line is used by the PaintSim bake, the wet edges and the sea mask.
export const across=120,along=270,reach=238;
export const middle=t=>19-40*t+3.85*sin(t*7.4+.47)-3.2*sin(t*14.7)+4.6*(noise(t*9,5)-.5);
const swell=t=>Math.pow(Math.max(0,sin(PI*clamp(t))),.76);
export function bank(t,side){
  const edge=1.52*(noise(t*56,side+9)-.5)+.83*(noise(t*101,3)-.5);
  return middle(t)+side*swell(t)*(9.4+2.8*sin(16*t+.36)+2.3*cos(9*t+side)+edge);
}
export function parting(t,open,at){
  const d=(t-at)*3.87;
  return open*swell(t)*(4.5+7.4*Math.exp(-d*d));
}
