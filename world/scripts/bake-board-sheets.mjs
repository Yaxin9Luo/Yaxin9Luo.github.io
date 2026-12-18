// Rebuild the fixed 2x brush marks used in the reading panels. Only the
// signature, the moving tools and the visitor's strokes need live pigment.
import {mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import '../src/board/vendor/paintsim.js';
import '../src/board/vendor/paintsim.recipes.js';
import {paint} from '../src/board/sheetpaint.js';

const target = new URL('../src/board/baked/sheets/', import.meta.url);
await mkdir(target, {recursive: true});
for (const [name, {width, height, data}] of Object.entries(paint(PaintSim, 2))) {
  const {size} = await sharp(data, {raw: {width, height, channels: 4}})
    .webp({lossless: true}).toFile(fileURLToPath(new URL(name + '.webp', target)));
  console.log(name, width, height, size);
}
