// node world/src/muye2/art/fx/gen/earthpics.prep.mjs  ->  ../baked/earth/<name>.webp + earth.json
// 土行孙's churned earth (render-spike, 2026-11-29, for figures-key: he walks on legs now and the heap is off his figure). One sheet
// generated with the image pipeline from his own painting's heap as the reference (lab/game-studies/imagegen/fx/raw/tx-earth.png,
// prompt fx/prompts/ink/tx-earth.txt, reference fx/raw/ref-tx-heap.png = tuxingsun-a.png rows 940-1300), cut here into its pieces by
// connected ink, its gold pulled to the painting's own (measured on the reference heap: 225/162/60 against the sheet's 236/184/57).
//   tx-spray-0, tx-spray-1   low sprays of clods thrown sideways (a step)      tx-clod-0, tx-clod-1   a single clod with a curl
//   tx-puff-0, tx-puff-1     tall puffs of curled earth thrown up (a fast step) tx-mound   a small low mound (settling)
//   tx-wake                  a long low ridge of churned earth (a run's wake)   tx-heap    the heap burst open from below (he goes in, comes up)
// earth.json: {name: {w, h, cx, cy}}: size in px; (cx, cy) the anchor, the middle of the piece's foot (where it meets the ground).
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = join(HERE, '../../../../../../lab/game-studies/imagegen/fx/raw'), OUT = join(HERE, '../baked/earth');
const GAIN = [225 / 236, 162 / 184, 60 / 57], GROW = 18, MAXW = +(process.env.MAXW || 640);
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'tx-earth.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, ink = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) ink[i] = data[i * 4 + 3] > 24 ? 1 : 0;
// grown by GROW px (a box over a running sum, rows then columns) so specks join the piece they were flung from
const grow = (m) => { const a = new Uint8Array(W * H), b = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) { let s = 0; for (let x = -GROW; x < W; x++) { if (x + GROW < W) s += m[y * W + x + GROW]; if (x - GROW - 1 >= 0) s -= m[y * W + x - GROW - 1]; if (x >= 0) a[y * W + x] = s > 0 ? 1 : 0; } }
  for (let x = 0; x < W; x++) { let s = 0; for (let y = -GROW; y < H; y++) { if (y + GROW < H) s += a[(y + GROW) * W + x]; if (y - GROW - 1 >= 0) s -= a[(y - GROW - 1) * W + x]; if (y >= 0) b[y * W + x] = s > 0 ? 1 : 0; } }
  return b; };
const g = grow(ink), lab = new Int32Array(W * H), boxes = [];
for (let i = 0; i < W * H; i++) { if (!g[i] || lab[i]) continue; const id = boxes.length + 1, st = [i]; lab[i] = id; let x0 = W, y0 = H, x1 = 0, y1 = 0, n = 0;
  while (st.length) { const p = st.pop(), x = p % W, y = (p / W) | 0; if (ink[p]) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    for (const q of [p - 1, p + 1, p - W, p + W]) if (q >= 0 && q < W * H && g[q] && !lab[q] && Math.abs((q % W) - x) <= 1) { lab[q] = id; st.push(q); } }
  if (n > 1500) boxes.push({ id, x0, y0, x1, y1, n }); }
// named by place: the top row left to right (sprays, a clod, two puffs, a clod and the mound), then the wake, then the heap
boxes.sort((a, b) => a.y1 - b.y1);
const heap = boxes.pop(), wake = boxes.pop(), top = boxes.sort((a, b) => a.x0 - b.x0);
console.log('top row pieces', top.map((b) => `${b.x0}-${b.x1}x${b.y0}-${b.y1}`).join(' '));
const names = {}; let spray = 0, clod = 0, puff = 0;
for (const b of top) { const w = b.x1 - b.x0, h = b.y1 - b.y0; names[b.id] = h > w * 1.3 ? `tx-puff-${puff++}` : w < 90 && h < 90 ? `tx-clod-${clod++}` : b.x0 > W * 0.6 ? 'tx-mound' : `tx-spray-${spray++}`; }
names[wake.id] = 'tx-wake'; names[heap.id] = 'tx-heap';
const meta = {};
for (const b of [...top, wake, heap]) { const n = names[b.id], P = 4, X0 = Math.max(0, b.x0 - P), Y0 = Math.max(0, b.y0 - P), w = Math.min(W, b.x1 + P + 1) - X0, h = Math.min(H, b.y1 + P + 1) - Y0, px = Buffer.alloc(w * h * 4);
  let sx = 0, sa = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (Y0 + y) * W + X0 + x, o = (y * w + x) * 4; if (lab[s] !== b.id) continue; const a = data[s * 4 + 3]; if (a < 18) continue;
    for (let k = 0; k < 3; k++) px[o + k] = Math.min(255, Math.round(data[s * 4 + k] * GAIN[k])); px[o + 3] = a; if (y > h * 0.75) { sx += x * a; sa += a; } }
  const k = Math.min(1, MAXW / w), ww = Math.max(1, Math.round(w * k)), hh = Math.max(1, Math.round(h * k));
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 84, alphaQuality: 90 }).toFile(join(OUT, `${n}.webp`));
  // the foot: the middle of its lowest quarter, at the bottom of its ink less a little (clods sit in the ground, not on it)
  meta[n] = { w: ww, h: hh, cx: Math.round((sa ? sx / sa : w / 2) * k), cy: Math.round((h - P - 0.04 * h) * k) }; }
writeFileSync(join(OUT, 'earth.json'), JSON.stringify(meta));
console.log(JSON.stringify(meta));
