// node world/src/muye2/art/fx/gen/sealpics.prep.mjs  ->  ../baked/seal/<name>.webp + seal.json
// 番天印 as a painted object (render-spike, 2026-11-29; the treasures audit: the old seal read as a grey crate, and in the 番天落魂 union as a
// tiny dark arch). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/seal-fantian-a.png,
// prompt fx/prompts/ink/seal-fantian.txt, style reference raw/nezha-a.png): the square bronze seal with its qilin knob in three-quarter
// view, and the cinnabar print it stamps. Cut by region, trimmed to the ink.
//   seal-seal   the seal (anchor: the middle of its foot, a little above its front corner)
//   seal-print  the print seen from above (anchor: its middle; drawn squashed to the ground)
// seal.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/seal');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'seal-fantian-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'seal-seal': [0, 0, 0.53, 1], 'seal-print': [0.53, 0, 1, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0, fx = 0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y >= y1) { y1 = y; fx = x; } }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k];
    // the print: the paper showing through came out opaque white; only the cinnabar is kept, its alpha from how far green falls below red
    if (name === 'seal-print') { const r = data[s], g = data[s + 1], q = Math.max(0, Math.min(1, (r - g - 30) / 80)); px[o] = 176; px[o + 1] = 38; px[o + 2] = 26; px[o + 3] = Math.round(data[s + 3] * q); } }   // (round 2: laid in one cinnabar, the pale orange read pink on the ground)
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  // the seal's foot: its front corner is the lowest point; the middle of the square it stands on lies a tenth of its width above it
  meta[name] = name === 'seal-seal' ? { w, h, cx: fx - x0, cy: Math.round(h - w * 0.1) } : { w, h, cx: Math.round(w / 2), cy: Math.round(h / 2) }; }
writeFileSync(join(OUT, 'seal.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
