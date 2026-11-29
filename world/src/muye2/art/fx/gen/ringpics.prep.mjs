// node world/src/muye2/art/fx/gen/ringpics.prep.mjs  ->  ../baked/ring/<name>.webp + ring.json
// 乾坤圈 as a painted ring (render-spike, 2026-11-29; the treasures audit: thin gold brush circles, faint at game size). Generated with the
// image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/qiankun-ring-a.png, prompt fx/prompts/ink/qiankun-ring.txt,
// style reference raw/nezha-a.png): the thick matte-gold ring carved with thunder-fret, a red silk tie at its top, and the dry gold streak
// it leaves in flight. Cut by region, trimmed to the ink.
//   ring-ring    the ring face-on (anchor: the middle of the ring; d its outer width)
//   ring-streak  the streak along x, thick end at the right (anchor: the thick end's middle). Not cut from the picture (its soft yellow wedge
//                read as a glow, the lead 11-29): painted here as a dry-brush stroke (飞白), a few separate bristle lines in dark ochre-gold
//                with paper between them, each broken along its run and thinning to nothing at the tail
// ring.json: {name: {w, h, cx, cy, d?}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/ring');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'qiankun-ring-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'ring-ring': [0, 0, 0.45, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 140) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; for (let k = 0; k < 4; k++) px[o + k] = data[s + k]; }
  const f = Math.min(1, (name === 'ring-ring' ? 200 : 360) / w), ww = Math.round(w * f), hh = Math.round(h * f);
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(ww, hh).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  // the ring's middle: the row of its leftmost firm point is its middle line, the middle of its bottom row its middle column (the silk tie
  // sits on top and to the right, so neither is thrown off by it)
  if (name === 'ring-ring') { const firm = (x, y) => px[(y * w + x) * 4 + 3] > 140; let xl = w, yl = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (firm(x, y)) { if (x < xl) { xl = x; yl = y; } break; }
    let yb = h - 1; while (yb > 0 && ![...Array(w).keys()].some((x) => firm(x, yb))) yb--; const row = [...Array(w).keys()].filter((x) => firm(x, yb)), xb = (row[0] + row[row.length - 1]) / 2;
    meta[name] = { w: ww, h: hh, cx: Math.round(xb * f), cy: Math.round(yl * f), d: Math.round(2 * (xb - xl) * f) }; }
  else meta[name] = { w: ww, h: hh, cx: ww, cy: Math.round(hh / 2) }; }
{ // the dry-brush streak: 7 bristles across 44 px, run 360 px, thick end at the right; seeded so a rerun bakes the same stroke
  const SW = 360, SH = 44, px = Buffer.alloc(SW * SH * 4); let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const N = 7; for (let b = 0; b < N; b++) { const y0 = 5 + (b + 0.5) * ((SH - 10) / N) + (rnd() - 0.5) * 2.5, run = SW * (0.45 + 0.55 * rnd()), th = 1.4 + 1.8 * rnd(), bend = (rnd() - 0.5) * 3;
    const breaks = []; for (let k = 0; k < 3 + Math.floor(rnd() * 4); k++) { const at = rnd() * run * 0.9; breaks.push([at, at + 6 + rnd() * 26]); }
    const g = rnd(), col = [104 + 30 * g, 74 + 22 * g, 30 + 10 * g];
    for (let x = SW - 1; x > SW - run; x--) { const d = SW - 1 - x, t = d / run; if (breaks.some(([a, z]) => d > a && d < z)) continue;
      const w = th * (1 - 0.75 * t) * (0.9 + 0.1 * Math.sin(d * 0.13 + b)), yc = y0 + bend * t * t, a = (1 - t) ** 0.7 * (0.75 + 0.25 * rnd());
      for (let y = Math.floor(yc - w - 1); y <= Math.ceil(yc + w + 1); y++) { if (y < 0 || y >= SH) continue; const e = Math.max(0, Math.min(1, w + 0.5 - Math.abs(y - yc))); if (e <= 0) continue;
        const o = (y * SW + x) * 4, al = Math.round(255 * a * e); if (al > px[o + 3]) { px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = al; } } } }
  await sharp(px, { raw: { width: SW, height: SH, channels: 4 } }).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, 'ring-streak.webp'));
  meta['ring-streak'] = { w: SW, h: SH, cx: SW, cy: SH / 2 }; }
writeFileSync(join(OUT, 'ring.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
