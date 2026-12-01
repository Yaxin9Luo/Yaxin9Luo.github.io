// node world/src/muye2/art/fx/gen/chestpics.prep.mjs  ->  ../baked/chest/chest-chest.webp
// The chest pickup painted (render-spike, 2026-12-01; the treasures-done list: the old cell read as a plain beige box). Generated with the
// image pipeline in the key figures' hand (lab/game-studies/imagegen/fx/raw/chest-a.png, prompt fx/prompts/ink/chest.txt, style reference
// raw/nezha-a.png): three chests on one sheet; the user chose A, the red-lacquer chest with a domed lid, dull-gold fittings and a taotie
// lock (the left third). Cut by region, trimmed to the ink. fx/index.js drawPickups draws it 57 units wide standing on the bottom middle
// of its box, so no metadata file is needed.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/world/package.json')('sharp');
const HERE = dirname(fileURLToPath(import.meta.url)), RAW = '/Users/yaxinluo/Desktop/Yaxin9Luo.github.io/lab/game-studies/imagegen/fx/raw', OUT = join(HERE, '../baked/chest');
mkdirSync(OUT, { recursive: true });
const src = join(RAW, 'chest-a.png'), { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, X1 = Math.round(W / 3);
let x0 = X1, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < X1; x++) if (data[(y * W + x) * 4 + 3] > 140) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
// drawn at most about 120 device px wide in the game: kept at 160 wide
await sharp(src).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).resize(160).webp({ quality: 88, alphaQuality: 92 }).toFile(join(OUT, 'chest-chest.webp'));
console.log('chest', x1 - x0 + 1, y1 - y0 + 1);
