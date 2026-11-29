// node world/src/muye2/art/fx/gen/mirrorpics.prep.mjs  ->  ../baked/mirror/<name>.webp + mirror.json
// 阴阳镜 as painted objects (render-spike, 2026-11-29; the treasures audit: the old mirror read as a few thin lines, and its evolved
// second ray was missing). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/mirror-rays-a.png,
// prompt fx/prompts/ink/mirror-rays.txt, style reference raw/nezha-a.png): the bronze mirror with its white and red faces as a taiji,
// the white ray (death) and the red ray (life). Cut by region, each trimmed to its ink.
//   mirror-mirror  the mirror on its handle (anchor: the middle of its face)
//   mirror-white, mirror-red  a ray lying along x (anchor: its left end at its middle line)
// mirror.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/mirror');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'mirror-rays-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'mirror-mirror': [0, 0, 0.4, 0.5], 'mirror-white': [0, 0.5, 1, 0.7], 'mirror-red': [0, 0.72, 1, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  meta[name] = { w, h, cx: name === 'mirror-mirror' ? Math.round(w / 2) : 0, cy: name === 'mirror-mirror' ? Math.round(h * 0.36) : Math.round(h / 2) }; }
writeFileSync(join(OUT, 'mirror.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
