// node world/src/muye2/art/fx/gen/firecoverpics.prep.mjs  ->  ../baked/firecover/<name>.webp + firecover.json
// 九龙神火罩 as a painted object (render-spike, 2026-11-29; the treasures audit: no cover (罩) was ever seen, only a pale ring and
// red flicks). Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/firecover-a.png, prompt
// fx/prompts/ink/firecover.txt, style reference raw/nezha-a.png): the domed hood of cinnabar lacquer and bronze with nine dragons in
// relief, flame-shaped vents and a flaming pearl, and one painted tongue of flame. Cut by region, trimmed to the ink.
//   firecover-cover  the hood (anchor: the middle of its rim on the ground)
//   firecover-flame  a tongue of flame (anchor: its foot)
//   firecover-sign   (2026-12-01, the treasures-done list: a cover with no hood showed only a thin pale-gold ring) the scorched ring a cover
//                    leaves, seen from straight above: a band of dry-brush cinnabar and soot, broken, with paper between the bristles. Painted
//                    here, not generated (the image service was down); the drawer squashes it onto the ground and stands the flame on it.
//                    (anchor: its middle; r the band's middle radius)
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
{ // the sign: 26 bristle tracks round a circle of radius 226 in a 512 box, across a band 52 px wide; each track broken into strokes
  const SZ = 512, R = 226, BW = 52, px = Buffer.alloc(SZ * SZ * 4); let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let b = 0; b < 26; b++) { const off = (rnd() - 0.5) * BW, th = 1.4 + 3.2 * rnd(), soot = rnd() < 0.35, g = rnd(), col = soot ? [62 + 20 * g, 42 + 14 * g, 34 + 10 * g] : [148 + 40 * g, 44 + 22 * g, 28 + 14 * g];
    let a0 = rnd() * Math.PI * 2; const stop = a0 + Math.PI * 2;
    while (a0 < stop) { const len = 0.12 + 0.5 * rnd(), a1 = Math.min(stop, a0 + len), gap = 0.12 + 0.6 * rnd();   // one stroke, then paper
      for (let a = a0; a < a1; a += 0.6 / R) { const u = (a - a0) / (a1 - a0), w = th * (0.55 + 0.45 * Math.sin(Math.PI * u)), rr = R + off + 2 * Math.sin(a * 7 + b), x = SZ / 2 + Math.cos(a) * rr, y = SZ / 2 + Math.sin(a) * rr, al = (0.55 + 0.45 * rnd()) * (u < 0.85 ? 1 : (1 - u) / 0.15);
        for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) { const e = w + 0.5 - Math.hypot(dx, dy); if (e <= 0) continue; const X = Math.round(x + dx), Y = Math.round(y + dy), o = (Y * SZ + X) * 4, A = Math.round(255 * al * Math.min(1, e));
          if (A > px[o + 3]) { px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = A; } } }
      a0 = a1 + gap; } }
  for (let d = 0; d < 70; d++) { const a = rnd() * Math.PI * 2, rr = R + (rnd() - 0.5) * BW * 1.1, x = SZ / 2 + Math.cos(a) * rr, y = SZ / 2 + Math.sin(a) * rr, w = 2 + 5 * rnd(), g = rnd(), col = rnd() < 0.5 ? [58 + 18 * g, 40 + 12 * g, 32 + 8 * g] : [132 + 30 * g, 40 + 14 * g, 26 + 8 * g];   // soot and cinnabar dabs
    for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) { const e = w - Math.hypot(dx * 0.8, dy * 1.2) + (rnd() - 0.5) * 2; if (e <= 0) continue; const X = Math.round(x + dx), Y = Math.round(y + dy), o = (Y * SZ + X) * 4, A = Math.round(255 * Math.min(0.85, e / 2));
      if (A > px[o + 3]) { px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = A; } } }
  await sharp(px, { raw: { width: SZ, height: SZ, channels: 4 } }).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, 'firecover-sign.webp'));
  meta['firecover-sign'] = { w: SZ, h: SZ, cx: SZ / 2, cy: SZ / 2, r: R }; }
writeFileSync(join(OUT, 'firecover.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
