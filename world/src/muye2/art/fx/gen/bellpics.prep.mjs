// node world/src/muye2/art/fx/gen/bellpics.prep.mjs  ->  ../baked/bell/<name>.webp + bell.json
// 落魂钟 as a painted object (render-spike, 2026-11-29; the treasures audit: the bell, a small cell rung over his head, was not seen, and
// the stun it lays was unmarked). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/bell-a.png,
// prompt fx/prompts/ink/bell.txt, style reference raw/nezha-a.png): the bronze bell with its bosses and a 蒲牢 loop on a red cord, and
// three pale souls, wisps of blue-grey wash with a sleeping face. Cut by region (the cord cut short), trimmed to the ink.
//   bell-bell     the bell hanging (anchor: the top of its loop)
//   bell-soul-N   a soul, N 0..2 (anchor: the foot of its trailing wisp)
// bell.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/bell');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'bell-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'bell-bell': [0, 0.13, 0.5, 1], 'bell-soul-0': [0.53, 0, 0.67, 1], 'bell-soul-1': [0.68, 0, 0.81, 1], 'bell-soul-2': [0.82, 0, 0.97, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  const f = Math.min(1, (name === 'bell-bell' ? 360 : 120) / w), ww = Math.round(w * f), hh = Math.round(h * f);
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  meta[name] = name === 'bell-bell' ? { w: ww, h: hh, cx: Math.round(ww / 2), cy: 0 } : { w: ww, h: hh, cx: Math.round(ww / 2), cy: hh - 2 }; }
writeFileSync(join(OUT, 'bell.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
