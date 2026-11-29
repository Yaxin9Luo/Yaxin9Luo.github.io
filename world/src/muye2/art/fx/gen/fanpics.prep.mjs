// node world/src/muye2/art/fx/gen/fanpics.prep.mjs  ->  ../baked/fan/<name>.webp + fan.json
// 五火七禽扇 as painted objects (render-spike, 2026-11-29; the treasures audit: the old fan read as red scribbles and stick birds).
// Generated with the image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/fan-fire-a.png, prompt
// fx/prompts/ink/fan-fire.txt, style reference raw/nezha-a.png): the fan of seven birds' feathers, two birds of fire, a long band of
// five-coloured fire. Cut by region (the band's tongues are many pieces), each trimmed to its ink; the fire's lemon yellow pulled toward
// orpiment and cinnabar.
//   fan-fan    the fan (anchor: the handle's foot)       fan-bird-0, fan-bird-1  birds of fire flying right (anchor: the middle)
//   fan-band   the band of fire, flat base line along the bottom (anchor: the middle of its base)
// fan.json: {name: {w, h, cx, cy}}
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/fan');
mkdirSync(OUT, { recursive: true });
const { data, info } = await sharp(join(RAW, 'fan-fire-a.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, meta = {};
const REG = { 'fan-fan': [0, 0, 0.4, 0.6], 'fan-bird-0': [0.38, 0, 0.66, 0.5], 'fan-bird-1': [0.65, 0, 1, 0.5], 'fan-band': [0, 0.6, 1, 1] };
for (const [name, [a0, b0, a1, b1]] of Object.entries(REG)) { const X0 = Math.round(a0 * W), Y0 = Math.round(b0 * H), X1 = Math.round(a1 * W), Y1 = Math.round(b1 * H);
  let x0 = X1, y0 = Y1, x1 = X0, y1 = Y0; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = Buffer.alloc(w * h * 4), fire = name !== 'fan-fan';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((y0 + y) * W + x0 + x) * 4, o = (y * w + x) * 4; if (data[s + 3] <= 24) continue; let r = data[s], g = data[s + 1], b = data[s + 2];
    if (fire) { g = Math.round(g * 0.86); r = Math.round(Math.min(255, r * 0.97)); b = Math.round(b * 0.9); } px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = data[s + 3]; }
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toFile(join(OUT, `${name}.webp`));
  meta[name] = { w, h, cx: Math.round(w / 2), cy: name === 'fan-fan' || name === 'fan-band' ? h - 1 : Math.round(h / 2) }; }
writeFileSync(join(OUT, 'fan.json'), JSON.stringify(meta)); console.log(JSON.stringify(meta));
