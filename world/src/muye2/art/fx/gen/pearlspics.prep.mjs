// node world/src/muye2/art/fx/gen/pearlspics.prep.mjs  ->  ../baked/pearls/<name>.webp + pearls.json
// 定海珠 as painted pearls (render-spike, 2026-11-29; the treasures audit: thin hollow blue circles that read as UI rings, not pearls).
// Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/pearls-a.png, prompt fx/prompts/ink/
// pearls.txt, style reference raw/nezha-a.png): three solid nacre pearls each riding a curl of painted sea, and the wake of spray a pearl
// leaves. Cut by region, trimmed to the ink.
//   pearls-pearl-N  a pearl, N 0..2, its wave curling to the right (anchor: the middle of the pearl)
//   pearls-wake     the wake along x, thick end at the right (anchor: the thick end's middle)
// pearls.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/pearls');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'pearls-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'pearls-pearl-0': [0, 0, 0.37, 0.5], 'pearls-pearl-1': [0.37, 0, 0.68, 0.5], 'pearls-pearl-2': [0.68, 0, 1, 0.5], 'pearls-wake': [0, 0.55, 1, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 140) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  const f = Math.min(1, (name === 'pearls-wake' ? 480 : 160) / w), ww = Math.round(w * f), hh = Math.round(h * f);
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  // the pearl's middle: its top point (the middle of the first firm row) gives x; its leftmost firm point in the band above the wave (the
  // top 45% of the picture) gives the radius, x minus that; firm alpha only, so faint specks are not counted
  let ball = null; if (name !== 'pearls-wake') { const firm = (x, y) => px[(y * w + x) * 4 + 3] > 140; let yt = 0; while (yt < h && ![...Array(w).keys()].some((x) => firm(x, yt))) yt++;
    const row = [...Array(w).keys()].filter((x) => firm(x, yt)), xt = (row[0] + row[row.length - 1]) / 2; let xl = w; for (let y = yt; y < yt + h * 0.45; y++) for (let x = 0; x < w; x++) if (firm(x, y)) { if (x < xl) xl = x; break; }
    const r = xt - xl; ball = { cx: Math.round(xt * f), cy: Math.round((yt + r) * f), d: Math.round(2 * r * f) }; }
  meta[name] = name === 'pearls-wake' ? { w: ww, h: hh, cx: ww, cy: Math.round(hh * 0.55) } : { w: ww, h: hh, cx: ball.cx, cy: ball.cy, d: ball.d }; }
writeFileSync(join(OUT, 'pearls.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
