// node world/src/muye2/art/fx/gen/whippics.prep.mjs  ->  ../baked/whip/<name>.webp + whip.json
// 打神鞭 as a painted object (render-spike, 2026-11-29; the treasures audit: at base the old lash, one thin calligraphic stroke, could not
// be seen at game size). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/whip-god-a.png,
// prompt fx/prompts/ink/whip-god.txt, style reference raw/nezha-a.png): the rigid rod-whip of twenty-one joints ringed in gold with red
// talismans and a red-corded handle, and the burst of ink cracks it leaves where it strikes. Cut by region, trimmed to the ink.
//   whip-rod   the whip along x, handle at the left (anchor: the handle's end at its middle line)
//   whip-mark  the strike's burst on the ground (anchor: the burst's foot)
// whip.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/whip');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'whip-god-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'whip-rod': [0, 0, 1, 0.5], 'whip-mark': [0, 0.55, 0.6, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  // the rod's middle line: the rod (not the hanging tassel) sits in the top fifth of its box
  meta[name] = name === 'whip-rod' ? { w, h, cx: 0, cy: Math.round(h * 0.12) } : { w, h, cx: Math.round(w / 2), cy: Math.round(h * 0.85) }; }
writeFileSync(join(OUT, 'whip.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
