// node world/src/muye2/art/fx/gen/knifepics.prep.mjs  ->  ../baked/knife/<name>.webp + knife.json
// 斩仙飞刀 as painted objects (render-spike, 2026-11-29; the treasures audit: the old knife read as a bare grey stick). Generated with
// the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/knife-gourd-a.png, prompt fx/prompts/ink/knife-gourd.txt,
// style reference raw/nezha-a.png), as the book tells it: 陆压's red gourd, and the white light that rises from it with eyebrows, eyes
// and little wings, which turns before it strikes. Cut as the three largest pieces of ink, left to right; the light's short trail strokes
// are dropped.
//   knife-gourd  the gourd, upright (anchor: its mouth)      knife-fly  the light flying, point to the right (anchor: its middle)
//   knife-down   the light turned point-down (anchor: its point)
// knife.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/knife');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'knife-gourd-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, lab = new Int32Array(W * H), parts = [];
for (let i = 0; i < W * H; i++) { if (lab[i] || data[i * 4 + 3] <= 24) continue; const id = parts.length + 1, st = [i]; lab[i] = id; let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
  while (st.length) { const p = st.pop(), px = p % W, py = (p / W) | 0; n++; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    for (const q of [p - 1, p + 1, p - W, p + W]) if (q >= 0 && q < W * H && !lab[q] && data[q * 4 + 3] > 24 && Math.abs((q % W) - px) <= 1) { lab[q] = id; st.push(q); } }
  parts.push({ id, n, x0, y0, x1, y1 }); }
const [gourd, fly, down] = parts.sort((a, b) => b.n - a.n).slice(0, 3).sort((a, b) => a.x0 - b.x0), meta = {};
for (const [name, b] of [['knife-gourd', gourd], ['knife-fly', fly], ['knife-down', down]]) { const P = 3, X0 = b.x0 - P, Y0 = b.y0 - P, w = b.x1 - b.x0 + 2 * P + 1, h = b.y1 - b.y0 + 2 * P + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (Y0 + y) * W + X0 + x, o = (y * w + x) * 4; if (s < 0 || s >= W * H || lab[s] !== b.id) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s * 4 + k]; }
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  meta[name] = { w, h, cx: Math.round(w / 2), cy: name === 'knife-gourd' ? P : name === 'knife-down' ? h - P : Math.round(h / 2) }; }
writeFileSync(join(OUT, 'knife.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
