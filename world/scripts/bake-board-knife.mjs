// One shared Material Lab V5 plate. Alpha is the height field. Never allow
// a colour compression pass to smooth out the peaks of the palette knife.
import {strict as assert} from 'node:assert';
import {writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import {plate} from '../src/board-flight/pigment.mjs';

const {rgba,w:width,h:height}=plate();
const pixels=Buffer.from(rgba,'base64');
const webp=await sharp(pixels,{raw:{width,height,channels:4}})
  .webp({quality:95,alphaQuality:100}).toBuffer();
const check=await sharp(webp).raw().toBuffer();
assert.equal(check.length,pixels.length);
for(let i=3;i<check.length;i+=4)assert.equal(check[i],pixels[i]);
await writeFile(new URL('../src/board-moments/art/knife.webp',import.meta.url),webp);
console.log(width+' × '+height+', lossless height, '+webp.length+' bytes');
