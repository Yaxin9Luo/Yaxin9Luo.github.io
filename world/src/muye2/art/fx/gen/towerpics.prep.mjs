// node world/src/muye2/art/fx/gen/towerpics.prep.mjs  ->  ../baked/tower/pagoda.webp + tower.json
// 玲珑宝塔 as a painted object (render-spike, 2026-11-29; the user: the old one "画得粗糙难看"). Generated with the image pipeline in
// the hand of the key figures (lab/game-studies/imagegen/fx/raw/tower-pagoda-a.png, prompt fx/prompts/ink/tower-pagoda.txt, the
// style reference raw/nezha-a.png, whose figure the generator copied beside the pagoda and is cut away here): bronze and ink, matte gold
// line, bells under the eaves, a door on each storey, a lotus plinth, a gold finial. Cut out as the largest piece of ink right of the
// sheet's middle, trimmed, at most MAXH px tall.
// tower.json: {pagoda: {w, h, cx, cy, foot}}: size in px; (cx, cy) the middle of the plinth's bottom edge; foot the plinth's width (px).
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/tower');
const MAXH = +(process.env.MAXH || 1100); mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'tower-pagoda-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, X0 = Math.round(W * 0.53);
// the largest connected piece of ink right of X0 (4-neighbour flood over alpha > 24)
const lab = new Int32Array(W * H); let best = null;
for (let i = 0; i < W * H; i++) { const x = i % W; if (x < X0 || lab[i] || data[i * 4 + 3] <= 24) continue; const id = i + 1, st = [i]; lab[i] = id; let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
  while (st.length) { const p = st.pop(), px = p % W, py = (p / W) | 0; n++; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    for (const q of [p - 1, p + 1, p - W, p + W]) if (q >= 0 && q < W * H && !lab[q] && data[q * 4 + 3] > 24 && Math.abs((q % W) - px) <= 1 && q % W >= X0) { lab[q] = id; st.push(q); } }
  if (!best || n > best.n) best = { id, n, x0, y0, x1, y1 }; }
const P = 3, x0 = best.x0 - P, y0 = best.y0 - P, w = best.x1 - best.x0 + 2 * P + 1, h = best.y1 - best.y0 + 2 * P + 1, px = Buffer.alloc(w * h * 4);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (y0 + y) * W + x0 + x, o = (y * w + x) * 4; if (s < 0 || s >= W * H || lab[s] !== best.id) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s * 4 + k]; }
// (cut 1: a tongue of 哪吒's wheel-fire and a curl of its cloud touched the lowest eaves' left tip) the patch left of the eaves, between the
// fourth eave's bell and the plinth, cleared
for (let y = Math.round(h * 0.65); y < Math.round(h * 0.85); y++) for (let x = 0; x < Math.round(w * 0.105); x++) px[(y * w + x) * 4 + 3] = 0;
for (let y = Math.round(h * 0.79); y < Math.round(h * 0.845); y++) for (let x = 0; x < Math.round(w * 0.155); x++) px[(y * w + x) * 4 + 3] = 0;
// the plinth's width: the widest run of ink in its lowest 4%
let fx0 = w, fx1 = 0; for (let y = Math.floor(h * 0.96); y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 120) { if (x < fx0) fx0 = x; if (x > fx1) fx1 = x; }
const k = Math.min(1, MAXH / h), ww = Math.round(w * k), hh = Math.round(h * k);
await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, 'pagoda.webp'));
const meta = { pagoda: { w: ww, h: hh, cx: Math.round(((fx0 + fx1) / 2) * k), cy: Math.round((h - P) * k), foot: Math.round((fx1 - fx0) * k) } };
writeFileSync(join(OUT, 'tower.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
