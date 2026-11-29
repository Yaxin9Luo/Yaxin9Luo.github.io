// node world/src/muye2/art/fx/gen/duelpics.prep.mjs  ->  ../baked/duelpics/<name>.webp + duelpics.json
// The duels' figurative effect pictures (render-spike, 2026-11-29): freehand ink-wash paintings made with the image-generation
// pipeline (the user, 11-25: generated ink pictures may be used directly for figurative effect elements, painted, never as
// glowing stickers), from lab/game-studies/imagegen/fx/raw/ink-<name>.png (prompts in fx/prompts/ink/<name>.txt). Kept larger
// than the spoils (a banner sweeps a whole row of the arena): at most MAX px on the longer side. Each is trimmed to its paint,
// its colour pulled toward the game's dull mineral palette, its faint fringe dropped.
//   zw-banner-sun, zw-banner-moon  纣王's 日月龙凤旗 streaming to the right (dragonBanners, his entrance)
// duelpics.json: {name: {w, h, cx, cy}}: size in px and the centre of its ink.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = join(HERE, '../../../../../../lab/game-studies/imagegen/fx/raw'), OUT = join(HERE, '../baked/duelpics');
const MAX = +(process.env.MAX || 1400), NAMES = ['zw-banner-sun', 'zw-banner-moon'], SAT = { 'zw-banner-sun': 0.7, 'zw-banner-moon': 0.7 }, meta = {};
mkdirSync(OUT, { recursive: true });
for (const n of NAMES) {
  const t = await sharp(join(RAW, `ink-${n}.png`)).ensureAlpha().trim({ threshold: 6 }).toBuffer();
  const { data, info } = await sharp(t).resize({ width: MAX, height: MAX, fit: 'inside' }).raw().toBuffer({ resolveWithObject: true });
  const s = SAT[n] ?? 0.8; let sx = 0, sy = 0, sa = 0;
  for (let i = 0; i < data.length; i += 4) { const a = data[i + 3]; if (a < 18) { data[i + 3] = 0; continue; }
    const r = data[i], g = data[i + 1], b = data[i + 2], l = 0.3 * r + 0.59 * g + 0.11 * b;
    data[i] = Math.min(255, (l + (r - l) * s) * 0.95 + 4); data[i + 1] = Math.min(255, (l + (g - l) * s) * 0.95 + 3); data[i + 2] = Math.min(255, (l + (b - l) * s) * 0.95);
    const p = i / 4, x = p % info.width, y = (p / info.width) | 0; sx += x * a; sy += y * a; sa += a; }
  await sharp(data, { raw: info }).webp({ quality: 84, alphaQuality: 90 }).toFile(join(OUT, `${n}.webp`));
  meta[n] = { w: info.width, h: info.height, cx: Math.round(sx / sa), cy: Math.round(sy / sa) };
}
writeFileSync(join(OUT, 'duelpics.json'), JSON.stringify(meta));
console.log(JSON.stringify(meta));
