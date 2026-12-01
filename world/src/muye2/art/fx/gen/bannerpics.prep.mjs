// node world/src/muye2/art/fx/gen/bannerpics.prep.mjs  ->  ../baked/banner/<name>.webp + banner.json
// 杏黄旗's base form painted (render-spike, 2026-11-29; the treasures audit: at base a faint pale ward ring, barely seen). Generated with the
// image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/apricot-banner-a.png, prompt fx/prompts/ink/apricot-banner.txt,
// style reference raw/nezha-a.png): the apricot-yellow banner with clouds in dull gold on a lacquered pole, and the ward, a ring of linked
// auspicious clouds seen on the ground. Cut by region, trimmed to the ink.
//   banner-banner  the banner on its pole, flying right (anchor: the foot of the pole)
//   banner-ward    the ward ring (anchor: its middle; w its width). Recoloured (round 2, the lead: a flat pale yellow, a loud wreath round
//                  him): its fills taken to a duller ochre-gold, its own line work deepened to ink, and an ink edge round each cloud
// banner.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/banner');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'apricot-banner-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'banner-banner': [0, 0, 0.5, 1], 'banner-ward': [0.36, 0.58, 1, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  // (2026-12-01, the lead: a detached gold cloud curl beside the banner) the banner's cut caught a piece of the cloud ward drawn beside it
  // on the sheet: keep only the banner's own piece, the largest connected one in its region
  let keep = null; if (name === 'banner-banner') { const lab = new Int32Array(W * H).fill(-1); let best = -1, bestN = 0, id = 0;
    for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const i0 = y * W + x; if (lab[i0] >= 0 || data[i0 * 4 + 3] <= 24) continue; let n = 0; const st = [i0]; lab[i0] = id;
      while (st.length) { const j = st.pop(), jx = j % W, jy = (j / W) | 0; n++; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = jx + dx, Y = jy + dy; if (X < X0 || Y < Y0 || X >= X1 || Y >= Y1) continue; const k = Y * W + X; if (lab[k] < 0 && data[k * 4 + 3] > 24) { lab[k] = id; st.push(k); } } }
      if (n > bestN) { bestN = n; best = id; } id++; }
    keep = (i) => lab[i] === best; }
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 140 && (!keep || keep(y * W + x))) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24 || (keep && !keep(s / 4))) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  if (name === 'banner-ward') { const a0 = Buffer.from(px), A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : a0[(y * w + x) * 4 + 3]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (!px[o + 3]) continue; const L = (0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2]) / 255;
      // light fills to dull ochre-gold, the darker line work to ink (a steep ramp so the lines read)
      const u = Math.max(0, Math.min(1, (L - 0.48) / 0.3)), m = u * u * (3 - 2 * u); let r = 58 + (204 - 58) * m, g = 44 + (168 - 44) * m, b = 30 + (98 - 30) * m;
      // an ink edge: where the cloud meets the paper within 2 px
      let edge = 0; for (let d = 1; d <= 2 && !edge; d++) if (A(x - d, y) < 60 || A(x + d, y) < 60 || A(x, y - d) < 60 || A(x, y + d) < 60) edge = 1 - (d - 1) / 2;
      if (edge) { r += (58 - r) * edge * 0.85; g += (44 - g) * edge * 0.85; b += (30 - b) * edge * 0.85; }
      px[o] = r; px[o + 1] = g; px[o + 2] = b; } }
  const f = Math.min(1, (name === 'banner-ward' ? 560 : 300) / w), ww = Math.round(w * f), hh = Math.round(h * f);
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  // the pole's foot: the firm pixels of the bottom row
  if (name === 'banner-banner') { const row = [...Array(w).keys()].filter((x) => px[((h - 1) * w + x) * 4 + 3] > 140); meta[name] = { w: ww, h: hh, cx: Math.round(((row[0] + row[row.length - 1]) / 2) * f), cy: hh - 1 }; }
  else meta[name] = { w: ww, h: hh, cx: Math.round(ww / 2), cy: Math.round(hh / 2) }; }
writeFileSync(join(OUT, 'banner.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
