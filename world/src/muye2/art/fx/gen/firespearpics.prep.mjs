// node world/src/muye2/art/fx/gen/firespearpics.prep.mjs  ->  ../baked/firespear/<name>.webp + firespear.json
// 火尖枪's base thrust painted (render-spike, 2026-11-29; the treasures audit: at base the thrust, one thin stroke gone in 0.38 s, could not be
// seen). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/fire-spear-a.png, prompt fx/prompts/
// ink/fire-spear.txt, style reference raw/nezha-a.png): the red-lacquered spear with a blade of flame and a red tassel, and the jet of
// painted fire that runs ahead of the thrust. Cut by region, trimmed to the ink.
//   firespear-spear  the spear's head along x, point at the right (anchor: the point): the blade of flame, its collar and a short stub of
//                    shaft (round 2, the lead: the whole long shaft read as a second spear leaving the horse), the butt end cut away
//   firespear-jet    the jet along x, root at the left, tip at the right (anchor: the root's middle)
// firespear.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/firespear');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'fire-spear-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'firespear-spear': [0, 0, 1, 0.45], 'firespear-jet': [0, 0.5, 1, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 140) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (name === 'firespear-spear') x0 += Math.round((x1 - x0) * 0.4);   // keep the head and a short stub of the shaft
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  const f = Math.min(1, 640 / w), ww = Math.round(w * f), hh = Math.round(h * f);
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  // the spear's shaft runs at the middle line of its butt (the left end); the jet's root is its left end at its middle
  if (name === 'firespear-spear') { let yl = 0, n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < 6; x++) if (px[(y * w + x) * 4 + 3] > 140) { yl += y; n++; } meta[name] = { w: ww, h: hh, cx: ww, cy: Math.round((yl / Math.max(1, n)) * f) }; }
  else meta[name] = { w: ww, h: hh, cx: 0, cy: Math.round(hh * 0.55) }; }
writeFileSync(join(OUT, 'firespear.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
