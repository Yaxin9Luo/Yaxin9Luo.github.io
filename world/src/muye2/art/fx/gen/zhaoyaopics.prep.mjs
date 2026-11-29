// node world/src/muye2/art/fx/gen/zhaoyaopics.prep.mjs  ->  ../baked/zhaoyao/<name>.webp + zhaoyao.json
// 照妖鉴 as a painted object (render-spike, 2026-11-29; the treasures audit: the mirror showed 0.2 s as a shared cell and its light was a
// few pale lines). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/zhaoyao-a.png, prompt
// fx/prompts/ink/zhaoyao.txt, style reference raw/nezha-a.png): the round bronze mirror with eight trigrams and a red-corded handle
// (the sheet's band of light is not used: on the ground it read as a white sheet). Cut by region, trimmed to the ink.
//   zhaoyao-mirror  the mirror upright (anchor: the middle of its face)
// zhaoyao.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/zhaoyao');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'zhaoyao-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'zhaoyao-mirror': [0, 0, 0.36, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  const f = Math.min(1, 520 / w), ww = Math.round(w * f), hh = Math.round(h * f);
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  // the mirror's face: a circle across its width, at the top of the picture
  meta[name] = name === 'zhaoyao-mirror' ? { w: ww, h: hh, cx: Math.round(ww / 2), cy: Math.round(ww / 2) } : null; }
writeFileSync(join(OUT, 'zhaoyao.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
