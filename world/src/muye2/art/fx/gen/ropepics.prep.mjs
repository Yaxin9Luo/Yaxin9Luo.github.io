// node world/src/muye2/art/fx/gen/ropepics.prep.mjs  ->  ../baked/rope/<name>.webp + rope.json
// 捆仙绳 as a painted object (render-spike, 2026-11-29; the treasures audit: the rope's effect drew nothing). Generated with the image
// pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/rope-bind-a.png, prompt fx/prompts/ink/rope-bind.txt, style
// reference raw/nezha-a.png): a braided cord of golden-ochre silk with an ink line and red tassels. Cut into its three pieces by connected
// ink (the span, the coils, the knot), the gold pulled a little toward matte ochre.
//   rope-span  the rope thrown straight (axis x, the tassels at both ends)    rope-coil  three coils round a held body, a tasselled end hanging
//   rope-knot  a knot with two tasselled ends
// rope.json: {name: {w, h, cx, cy}}: size in px; (cx, cy) the anchor: the span's left end at its middle line, the coil's centre, the knot's top.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/rope');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'rope-bind-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, lab = new Int32Array(W * H), parts = [];
for (let i = 0; i < W * H; i++) { if (lab[i] || data[i * 4 + 3] <= 24) continue; const id = parts.length + 1, st = [i]; lab[i] = id; let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
  while (st.length) { const p = st.pop(), px = p % W, py = (p / W) | 0; n++; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    for (const q of [p - 1, p + 1, p - W, p + W]) if (q >= 0 && q < W * H && !lab[q] && data[q * 4 + 3] > 24 && Math.abs((q % W) - px) <= 1) { lab[q] = id; st.push(q); } }
  parts.push({ id, n, x0, y0, x1, y1 }); }
const big = parts.filter((p) => p.n > 2000).sort((a, b) => a.y0 - b.y0), span = big[0], rest = big.slice(1).sort((a, b) => a.x0 - b.x0), coil = rest[0], knot = rest[rest.length - 1];
const meta = {};
for (const [name, b] of [['rope-span', span], ['rope-coil', coil], ['rope-knot', knot]]) { const P = 3, X0 = b.x0 - P, Y0 = b.y0 - P, w = b.x1 - b.x0 + 2 * P + 1, h = b.y1 - b.y0 + 2 * P + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (Y0 + y) * W + X0 + x, o = (y * w + x) * 4; if (s < 0 || s >= W * H || lab[s] !== b.id) continue; const r = data[s * 4], g = data[s * 4 + 1], bl = data[s * 4 + 2], l = 0.3 * r + 0.59 * g + 0.11 * bl;
    // a little less saturated and a little darker: matte, beside the figures
    px[o] = Math.round((l + (r - l) * 0.85) * 0.94); px[o + 1] = Math.round((l + (g - l) * 0.85) * 0.92); px[o + 2] = Math.round((l + (bl - l) * 0.85) * 0.92); px[o + 3] = data[s * 4 + 3]; }
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  meta[name] = { w, h, cx: name === 'rope-span' ? P : Math.round(w / 2), cy: name === 'rope-knot' ? P : Math.round(h / 2) }; }
writeFileSync(join(OUT, 'rope.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
