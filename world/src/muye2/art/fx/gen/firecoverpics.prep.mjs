// node world/src/muye2/art/fx/gen/firecoverpics.prep.mjs  ->  ../baked/firecover/<name>.webp + firecover.json
// 九龙神火罩 as a painted object (render-spike, 2026-11-29; the treasures audit: no cover (罩) was ever seen, only a pale ring and
// red flicks). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/firecover-a.png, prompt
// fx/prompts/ink/firecover.txt, style reference raw/nezha-a.png): the domed hood of cinnabar lacquer and bronze with nine dragons in
// relief, flame-shaped vents and a flaming pearl, and one painted tongue of flame. Cut by region, trimmed to the ink.
//   firecover-cover  the hood (anchor: the middle of its rim on the ground)
//   firecover-flame  a tongue of flame (anchor: its foot)
// firecover.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/firecover');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'firecover-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'firecover-cover': [0, 0, 0.62, 1], 'firecover-flame': [0.62, 0, 1, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  // (drawn at most about 400 device px wide in the game: kept at 480 wide)
  const f = Math.min(1, 480 / w), ww = Math.round(w * f), hh = Math.round(h * f);
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  // the hood stands on its rim: the rim's middle line lies a twentieth of its width above the bottom of its box
  meta[name] = name === 'firecover-cover' ? { w: ww, h: hh, cx: Math.round(ww / 2), cy: Math.round(hh - ww * 0.05) } : { w: ww, h: hh, cx: Math.round(ww * 0.45), cy: hh - 2 }; }
writeFileSync(join(OUT, 'firecover.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
