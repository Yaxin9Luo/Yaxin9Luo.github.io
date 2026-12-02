// node world/src/muye/art/fx/gen/fx.gen.mjs        (about a minute; ATLAS=1 also writes ../review/_atlas*.png, not kept)
// The brush vocabulary of the survivors-like's effects (review/DESIGN.md). Every cell is real strokes laid with PaintSim,
// lit from the upper left, packed into ../baked/fx-*.webp and fx.json. The vocabulary itself is in cells.mjs.
//
// Three ways a cell sits in the view (a ground point (x, y) is drawn at (x, 0.62 y); nothing shrinks with distance):
//   flat     lies on the ground: painted as seen from straight above; the page squeezes it onto the ground plane
//   along    travels: painted along +x from its pivot; the page lays it along a projected line at its own width
//   upright  stands or flies: a side view with its foot at the pivot
// A cell that is drawn on in time travels along one axis: 'x', 'up' or 'down'.
import {writeFileSync, mkdirSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {P, chance} from '../../../../board/baked/kit.mjs';
import {vocabulary} from './cells.mjs';
import {wonders} from './wonders.cells.mjs';
import {gods} from './gods.cells.mjs';
import {duel} from './duel.cells.mjs';
import {dragons} from './dragons.cells.mjs';
import {spearfire} from './spearfire.cells.mjs';
import {tower2} from './tower2.cells.mjs';
import {ring2} from './ring2.cells.mjs';
// SET=wonders bakes the large brushwork of the great moments instead (wonders.cells.mjs -> baked/wonders.webp, wonders.json)
const WONDERS = process.env.SET === 'wonders';
// SET=gods bakes the true-form feats of the ten generals (gods.cells.mjs -> baked/gods.webp, gods.json)
const GODS = process.env.SET === 'gods';
// SET=duel bakes the stage-final bosses' set pieces for their night arenas (duel.cells.mjs -> baked/duel.webp, duel.json)
const DUEL = process.env.SET === 'duel';
// SET=dragons bakes 九龙神火罩's fire dragons round a painted hood (dragons.cells.mjs -> baked/dragons.webp, dragons.json)
const DRAGONS = process.env.SET === 'dragons';
// SET=spearfire bakes 火尖枪 in brush (spearfire.cells.mjs -> baked/spearfire.webp, spearfire.json)
const SPEARFIRE = process.env.SET === 'spearfire';
// SET=tower2 bakes 玲珑宝塔 in brush (tower2.cells.mjs -> baked/tower2.webp, tower2.json)
const TOWER2 = process.env.SET === 'tower2';
// SET=ring2 bakes 乾坤圈 in brush (ring2.cells.mjs -> baked/ring2.webp, ring2.json)
const RING2 = process.env.SET === 'ring2';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// OUTDIR=<dir>: a trial bake written there instead of ../baked (direction sheets before a set is baked for the game)
const BAKED = process.env.OUTDIR || join(root, 'baked');
const sharp = createRequire(join(root, '../../../../package.json'))('sharp');
const {arc, spline, clamp} = P.util;

const define = {
  materials: {
    pigment: {base: 'gouache', note: 'mineral colour in glue: opaque, matte, laid once', body: 1.0, ridges: .2, grain: .05, level: .25, gloss: .04, dry: .3, reach: 0, open: .1, bury: .8},
    thick: {base: 'gouache', note: 'the same, loaded: stands up from the paper', body: 1.7, ridges: .24, level: .15, gloss: .05, dry: .2, reach: 0, open: .05, bury: .95},
    scumble: {base: 'gouache', note: 'almost dry: catches the tooth', body: .35, opacity: .8, ridges: .1, grain: .12, gloss: .02, dry: .5, reach: 0, open: 0},
    chalk: {base: 'charcoal', note: 'gone almost dry: it only catches the tooth of the paper (飞白)', opacity: .8, dry: 1.0, charge: .62},
    wash: {base: 'gouache', note: 'ink or colour let down with water', body: .12, opacity: .5, ridges: .05, grain: .14, gloss: 0, dry: .55, reach: 0, open: 0, bury: .2},
    wet: {base: 'gouache', note: 'colour with much water in it: runs long, lies flat, pools', body: .55, ridges: .07, grain: .02, level: .85, gloss: .22, sharp: .5, dry: .04, reach: 0, open: .1, bury: .6},
    metal: {base: 'shell gold', note: 'powdered bronze in glue', body: .5, ridges: .1, level: .5, gloss: .5, sharp: .5, metal: .7, dry: .08, reach: 0, bury: .8, flake: {amount: .15, hue: 40, spread: .05, chroma: .4, size: .4, sparkle: .6, sheen: 0}},
    heavy: {base: 'gouache', note: 'ink ground thick: a slab', body: 2.2, ridges: .3, level: .1, gloss: .1, dry: .12, reach: 0, open: .05, bury: 1},
  },
  brushes: {
    big: {base: 'round', note: 'a large pointed brush, fully loaded: swells and thins with the hand', clump: 3, streak: 1.1, wobble: .25, var: .06},
    blunt: {base: 'flat', note: 'a worn flat brush: square ends (斧劈)', clump: 4, streak: 1.0, rag: 7, wobble: .5, taper: .15},
    full: {base: 'filbert', note: 'a full filbert', clump: 4, streak: .7, wobble: .2},
    drag: {base: 'dry', note: 'a stiff dry brush', streak: 1.7, wobble: .6},
    dab: {base: 'round', note: 'a round, pressed and lifted', wobble: .2, clump: 4, streak: .4},
    line: {base: 'liner', note: 'a rigger', reach: 0, wobble: .15},
    rule: {base: 'liner', note: 'a rigger drawn fast and straight (铁线)', reach: 0, wobble: 0, var: .05},
    dye: {base: 'filbert', note: 'a soft wide brush laying dye on silk: no streaks (the banner\'s cloth)', clump: 1, streak: 0, wobble: .1, var: .02},
  },
};
const LAMP = {base: 'raking', relief: .75, contrast: .36, shadow: .12, cavity: .06};
const GROUND = color => ({kind: 'paper', color, tooth: .24, vary: 0, gloss: 0});

// ART-DIRECTION section 4, each as the two tones a brush carries (lit side warmer, shaded cooler)
export const PAINT = {
  red: ['#B8321F', '#9A2616'], redHot: ['#C8402A', '#B8321F'], redDeep: ['#8E2417', '#701A10'],
  white: ['#F4EEDF', '#E9E1CE'], ink: ['#1B1512', '#35302B'], inkMid: ['#35302B', '#6B645C'], inkPale: ['#6B645C', '#857E73'], inkClear: ['#A69F94', '#B5AEA2'],
  gold: ['#B08A3C', '#8E6D2C'], goldHi: ['#C6A04E', '#B08A3C'],
  blue: ['#2F4F7A', '#26426A'], blueHi: ['#48698F', '#2F4F7A'], bluePale: ['#7F95AE', '#6C849F'],
  green: ['#3F7D6A', '#346A59'], greenHi: ['#55907C', '#3F7D6A'],
  ochre: ['#A07C46', '#86673A'], ochreHi: ['#B8945A', '#A07C46'],
  // the temple mural's minerals laid thick (孔宣's five lights, the lead: gorgeous, mineral not neon): malachite, azurite,
  // vermilion, orpiment, lead white, and gold leaf
  malachite: ['#4C9A4A', '#2F7436'], azurite: ['#2F64C0', '#1F4A98'], vermilion: ['#E24A2C', '#C4361E'],
  orpiment: ['#EDB83C', '#D49C24'], leadWhite: ['#F8F3E6', '#EDE5D0'], goldLeaf: ['#E8C060', '#C99A3C'],
};
// Two sheets: main at 1.5 px a unit (loaded strokes whose edges are seen), soft at 1 px a unit (dry, pale, broken)
const pages = RING2 ? {ring2: {scale: 1.6, w: 2400, q: 82, cells: []}} : TOWER2 ? {tower2: {scale: 1.6, w: 2400, q: 82, cells: []}} : SPEARFIRE ? {spearfire: {scale: 1.6, w: 2400, q: 82, cells: []}} : DRAGONS ? {dragons: {scale: 1.6, w: 2400, q: 80, cells: []}} : DUEL ? {duel: {scale: 1.1, w: 3000, q: 80, cells: []}} : GODS ? {gods: {scale: 1.3, w: 3100, q: 80, cells: []}} : WONDERS ? {wonders: {scale: 1.6, w: 2400, q: 80, cells: []}} : {main: {scale: 1.5, w: 1600, q: 76, cells: []}, soft: {scale: 1, w: 1400, q: 72, cells: []}, big: {scale: .5, w: 1900, q: 70, cells: []}};
const PAGE_NO = {main: 0, soft: 1, big: 2, wonders: 0, gods: 0, duel: 0, dragons: 0, spearfire: 0, tower2: 0, ring2: 0}, FILE = {ring2: 'ring2.webp', tower2: 'tower2.webp', spearfire: 'spearfire.webp', dragons: 'dragons.webp', duel: 'duel.webp', main: 'fx-main.webp', soft: 'fx-soft.webp', big: 'fx-big.webp', wonders: 'wonders.webp', gods: 'gods.webp'};
/** box: [x0, y0, x1, y1] round the pivot; axis: 'x' | 'up' | 'down' | '' */
function cell(name, box, axis, paint, page = 'main') {
  const even = v => Math.ceil(v / 4) * 4;
  pages[page].cells.push({name, box, axis, paint, w: even(box[2] - box[0]), h: even(box[3] - box[1]), px: -box[0], py: -box[1]});
}
const pts = (f, n = 14) => Array.from({length: n + 1}, (_, i) => f(i / n));
const off = (path, d) => path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d] });
const part = (path, a, b) => path.slice(Math.round(a * (path.length - 1)), Math.round(b * (path.length - 1)) + 1);
const strokeAt = (x, y, ang, len, curv = 0, n = 6) => arc(x - Math.cos(ang) * len / 2, y - Math.sin(ang) * len / 2, ang, len, curv, n);

(RING2 ? ring2 : TOWER2 ? tower2 : SPEARFIRE ? spearfire : DRAGONS ? dragons : DUEL ? duel : GODS ? gods : WONDERS ? wonders : vocabulary)({cell, PAINT, pts, off, part, strokeAt, spline});

/* ---------- pack: shelves, tallest first ---------- */
const PAD = 4;
function pack(pg) {
  let x = PAD, y = PAD, shelf = 0;
  for (const c of [...pg.cells].sort((a, b) => b.h - a.h || b.w - a.w)) {
    if (x + c.w + PAD > pg.w) { x = PAD; y += shelf + PAD; shelf = 0 }
    c.x = x; c.y = y; x += c.w + PAD; shelf = Math.max(shelf, c.h);
  }
  pg.h = Math.ceil((y + shelf + PAD) / 4) * 4;
}
function surface(pg, color) {
  const s = P.create({width: pg.w, height: pg.h, scale: pg.scale, ground: GROUND(color), seed: 5, define, light: LAMP});
  pg.cells.forEach((c, i) => {
    const ch = chance(9100 + i * 37 + c.name.length * 13), ox = c.x + c.px, oy = c.y + c.py;
    const st = (material, brush, path, o = {}) => {
      const cmd = {material, brush, path: path.map(p => [p[0] + ox, p[1] + oy])};
      if (o.w !== undefined) cmd.width = o.w;
      if (o.c) { cmd.color = P.color(o.c[0]); cmd.color2 = P.color(o.c[1]) }
      if (o.a !== undefined) cmd.opacity = o.a;
      if (o.pr) cmd.pressure = o.pr;
      if (o.press !== undefined) cmd.press = o.press;
      if (o.load !== undefined) cmd.load = o.load;
      if (o.corners) cmd.spline = false;   // a path drawn with its corners (cracks); new, so cells written before keep their curves
      s.paint(cmd);
    };
    // beyond strokes (washes, blooms, thrown ink): fills, dots and drying, in the cell's own units; the cells that do not use them
    // are painted as before
    const sh = (pts) => pts.map(p => [p[0] + ox, p[1] + oy]);
    const fl = (material, shape, o = {}) => s.fill({material, shape: sh(shape), ...(o.c ? {color: P.color(o.c[0]), color2: P.color(o.c[1])} : {}), ...(o.a !== undefined ? {opacity: o.a} : {}), ...(o.soft !== undefined ? {soft: o.soft} : {}), ...(o.uneven !== undefined ? {uneven: o.uneven} : {}), ...(o.scale !== undefined ? {scale: o.scale} : {})});
    const dot = (material, at, r, o = {}) => s.dot({material, at: [at[0] + ox, at[1] + oy], r, ...(o.c ? {color: P.color(o.c[0])} : {}), ...(o.a !== undefined ? {opacity: o.a} : {}), ...(o.soft !== undefined ? {soft: o.soft} : {})});
    c.paint(st, {...ch, fl, dot, flow: (t) => s.flow(t), dry: (k = 1, still = false) => s.dry(k, still)});
  });
  s.dry();
  return s;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(BAKED, {recursive: true});
  const json = {pages: {}, cells: {}}, only = process.env.ONLY;
  for (const [pname, pg] of Object.entries(pages)) {
    if (only && only !== pname) continue;
    const t0 = performance.now(); pack(pg);
    // cover from the pigment itself (over white minus over black); colour as the lamp shows it over black
    const k = surface(pg, '#000000'), w = surface(pg, '#ffffff');
    k.render();
    const W = k.pxWidth, H = k.pxHeight, B = k.buffers, Wh = w.buffers, lit = k.pixels, out = Buffer.alloc(W * H * 4), S = pg.scale;
    for (let i = 0; i < W * H; i++) {
      const a = clamp(1 - ((Wh.CR[i] - B.CR[i]) + (Wh.CG[i] - B.CG[i]) + (Wh.CB[i] - B.CB[i])) / 3, 0, 1);
      if (a < .02) continue;
      for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.min(255, Math.round(lit[i * 4 + c] / a));
      out[i * 4 + 3] = Math.round(a * 255);
    }
    for (const c of pg.cells) {      // trim every cell to its paint
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = Math.round(c.y * S); y < Math.round((c.y + c.h) * S); y++) for (let x = Math.round(c.x * S); x < Math.round((c.x + c.w) * S); x++) if (out[(y * W + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
      if (x1 < 0) { console.warn('empty cell', c.name); continue }
      x0 = Math.max(Math.round(c.x * S), x0 - 1); y0 = Math.max(Math.round(c.y * S), y0 - 1); x1 = Math.min(Math.round((c.x + c.w) * S), x1 + 2); y1 = Math.min(Math.round((c.y + c.h) * S), y1 + 2);
      // [page, sx, sy, sw, sh (pixels), pivot x, pivot y (units from the trimmed corner), w, h (units), axis]
      json.cells[c.name] = [PAGE_NO[pname], x0, y0, x1 - x0, y1 - y0, +(c.x + c.px - x0 / S).toFixed(2), +(c.y + c.py - y0 / S).toFixed(2), +((x1 - x0) / S).toFixed(2), +((y1 - y0) / S).toFixed(2), {x: 1, up: 2, down: 3}[c.axis] || 0];
    }
    const file = FILE[pname], img = sharp(out, {raw: {width: W, height: H, channels: 4}});
    await img.clone().webp({quality: +(process.env.Q || pg.q), alphaQuality: +(process.env.AQ || 60), effort: 6}).toFile(join(BAKED, file));
    json.pages[pname] = {file, scale: S, w: W, h: H};
    if (process.env.ATLAS) { const labels = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${pg.cells.map(c => `<text x="${c.x * S + 4}" y="${c.y * S + 11 * S}" font-family="Menlo" font-size="${Math.round(8 * S)}" fill="#6B645C">${c.name}</text>`).join('')}</svg>`;
      await sharp({create: {width: W, height: H, channels: 3, background: '#EFE7D6'}}).composite([{input: await img.png().toBuffer()}, {input: Buffer.from(labels)}]).png().toFile(join(root, 'review', `_atlas-${pname}.png`)); }
    console.log(`${file} ${W}x${H} ${pg.cells.length} cells ${((performance.now() - t0) / 1000).toFixed(1)} s`);
  }
  if (!only) writeFileSync(join(BAKED, RING2 ? 'ring2.json' : TOWER2 ? 'tower2.json' : SPEARFIRE ? 'spearfire.json' : DRAGONS ? 'dragons.json' : DUEL ? 'duel.json' : GODS ? 'gods.json' : WONDERS ? 'wonders.json' : 'atlas.json'), JSON.stringify(json));
}
