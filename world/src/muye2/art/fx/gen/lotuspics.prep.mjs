// node world/src/muye2/art/fx/gen/lotuspics.prep.mjs  ->  ../baked/lotus/<name>.webp + lotus.json
// 遁龙桩 as a painted object (render-spike, 2026-11-29; the treasures audit: the post was a flat black bar, and the foe it holds was unmarked
// once its rings faded, though held 2 s). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/
// lotus-post-a.png, prompt fx/prompts/ink/lotus-post.txt, style reference raw/nezha-a.png): the cinnabar-lacquer post with dull-gold
// bands on a golden lotus base, and one golden ring seen a little from above. Cut by region, trimmed to the ink.
//   lotus-post  the post upright (anchor: the middle of its foot)
//   lotus-ring  the ring (anchor: its middle; drawn in two halves, the far one under the figures and the near one over)
// lotus.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/lotus');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'lotus-post-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'lotus-post': [0, 0, 0.45, 1], 'lotus-ring': [0.45, 0, 1, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  const f = Math.min(1, (name === 'lotus-post' ? 640 : 420) / (name === 'lotus-post' ? h : w)), ww = Math.round(w * f), hh = Math.round(h * f);
  // (round 1: the ring's bright yellow, three to a foe, read as a loud gold spring: laid in a duller, darker gold)
  let img = sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh); if (name === 'lotus-ring') img = sharp(await img.png().toBuffer()).modulate({ saturation: 0.55, brightness: 0.86 });
  await img.webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  meta[name] = name === 'lotus-post' ? { w: ww, h: hh, cx: Math.round(ww / 2), cy: hh - 4 } : { w: ww, h: hh, cx: Math.round(ww / 2), cy: Math.round(hh / 2) }; }
writeFileSync(join(OUT, 'lotus.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
