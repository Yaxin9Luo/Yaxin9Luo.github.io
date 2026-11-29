// The ground of a run, in three scenes that follow the eastern campaign (PLAN-CAMPAIGN section 7): outside Xiqi (西岐),
// the passes (东征诸关), and the crossing at Mengjin up to the walls of Zhaoge (孟津 · 朝歌), as blue-green landscape.
// setStretch(scene) changes scene (its files load on first use; preload(scene) ahead); march(t, to) is the 3-5 s change
// between stretches: mist closes, the far band crosses over, the next scene is laid under the mist, the mist opens.
// What it draws, back to front (drawBase): the paper; the land's wash (one picture of the whole field at a quarter size);
// the river of this run's course; the pieces that lie (fields, meadows, rises, tracks, the landmarks' grounds); mist
// lying in bands; and the far band at the top of the screen (Mount Qi and the walls of Xiqi over the mist), which looms
// larger the further north the camera is. drawTone lays the hour and the weather over all of it; drawOver lays falling
// rain or snow over the figures. What stands (trees, rocks, landmarks) is in `props`, sorted with the figures by index.js.
// Which course, mirror, weather, hour, and where everything lies come from layout.js by the game's seed (setSeed).
// Baked by gen/xiqi.gen.mjs scene=<name> into baked/<scene>/; the painted pieces by imagegen/cut.mjs into baked/xiqi/paint*. The marks (warnings, pickups) still come from baked/field.json + marks.webp.
import { layoutOf, WORLD as W0 } from './layout.js';

const FILES = { field: new URL('./baked/field.json', import.meta.url).href, marks: new URL('./baked/marks.webp', import.meta.url).href, grain: new URL('./baked/grain.webp', import.meta.url).href };
const JSONS = import.meta.glob('./baked/*/*.json', { query: '?url', import: 'default', eager: true }), PICS = import.meta.glob('./baked/*/*.webp', { eager: true, query: '?url', import: 'default' });
const url = (scene, name) => PICS[`./baked/${scene}/${name}`], jurl = (scene, name) => JSONS[`./baked/${scene}/${name}`];
export const SCENES = ['xiqi', 'passes', 'mengjin'];
const PAINT = { xiqi: ['paint', 'paint-xiqi'], passes: ['paint', 'paint-xiqi', 'paint-passes'], mengjin: ['paint', 'paint-xiqi', 'paint-mengjin'] };   // painted atlases each scene draws from (in baked/xiqi/)
const bitmap = async (src) => { const r = await fetch(src); if (!r.ok) throw new Error('muye art: cannot load ' + src); return createImageBitmap(await r.blob()); };
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const DOORS = { 'pt-gate': { cell: 'gd-open0', open: true, foot: [770, 640], s: 0.95, rects: [[683, 478, 847, 642]] } };
// the gate of Zhaoge (imagegen/raw/z1-gate.png, rigs.json 'citygate'): its three mouths are holes in the standing piece; the painted
// passages (gd-in0..2) stand behind them at the wall's line - 60, so a figure between the two is seen through the mouth and passes
// under the lintel when it crosses the wall's line. Source px -> world: (x - 740) * 0.9 across, (y - 606) * 0.9 up from the foot.
export const CITYGATE = { foot: [740, 606], s: 0.9, holes: [[590, 496, 646, 598], [692, 479, 775, 607], [814, 497, 878, 607]], back: 60, open: 1.0 };
const cgRect = ([x0, y0, x1, y1]) => [(x0 - CITYGATE.foot[0]) * CITYGATE.s, (y0 - CITYGATE.foot[1]) * CITYGATE.s, (x1 - x0) * CITYGATE.s, (y1 - y0) * CITYGATE.s];
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const WORLD = W0, CELL = 620, STAND = 1;
// The day: the paper's tone and one colour screened over the ground for the ink's temperature. Figures are not tinted.
// Evening is never a hue: the paper goes warmer and greyer from 0.62, and in the last tenth dims to a warm grey.
// `far` is how much the far ground (the top of the view) is cooled and darkened: a veil, strongest at the top edge.
export const TIME = { keys: [0, 0.4, 0.62, 0.9, 1], paper: [[233, 230, 219], [239, 231, 214], [239, 231, 214], [228, 219, 203], [204, 194, 178]], temper: [[5, 10, 20], [0, 0, 0], [0, 0, 0], [8, 5, 2], [12, 7, 3]], far: [0.25, 0, 0, 0.7, 1] };
// the hour a run begins at, as a point on that day; the run's own time (setTime, 0..1 over a stretch) moves it on by SPAN
const HOUR = { dawn: 0.0, day: 0.42, dusk: 0.84 }, SPAN = 0.32;
// the weather, as what it does to the ground: a veil of paper (mist, snow), a cooler darker ground (rain), what falls
const WEATHER = { clear: {}, mist: { veil: 0.2, farVeil: 0.55 }, dust: { veil: 0.14, tint: [240, 228, 204], farVeil: 0.5, fall: 'dust' }, rain: { dim: [214, 220, 226], fall: 'rain' }, snow: { veil: 0.5, fall: 'snow', farVeil: 0.35, dim: [236, 240, 246] } };
// What falls, as data, for a renderer that draws it itself (the WebGL2 path): per kind, layers of particles in screen space.
// count: per 1440 x 900 CSS px; size: CSS px [min, max] (rain: streak length; snow: flake radius); speed: CSS px a second down
// the screen; drift: px a second to the right (wind blows left: negative); slant: dx per dy of a rain streak; colour, alpha.
// The ground also lays its own veil and dim fills (drawTone) for each kind; those stay on the ground layer.
// wind: -1..1, negative blows left (the field's wind always blows left)
const WIND = { rain: -0.3, snow: -0.15, dust: -0.85, mist: -0.1, clear: 0 };
export const FALL = {
  rain: { layers: [{ count: 180, size: [14, 36], width: [0.6, 1.3], speed: 620, drift: -174, slant: -0.28, colour: '#282E38', alpha: 0.3 }, { count: 110, size: [22, 58], width: [0.9, 1.8], speed: 900, drift: -252, slant: -0.28, colour: '#282E38', alpha: 0.22 }], splash: { onWater: true, rings: 40 } },
  snow: { layers: [{ count: 320, size: [1.6, 4.2], speed: 46, drift: -12, sway: 30, swayHz: 0.11, colour: '#FFFDF8', alpha: 1 }, { count: 160, size: [2.6, 7], speed: 80, drift: -20, sway: 40, swayHz: 0.09, colour: '#FFFDF8', alpha: 0.85 }] },
  dust: { layers: [{ count: 90, size: [30, 90], width: [0.5, 1.1], speed: 40, drift: -520, slant: -6, colour: '#9C8360', alpha: 0.28 }] },
  mist: { layers: [] }, clear: { layers: [] },
};
// where the landmarks are (world x, y): the first of each kind, and the first ford. Filled by setSeed, kept as one object.
export const LANDMARKS = {};

export async function loadGround(step = () => {}, seed = 7, firstScene = 'xiqi') {
  const field = await fetch(FILES.field).then((r) => r.json()); step();
  const KY = field.ky;
  const [marksImg, grain] = await Promise.all([FILES.marks, FILES.grain].map((u) => bitmap(u).then((b) => { step(); return b; })));
  // the code-painted atlases (shared by every scene) and the painted ones, loaded once each
  const atlases = {}; const atlas = (name) => atlases[name] || (atlases[name] = (async () => { const j = jurl('xiqi', name + '.json'); if (!j) return null; const a = await fetch(j).then((r) => r.json()); a.img = await bitmap(url('xiqi', name + '.webp')); return a; })());
  const xmeta = await fetch(jurl('xiqi', 'xiqi.json')).then((r) => r.json());
  const [groundImg, propsImg, mistImg] = await Promise.all(['ground.webp', 'props.webp', 'mist.webp'].map((n) => bitmap(url('xiqi', n))));
  const CODE_G = { ...xmeta.ground, img: groundImg }, CODE_P = { ...xmeta.props, img: propsImg }, MIST = { ...xmeta.mist, img: mistImg };
  // a scene's own files: its far band and, per course, its land and water tiles (a course's pictures load when it is needed)
  const bundles = {}, done = {};
  const bundle = (scene) => bundles[scene] || (bundles[scene] = (async () => { const meta = scene === 'xiqi' ? xmeta : await fetch(jurl(scene, scene + '.json')).then((r) => r.json());
    const [far, ...paints] = await Promise.all([bitmap(url(scene, 'far.webp')), ...PAINT[scene].map(atlas)]); return (done[scene] = { scene, meta, far, paints: paints.filter(Boolean), courses: {} }); })());
  const course = (B, ci) => B.courses[ci] || (B.courses[ci] = Promise.all([bitmap(url(B.scene, B.meta.land.files[ci])), ...B.meta['river' + ci].map((t) => bitmap(url(B.scene, t.file)).then((img) => ({ ...t, img })))]).then(([land, ...tiles]) => { B.courses[ci].ready = { land, tiles }; return B.courses[ci].ready; }));

  const G = { skip: new Set() }, gates = new Map(), upQ = [], upDone = new WeakSet(); let L = null, B = null, cur = null, scene = firstScene, seedNow = seed, time = 0.5, light = 0.5, weather = WEATHER.clear, now = 0, spent = new Set();
  let marchT = -1, marchTo = null, marchFrom = null;
  let laid = null;   /* the scene whose layout, files and upload queue are all in (G.warmed) */
  // a new field is laid only once its pictures are on the GPU, one a frame (the old field keeps drawing meanwhile, under a march's
  // mist or a staged start's held clock): laid at once, its land and every visible tile went up in the same frame (23-79 ms)
  const drains = []; const drained = (ims) => new Promise((ok) => drains.push([ims, performance.now() + 4000, ok]));
  async function relayout() {
    const want = scene, seedW = seedNow; laid = null;
    const L2 = layoutOf(seedW, want), B2 = await bundle(want), cur2 = await course(B2, L2.course);
    const ims = [cur2.land, ...cur2.tiles.map((t) => t.img), B2.far, ...B2.paints.map((a) => a.img)].filter((im) => im && !upDone.has(im));
    for (const im of ims) { upDone.add(im); upQ.push(im); }   /* to the GPU one a frame, not on first sight in the fight; its painted atlases too (a landmark first seen in a duel cost 440 ms) */
    if (L && ims.length) await drained(ims);
    if (scene !== want || seedNow !== seedW) return;   /* a newer field was asked for meanwhile: it lays itself */
    L = L2; G.layout = L; B = B2;
    // pieces that lie, pieces that stand (with what index.js reads: stem, cell, x, y, flip, r, type)
    G.patches = L.patches.map((p) => ({ ...p }));
    G.props = L.props.map((p) => ({ ...p, stem: p.cell.replace(/\d+$/, ''), type: 'prop', r: p.r ?? ((findCell(p.cell, true) || [])[7] || 16) }));
    for (const k in LANDMARKS) delete LANDMARKS[k];
    for (const p of L.places) if (!LANDMARKS[p.kind]) LANDMARKS[p.kind] = [p.x, p.y];
    if (L.waters[0] && L.waters[0].fords[0]) LANDMARKS.ford = L.waters[0].fords[0];
    weather = WEATHER[L.weather] || WEATHER.clear; setLight(); spent = new Set(); gates.clear();
    cur = cur2; laid = want;
  }
  G.setSeed = async (s) => { if (L && seedNow === s) return; seedNow = s; await relayout(); };
  /** change scene ('xiqi' | 'passes' | 'mengjin'): the field of this seed in that scene */
  /** a gate of the passes or of Zhaoge opening (rules: g.gates, event gateOpen): setGate(id, open); the doors cross over in 0.9 s */
  // ---- the duel arenas (rules: duel-events.md). setArena({x, y, r, phase 0..2, kind}) on the rules' `arena` event (scene
  // '<kind>:<phase>'), arenaBeat(hold) on `duelPhase`, setArena(null) on `duelEnd`. The field turns into it as an ink wash spreading from
  // where he landed (1.6 s), and drains back; the field's own things fade with it. Value (agreed with the effects, 绀纸金泥): a deep
  // disc, so lead white, gold and the patterns' colours are the brightest things. One row per boss: its atlas (loaded by preloadDuel(kind),
  // not with the scene), its seal, its rim pieces, and per phase the disc, the ink outside, the sky band and its flags.
  const ARENAS = {
    wenzhong: { atlas: 'paint-duel', seal: 'wz-seal0', gold: true, rims: { std: { pre: 'wz-std', n: 5, every: 1, rr: 1.06, r: 16 }, pil: { pre: 'wz-pil', n: 4, every: 2, rr: 1.02, r: 40 } },
      phases: [{ disc: [104, 110, 142], ink: [40, 44, 66], sky: 'wz-sky0', top: [70, 76, 104], pool: [150, 160, 196], seal: 0.3, rim: 'std' },
        { disc: [88, 94, 132], ink: [26, 28, 48], sky: 'wz-sky0', top: [46, 50, 84], pool: [140, 152, 200], seal: 0.7, storm: true, rim: 'std' },
        { disc: [150, 104, 86], ink: [60, 30, 26], sky: 'wz-sky30', top: [110, 56, 40], pool: [200, 140, 96], seal: 0.25, rim: 'pil', low: false }] },
    // 孔宣 (69-71): 金鸡岭 at dusk; the five-coloured divine light fills the sky; his true form, the peacock. The ground stays a neutral
    // dark (umber, violet-slate, black-teal) so none of the five lights (青黄赤白黑) is lost against it
    kongxuan: { atlas: 'paint-duel-kx', seal: 'kx-seal0', gold: false, rims: { camp: { pre: 'kx-camp', n: 5, every: 1, rr: 1.06, r: 16 }, fea: { pre: 'kx-fea', n: 5, every: 1, rr: 1.05, r: 16 } },
      phases: [{ disc: [128, 108, 96], ink: [52, 38, 40], sky: 'kx-sky00', top: [112, 74, 70], pool: [214, 170, 140], seal: 0.1, rim: 'camp' },
        { disc: [100, 96, 116], ink: [34, 30, 44], sky: 'kx-cloud0', wide: true, top: [60, 52, 74], pool: [200, 196, 220], seal: 0.22, rim: 'camp', columns: true, breathe: true, glow: [[96, 168, 150], [214, 178, 84], [206, 84, 60], [236, 232, 220], [70, 70, 80]] },
        { disc: [84, 104, 104], ink: [22, 34, 36], sky: 'kx-cloud0', wide: true, fan: 'kx-tail0', top: [36, 60, 64], pool: [150, 200, 190], seal: 0.16, rim: 'fea', breathe: true }] },
    // 袁洪 (88-93): 梅山 in white mist; 八九玄功, his changes, in the wind; the 山河社稷图, the scroll's painted world. Values agreed
    // with the effects (grey ink and lead white; flying white; blue-green with gold): a mid stone, a darker cold stone, then the scroll's
    // aged tan silk with no blue-green or gold on the disc (those are the effects' inside the ring; the painted world is in the sky and rim)
    yuanhong: { atlas: 'paint-duel-yh', gold: false, rims: { mei: { pre: 'yh-mei', n: 5, every: 1, rr: 1.06, r: 16 }, gal: { pre: 'yh-gal', n: 5, every: 1, rr: 1.06, r: 16 }, scr: { pre: 'yh-scr', n: 5, every: 1, rr: 1.06, r: 16 } },
      phases: [{ disc: [122, 124, 108], ink: [30, 36, 46], sky: 'yh-sky00', wide: true, top: [70, 78, 88], pool: [206, 210, 204], seal: 0, rim: 'mei', mist: true, floor: 'yh-floor00' },
        { disc: [74, 94, 124], ink: [10, 16, 30], sky: 'yh-sky10', wide: true, shade: [110, 128, 170], top: [30, 40, 62], pool: [160, 170, 184], seal: 0, rim: 'gal', wind: true, floor: 'yh-floor10' },
        { disc: [166, 148, 118], ink: [50, 32, 34], sky: 'yh-sky20', wide: true, top: [60, 40, 38], pool: [232, 216, 184], seal: 0, rim: 'scr', unroll: true, floor: 'yh-floor20', brocade: 'yh-brocade0' }] },
    // 纣王 (95-97): the 午门 in full state by day; 垓心, ringed by the host of 周 (三十五骑, painted riders with life: `sway` bends them
    // on slow cycles, `stamp` a hoof now and then, with dust); 摘星楼 burning over the city at night, falling in at towerFall. Values
    // agreed with the effects (vermilion and gold; ink, gold and lead white; lead white, cinnabar and orpiment on night): a light warm
    // paving, a mid ochre earth, a dark cool ash, so the fire stays in the sky and on the rim and never on the fight
    zhouwang: { atlas: 'paint-duel-zw', gold: false, rims: { ban: { pre: 'zw-ban', n: 5, every: 1, rr: 1.06, r: 16, sway: 9, flag: 1.2 }, ride: { pre: 'zw-ride', n: 5, every: 1, at: 30, rr: 1.07, stag: 0.06, r: 16, sway: 6, flag: 2.2, stamp: true }, ruin: { pre: 'zw-ruin', n: 5, every: 1, rr: 1.06, r: 16, sway: 2 } },
      phases: [{ disc: [158, 150, 136], ink: [74, 38, 30], sky: 'zw-sky00', wide: true, top: [130, 84, 60], pool: [236, 214, 170], seal: 0, rim: 'ban', floor: 'zw-floor00' },
        { disc: [128, 116, 96], ink: [28, 34, 46], sky: 'zw-sky10', wide: true, top: [44, 50, 62], pool: [196, 196, 200], seal: 0, rim: 'ride', dust: true, floor: 'zw-floor10' },
        { disc: [76, 78, 86], solid: true, night: true, ink: [22, 14, 14], sky: 'zw-sky20', wide: true, top: [150, 52, 30], pool: [240, 150, 70], seal: 0, rim: 'ruin', fire: [236, 128, 48], ring: [150, 72, 34], lit: [108, 68, 52], heat: [150, 36, 14], tower: 'zw-tower0', floor: 'zw-floor20' }] } };
  const KIND = (a) => ARENAS[(a && a.kind) || 'wenzhong'] || ARENAS.wenzhong;
  // the five colours of 孔宣's light, one palette with the effects' lights and the bird (render-spike's fx.gen.mjs PAINT, first tone): wood, fire, earth, metal, water
  const FIVE = ['#4C9A4A', '#E24A2C', '#EDB83C', '#F8F3E6', '#2F64C0'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  // a column of light in one colour: brightest at its root, feathering out upward and at its sides; and a mote of the same light
  const columns = {}; const columnOf = (col) => { const key = col.join(); if (columns[key]) return columns[key]; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(64, 256);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = (i + 0.5) / 64 * 2 - 1, v = j / 255, sw2 = 0.5 + 0.5 * v, side = Math.exp(-u * u * 3.2 / (sw2 * sw2)), up = (0.42 + 0.58 * Math.pow(v, 0.8)) * Math.min(1, (1 - v) / 0.14), o = (j * 64 + i) * 4; im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = Math.round(255 * side * up * (0.85 + 0.15 * Math.sin(j * 0.21 + i * 0.05))); }
    x.putImageData(im, 0, 0); return (columns[key] = c); };

  let arena = null; const arenaSprites = {}, duelAtlases = {}, sealLines = {}, duelWant = {};
  // the seal's gold lines keyed out once (the painting's dusty ground dropped): drawn as lit lines on the dark disc (闻仲's thunder seal)
  // a seal in colours (孔宣's five rings) is kept mostly grey, so a lit light of the same colour is always the brightest of its colour on screen
  // the seal's lines: 闻仲's gold keyed out of the painting's dusty ground; 孔宣's five colours kept mostly grey (a lit light of the same
  // colour is then always the brightest of its colour on screen). Built in warm-up steps of 160 rows (1-3 ms each), not in one
  const sealSteps = (kind, A) => { const K = ARENAS[kind], q = A.cells[K.seal]; if (!q || sealLines[kind]) return []; const ROWS = 160; let c, x, im;
    const steps = [() => { c = document.createElement('canvas'); c.width = q[2]; c.height = q[3]; x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(A.img, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); im = x.getImageData(0, 0, q[2], q[3]); }];
    for (let r0 = 0; r0 < q[3]; r0 += ROWS) steps.push(() => { const d = im.data, i1 = Math.min(d.length, (r0 + ROWS) * q[2] * 4);
      if (K.gold) for (let i = r0 * q[2] * 4; i < i1; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], gold = Math.max(0, Math.min(1, ((r + g) / 2 - b - 18) / 40)) * (d[i + 3] / 255); d[i] = 244; d[i + 1] = 226; d[i + 2] = 170; d[i + 3] = Math.round(gold * 255); }
      else for (let i = r0 * q[2] * 4; i < i1; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; for (let j = 0; j < 3; j++) d[i + j] = l + (d[i + j] - l) * 0.22; } });
    steps.push(() => { x.putImageData(im, 0, 0); sealLines[kind] = c; im = null; }); return steps; };
  // warm an arena ahead, one step a frame (drawBase), once its atlas has decoded: each phase's sprites built, and every image the
  // arena draws used once at 1 px off-screen, so neither the building nor the first upload falls on the duel's first frames
  let lastBase = 0, skipped = 0; let warm = []; G.warmDuel = (kind = 'wenzhong') => { const A = duelAtlases[kind]; if (!A) return; const push = (f) => warm.push([kind, f]); for (const f of sealSteps(kind, A)) push(f); const RINGS = (ph) => { const A = ARENAS[kind].phases[ph]; return ['disc', 'ink', 'pool'].concat(A.ring ? ['ring'] : [], A.lit ? ['lit', 'litall'] : [], A.heat ? ['heat', 'heatall'] : []); }; for (let ph = 0; ph < 3; ph++) for (const t of RINGS(ph)) push(() => arenaSprite(kind, ph, t));
    push((ctx) => { if (ctx.prewarm) ctx.prewarm(A.img); else ctx.drawImage(A.img, 0, 0, 2, 2, -4, -4, 2, 2); });   /* the renderer takes a big atlas up in 512-row strips, one a frame */ for (let ph = 0; ph < 3; ph++) for (const t of RINGS(ph)) push((ctx) => ctx.drawImage(arenaSprite(kind, ph, t), 0, 0, 2, 2, -4, -4, 2, 2));
    push((ctx) => { if (sealLines[kind]) ctx.drawImage(sealLines[kind], 0, 0, 2, 2, -4, -4, 2, 2); ctx.drawImage(bolt, 0, 0, 2, 2, -4, -4, 2, 2); ctx.drawImage(doom, 0, 0, 1, 2, -4, -4, 1, 2); });
    const K = ARENAS[kind]; if (K.phases.some((ph) => ph.columns || ph.glow)) for (const col of FIVE) push((ctx) => { ctx.drawImage(columnOf(col), 0, 0, 2, 2, -4, -4, 2, 2); ctx.drawImage(glowOf(col), 0, 0, 2, 2, -4, -4, 2, 2); });
    for (const ph of K.phases) for (const col of ph.glow || []) push((ctx) => ctx.drawImage(glowOf(col), 0, 0, 2, 2, -4, -4, 2, 2));   /* the rim's own glow colours */
    for (const ph of K.phases) if (ph.fan) push((ctx) => { const F = fanOf(ph.fan, kind); if (F) ctx.drawImage(F, 0, 0, 2, 2, -4, -4, 2, 2); }); };
  // nothing is loaded or warmed for another boss or scene while a duel is on (an atlas upload is 250-850 ms in the game's busy GL
  // context at dpr 2): the callers ask every frame, so a request in a duel just comes again after it
  // G.warmed(kind): resolves once the boss's arena is wholly warm (atlas in, every warm-up step drawn) and the scene he fights in
  // is laid with its uploads done: a staged start (?boss=) holds the clock on it, so nothing of the ground is first drawn as he lands
  const waiters = []; G.warmed = (kind = 'wenzhong', where = null) => { if (!ARENAS[kind]) kind = 'wenzhong'; G.preloadDuel(kind); return new Promise((ok) => waiters.push([kind, ok, where])); };
  const ready = (kind, where) => !!duelAtlases[kind] && !warm.some((e) => e[0] === kind) && laid === scene && (!where || scene === where) && !upQ.length;
  G.warmLeft = (kind) => (kind && !duelAtlases[kind] ? 1 : 0) + warm.filter((e) => !kind || e[0] === kind).length;   /* 0 once a boss's atlas is in and every step drawn (tests, the ?boss= entry) */
  const inDuel = () => !!arena && arena.leave == null;   /* G.holdWarm (art/index.js): the run's first seconds with foes on the field */
  G.prefetchDuel = (kind = 'wenzhong') => { const K = ARENAS[kind]; return K ? atlas(K.atlas) : Promise.resolve(null); };   /* fetched and decoded only (loadArt, under the loading bar): its upload and warm-up start on the title's first frames */
  G.preloadDuel = (kind = 'wenzhong') => { if (!ARENAS[kind]) kind = 'wenzhong'; const K = ARENAS[kind];   /* a boss with no arena of his own uses 闻仲's (setArena) */ if (!duelWant[kind] && inDuel() && arena.kind !== kind) return Promise.resolve(); return duelWant[kind] || (duelWant[kind] = atlas(K.atlas).then((a) => { if (!a) return; duelAtlases[kind] = a; G.warmDuel(kind); })); };
  // a tower end (纣王: towerFall) keeps the arena after duelEnd: the run is won and the end sheet comes up over the ring at night,
  // the tower's ruin burning low where it fell (no drain to the day field); dropArena() clears it at once (a new run)
  G.setArena = (a) => { if (!a) { if (arena && arena.leave == null && arena.fallT == null) arena.leave = now; return; } const kind = ARENAS[a.kind] ? a.kind : 'wenzhong'; G.preloadDuel(kind);
    if (!arena || arena.leave != null) { arena = { ...a, kind, phase: a.phase || 0, t0: now, pt: now, from: a.phase || 0, beat: -9, hold: 0, lastT: a.last ? now : null, fallT: null }; G.props = G.props.filter((p) => !p.arena).concat(arenaProps(arena)); G.props.sort((p, q) => p.y - q.y); }
    else { if ((a.phase || 0) !== arena.phase) { arena.from = arena.phase; arena.pt = now; } if (a.last && arena.lastT == null) arena.lastT = now; Object.assign(arena, a, { kind, phase: a.phase || 0 }); } };
  /** 纣王's end (rules: towerFall {hold}): the burning 摘星楼 in the sky band falls in over `hold` s; arenaState().towerFall is its clock */
  G.dropArena = () => { if (!arena) return; arena = null; G.props = G.props.filter((p) => !p.arena); };
  G.towerFall = (hold = 2.5) => { if (arena && arena.fallT == null) { arena.fallT = now; arena.fallHold = hold || 2.5; } };
  let occ = []; G.setOccluders = (list) => { occ = list || []; };   /* [x, y] of figures and warnings each frame of a duel (art/index.js): a rim piece fades while any stands behind it */
  /** 纣王's ringOfRiders (rules: its bands' `land`, centred on him, radius r): the painted riders the band reaches rear and recoil
   *  away from him, as if he cut outward through them (each once per band, a little after the one before, nearer first) */
  G.riderJolt = (x, y, r) => { if (!arena) return; for (const p of G.props) if (p.arena && KIND(arena).rims[p.arena] && KIND(arena).rims[p.arena].stamp) { const d = Math.hypot(p.x - x, p.y - y); if (d <= r + 70 && !(p.jolt > now - 0.6)) { p.jolt = now + Math.max(0, d - r * 0.6) / 900; p.jside = p.x >= x ? 1 : -1; } } };
  G.arenaBeat = (hold = 2.5) => { if (arena) { arena.beat = now; arena.hold = hold; } };
  // the scroll's unrolling (山河社稷图: a phase with `unroll`): its ground is revealed behind a vertical edge moving right to left over
  // 1.6 s from the phase's beat; the effects (render-spike) draw the roller, the silk's curled lip, its shadow and dust at x
  const UNROLL = 1.6; let unrollNow = null, fallNow = null;
  const unrollOf = (V) => { if (!arena || arena.leave != null || arena.from === arena.phase || !KIND(arena).phases[arena.phase].unroll) return null; const t = now - arena.pt; if (t >= UNROLL) return null; const u = smooth(0, UNROLL, t); return { u, x: V.W * (1 - u), dir: -1, h0: 0, h1: V.H }; };
  // a draw cropped to device x0 <= x <= x1 (no clip() in the GL context): drawImage and fillRect under an axis-aligned transform
  const cropX = (ctx, x0, x1) => { const di = ctx.drawImage, fr = ctx.fillRect, st = ctx.setTransform; let M = [1, 0, 0, 1, 0, 0];
    const span = (A, E, a, w) => { const X0 = A * a + E, X1 = A * (a + w) + E, lo = Math.max(Math.min(X0, X1), x0), hi = Math.min(Math.max(X0, X1), x1); if (hi <= lo) return null; const p = (X) => (X - E) / A; const q0 = p(A > 0 ? lo : hi), q1 = p(A > 0 ? hi : lo); return [(q0 - a) / w, (q1 - a) / w]; };   /* the kept part, as fractions of the destination */
    ctx.setTransform = function (...m) { M = m; return st.apply(this, m); };
    ctx.drawImage = function (img, ...r) { let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw, dh; if (r.length === 8) [sx, sy, sw, sh, dx, dy, dw, dh] = r; else if (r.length === 4) [dx, dy, dw, dh] = r; else { [dx, dy] = r; dw = sw; dh = sh; }
      const f = span(M[0], M[4], dx, dw); if (!f) return; return di.call(this, img, sx + sw * f[0], sy, sw * (f[1] - f[0]), sh, dx + dw * f[0], dy, dw * (f[1] - f[0]), dh); };
    ctx.fillRect = function (x, y, w, h) { const f = span(M[0], M[4], x, w); if (!f) return; return fr.call(this, x + w * f[0], y, w * (f[1] - f[0]), h); };
    return () => { ctx.drawImage = di; ctx.fillRect = fr; ctx.setTransform = st; }; };
  G.arenaState = () => (arena ? { x: arena.x, y: arena.y, r: arena.r, phase: arena.phase, kind: arena.kind, k: arenaK(), unroll: unrollNow, last: arena.lastT != null, towerFall: fallNow, tower: KIND(arena).phases.some((q) => q.tower) ? { x: arena.x + arena.r * 1.08, y: arena.y - arena.r * 0.25 } : null } : null);   /* tower: its foot in world px (纣王's 摘星楼), for a camera that wants it in frame */
  const arenaK = () => (!arena ? 0 : arena.leave != null ? 1 - smooth(0, 1.6, now - arena.leave) : smooth(0, 1.6, now - arena.t0));
  const beatK = () => (!arena || !arena.hold ? 0 : Math.max(0, Math.sin(Math.PI * clamp((now - arena.beat) / arena.hold))));
  // the rim: each group of the boss's pieces stands round the bound (every `every`-th of 16 places); a phase shows the group it names
  function arenaProps(a) { const K = KIND(a), out = []; for (const [grp, R] of Object.entries(K.rims)) { const n = R.at || 16; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * Math.PI * 2, rr = R.rr + (i % 2 ? R.stag || 0 : 0);   /* `at` places round the ring (16); `stag`: every other one a row further out */
      if (i % R.every) continue; const j = R.at ? (i * 3 + (i >> 3)) % R.n : Math.floor(i / R.every) % R.n; out.push({ cell: R.pre + j, x: Math.round(a.x + Math.cos(t) * a.r * rr), y: Math.round(a.y + Math.sin(t) * a.r * rr), flip: R.every > 1 ? 1 : Math.cos(t) < 0 ? -1 : 1, r: R.r, arena: grp, seed: i * 0.618 + j }); } } return out; }
  // drawn once per boss and phase: the disc (multiplied) with a brushed ink line at its front, its negative (ink outside), a light pool
  function arenaSprite(kind, ph, t) { const key = kind + ph + t; if (arenaSprites[key]) return arenaSprites[key]; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), A = ARENAS[kind].phases[ph], col = t === 'disc' ? A.disc : t === 'ink' ? A.ink : t === 'ring' ? A.ring || A.pool : t === 'lit' || t === 'litall' ? A.lit : t === 'heat' || t === 'heatall' ? A.heat : A.pool, far = t === 'heat' || t === 'heatall' ? HEAT : 1;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const dx = ((i + 0.5) / N * 2 - 1) * far, dy = ((j + 0.5) / N * 2 - 1) * far, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), e = 0.92 + 0.025 * Math.sin(th * 7 + 1.3) + 0.018 * Math.sin(th * 13 + 0.4) + 0.012 * Math.sin(th * 29 + 2.2) + 0.008 * Math.sin(th * 61 + 0.7), dry = 0.5 + 0.5 * Math.sin(th * 173 + d * 40);
      let a, r = col[0], g = col[1], b = col[2];
      if (t === 'disc') { a = d < e ? 1 : d < e + 0.02 ? 1 - (d - e) / 0.02 : 0; const dk = 1 - 0.28 * smooth(0.35, e, d); r *= dk; g *= dk; b *= dk; if (d > e - 0.025 && d < e + 0.01) { const m = 0.45 + 0.25 * dry; r *= m; g *= m; b *= m; } }   /* deeper toward the bound; a thin dark brushed line at the front */
      else if (t === 'ink') a = d < e ? 0 : Math.min(1, (d - e) / 0.03 * (0.75 + 0.25 * dry));
      else if (t === 'lit' || t === 'litall') { const pr = (dx * 0.97 - dy * 0.24); a = (d < e ? 1 : d < e + 0.02 ? 1 - (d - e) / 0.02 : 0) * (t === 'litall' ? 1 : smooth(-0.7, 0.85, pr)) * (0.85 + 0.15 * dry); }   /* toward the tower (north-east), or all of it */
      else if (t === 'heat' || t === 'heatall') { const td = Math.hypot(dx - 1.08, dy + 0.25); a = smooth(e, e + 0.06, d) * (t === 'heatall' ? Math.exp(-Math.max(0, d - 1) / 0.6) : Math.exp(-td / 0.75)) * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(th * 23 + d * 7))); }   /* streaked: smoke between the lights */   /* beyond the bound only: near the tower, or all round */
      else if (t === 'ring') a = smooth(0.62, 0.9, d / e) * (1 - smooth(0.95, 1, d / e)) * (0.8 + 0.2 * dry);   /* the outer third of the disc only */
      else { a = Math.pow(Math.max(0, 1 - d), 1.6); }
      const o = (j * N + i) * 4; im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = b; im.data[o + 3] = Math.round(a * 255); }
    x.putImageData(im, 0, 0); return (arenaSprites[key] = c); }
  // a small soft glow in a given colour (the five lights on 孔宣's rim), drawn once per colour
  const glows = {}; const glowOf = (col) => { const key = col.join(); if (glows[key]) return glows[key]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${col},0.95)`); g.addColorStop(0.5, `rgba(${col},0.4)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (glows[key] = c); };
  // a painting drawn whole across the sky (孔宣's tail), its left and right thirds faded into the night, baked once from its cell
  const fans = {}; const fanOf = (name, kind = arena && arena.kind) => { if (fans[name]) return fans[name]; const DA = duelAtlases[kind], q = DA && DA.cells[name]; if (!q) return null; const c = document.createElement('canvas'); c.width = q[2]; c.height = q[3]; const x = c.getContext('2d'); x.drawImage(DA.img, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
    x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, 0, q[2], 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, q[2], q[3]); return (fans[name] = c); };
  // the heat sprite covers HEAT times the disc's box; a long soft shadow stroke (a rim piece's, thrown by the burning tower)
  const HEAT = 2.6, shade = document.createElement('canvas'); shade.width = 128; shade.height = 16; { const c = shade.getContext('2d'), g = c.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, 'rgba(70,64,80,0.9)'); g.addColorStop(0.6, 'rgba(90,84,100,0.5)'); g.addColorStop(1, 'rgba(120,114,128,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(64, 8, 64, 7, 0, 0, Math.PI * 2); c.fill(); }
  // standing lightning for 闻仲's phase 1: a jagged lead-white bolt with a gold edge, drawn once
  const bolt = document.createElement('canvas'); bolt.width = 48; bolt.height = 512; { const c = bolt.getContext('2d'); let x = 24; const P = [[x, 0]]; for (let y = 24; y <= 512; y += 24 + (y * 7 % 17)) { x = 24 + ((y * 37) % 29) - 14; P.push([x, Math.min(512, y)]); }
    const line = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); P.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); }; line(10, 'rgba(214,186,96,0.35)'); line(5, 'rgba(236,226,190,0.8)'); line(2, 'rgba(252,250,242,1)'); }
  function drawArena(ctx, V) { const k = arenaK(); if (k <= 0.001) { if (arena && arena.leave != null) { arena = null; G.props = G.props.filter((p) => !p.arena); } return; }
    const K = KIND(arena), DA = duelAtlases[arena.kind]; if (!DA) return; const a = arena, D = V.dpr, z = V.z, ph = a.phase, u = smooth(0, 1.2, now - a.pt), cx = V.sx(a.x), cy = V.sy(a.y), bk = beatK(), leaving = a.leave != null;
    const U = unrollNow = unrollOf(V); fallNow = null;
    const lastK = a.lastT == null ? 0 : smooth(0, 1.5, now - a.lastT), fireK = 1 + 0.6 * lastK;   /* 纣王's last beat: the fire rises over 1.5 s (no new ground) */
    const lay = (fn) => { if (U) { let undo = cropX(ctx, -1e9, U.x); try { fn(a.from, 1); } finally { undo(); } undo = cropX(ctx, U.x, 1e9); try { fn(ph, 1); } finally { undo(); } } else if (u < 1 && a.from !== ph) { fn(a.from, 1 - u); fn(ph, u); } else fn(ph, 1); };   /* unrolling: the old phase left of the edge, the new one right of it */
    const [SA, SI] = [DA, DA.img], cell = (n) => SA.cells[n], P = (p) => K.phases[p];
    // the arena's ground: the disc grows from where he landed to the bound
    const grow = leaving ? 1 : Math.min(1, k * 1.3), rx = a.r * z * grow * 1.04, ry = rx * KY; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply';
    lay((p2, w) => { const A = P(p2), bq = A.brocade && cell(A.brocade);
      if (bq) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = w * k; const ts = 300 * z; for (let ty = (cy % ts) - ts; ty < V.H; ty += ts) for (let tx = (cx % ts) - ts; tx < V.W; tx += ts) ctx.drawImage(SI, bq[0], bq[1], bq[2], bq[3], tx, ty, ts + 1, ts + 1); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(96,78,86)'; ctx.fillRect(0, 0, V.W, V.H); }   /* the scroll's mounting brocade, the whole view (the silk lies over it) */
      ctx.globalCompositeOperation = bq || A.solid ? 'source-over' : 'multiply'; ctx.globalAlpha = w; ctx.drawImage(arenaSprite(a.kind, p2, 'disc'), cx - rx, cy - ry, rx * 2, ry * 2);
      const fq = A.floor && cell(A.floor); if (fq) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = w * 0.85; ctx.drawImage(SI, fq[0], fq[1], fq[2], fq[3], cx - rx * 0.98, cy - ry * 0.98, rx * 1.96, ry * 1.96); }   /* the ground's own painting: 梅山's stone, the wind-scoured rock, the scroll's silk */
      ctx.globalCompositeOperation = 'multiply'; }); ctx.globalCompositeOperation = 'source-over';
    // the thunder seal: its gold lines screened onto the dark (lit lead white and gold in phase 1, flaring on a beat)
    const q = cell(K.seal), SL = K.gold ? sealLines[a.kind] : null, SG = K.gold ? null : sealLines[a.kind]; if (q) { const sw = a.r * 1.6 * z * grow, sh = sw * KY; ctx.globalAlpha = 0.5 * k; ctx.globalCompositeOperation = 'multiply'; if (SG) ctx.drawImage(SG, cx - sw / 2, cy - sh / 2, sw, sh); else ctx.drawImage(SI, q[0], q[1], q[2], q[3], cx - sw / 2, cy - sh / 2, sw, sh); ctx.globalCompositeOperation = 'source-over';   /* the seal's carving, darkened into the ground */
      if (SL) lay((p2, w) => { const st = P(p2).storm, lit = P(p2).seal * (st ? 0.8 + 0.2 * Math.sin(now * 3) : 1) + 0.6 * bk; ctx.globalAlpha = Math.min(1, k * w * lit); ctx.drawImage(SL, cx - sw / 2, cy - sh / 2, sw, sh);
        if (st || bk > 0.01) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = Math.min(1, k * w * (st ? 0.22 : 0) + bk * 0.6); ctx.drawImage(SL, cx - sw / 2, cy - sh / 2, sw, sh); ctx.globalCompositeOperation = 'source-over'; } });
      else lay((p2, w) => { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = Math.min(1, k * w * (P(p2).seal * (P(p2).breathe ? 0.8 + 0.2 * Math.sin(now * 1.3) : 1) + 0.5 * bk)); if (SG) ctx.drawImage(SG, cx - sw / 2, cy - sh / 2, sw, sh); else ctx.drawImage(SI, q[0], q[1], q[2], q[3], cx - sw / 2, cy - sh / 2, sw, sh); ctx.globalCompositeOperation = 'source-over'; }); }   /* a seal in colours: screened up out of the dark, mostly grey (the lights own the colours) */
    // 摘星楼's fire light: the half of the disc toward the tower warmed from cool ash to a dull red-brown at the same value (hue, not
    // value: the effects' lead white and the cold souls keep their contrast), flickering; long cool shadows from the rim away from the
    // tower; at the last beat the warmth takes the whole disc
    lay((p2, w) => { const A = P(p2); if (!A.lit) return; const fl = 0.85 + 0.1 * Math.sin(now * 5.1) + 0.05 * Math.sin(now * 11.3); ctx.globalAlpha = k * w * 0.48 * fl; ctx.drawImage(arenaSprite(a.kind, p2, 'lit'), cx - rx, cy - ry, rx * 2, ry * 2);
      if (lastK > 0.001) { ctx.globalAlpha = k * w * 0.3 * lastK * fl; ctx.drawImage(arenaSprite(a.kind, p2, 'litall'), cx - rx, cy - ry, rx * 2, ry * 2); }
      const tx = a.x + a.r * 1.08, ty = a.y - a.r * 0.25; ctx.globalCompositeOperation = 'multiply'; for (const p of G.props) if (p.arena === A.rim) { const dx = p.x - tx, dy = p.y - ty, dl = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy * KY, dx), L2 = (220 + 120 * ((p.seed * 0.71) % 1)) * z * (1 + 0.05 * Math.sin(now * 4 + p.seed)), W2 = 34 * z;
        ctx.globalAlpha = k * w * 0.55; ctx.setTransform(Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang), V.sx(p.x), V.sy(p.y)); ctx.drawImage(shade, 0, -W2 / 2, L2, W2); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; });
    // 摘星楼's fire on the floor: a low warm pulse in the disc's outer third only (+3 L at most; never on the fight's middle)
    lay((p2, w) => { const A = P(p2); if (!A.ring) return; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = k * w * (0.05 + 0.025 * Math.sin(now * 1.7) + 0.015 * Math.sin(now * 4.3)) * fireK; ctx.drawImage(arenaSprite(a.kind, p2, 'ring'), cx - rx, cy - ry, rx * 2, ry * 2); ctx.globalCompositeOperation = 'source-over'; });
    /* figure lights are the effects' (render-spike: pale under the hero and generals, gold under the boss); the ground draws none */
    // ink outside the bound, once the wash has reached it
    const ko = leaving ? k : smooth(0.7, 1, k), Rx = a.r * z * 1.04, Ry = Rx * KY; if (ko > 0.01) { ctx.globalCompositeOperation = 'multiply'; lay((p2, w) => { if (P(p2).brocade) return; const img = arenaSprite(a.kind, p2, 'ink'), col = P(p2).ink; ctx.globalAlpha = ko * w; ctx.drawImage(img, cx - Rx, cy - Ry, Rx * 2, Ry * 2);
        ctx.fillStyle = `rgb(${col})`; ctx.fillRect(0, 0, V.W, Math.max(0, cy - Ry)); ctx.fillRect(0, cy + Ry, V.W, V.H); ctx.fillRect(0, cy - Ry, Math.max(0, cx - Rx), Ry * 2); ctx.fillRect(cx + Rx, cy - Ry, V.W, Ry * 2); }); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    // the heat: the dark beyond the ring lit red toward the burning tower (a light on the ground, not a glow sticker; none on the disc),
    // all round at the last beat
    if (ko > 0.01) lay((p2, w) => { const A = P(p2); if (!A.heat) return; const fl = 0.8 + 0.12 * Math.sin(now * 4.3) + 0.08 * Math.sin(now * 9.1), HX = rx * HEAT, HY = ry * HEAT; ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = ko * w * 0.75 * fl; ctx.drawImage(arenaSprite(a.kind, p2, 'heat'), cx - HX, cy - HY, HX * 2, HY * 2);
      if (lastK > 0.001) { ctx.globalAlpha = ko * w * 0.4 * lastK * fl; ctx.drawImage(arenaSprite(a.kind, p2, 'heatall'), cx - HX, cy - HY, HX * 2, HY * 2); } ctx.globalCompositeOperation = 'source-over'; });
    // his sky: it rolls in over the rim (top bank down, a lower bank up from the bottom edge), drifts, hangs lower in the storm, lights from inside on a beat
    const ks = leaving ? k : smooth(0.2, 1, k), roll = 1 - ks;
    lay((p2, w) => { const A = P(p2), low = A.storm ? 1.35 : 1, fh = Math.max((G.foot || V.H * 0.2) * 1.3, 220 * D, (G.skyFoot || 0) / 0.86) * low; ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = ks * w; ctx.drawImage(doom, 0, 0, 1, 256, 0, 0, V.W, fh); ctx.fillStyle = `rgb(${A.top})`; ctx.globalAlpha = ks * w * 0.55; ctx.fillRect(0, 0, V.W, fh * 0.5); ctx.globalCompositeOperation = 'source-over';
      const q2 = cell(A.sky); if (!q2) return; const h = fh * 0.95, wd = h * q2[2] / q2[3], drift = (now * 9 * D + a.x * 0.2) % (wd * 0.85), y0 = -0.1 * h - roll * h;
      const bank = (Y, flipY, al, comp) => { ctx.globalCompositeOperation = comp; ctx.globalAlpha = al; if (A.wide) { const Ww = V.W * 1.14, Xs = -0.07 * V.W + Math.sin(now * 0.05 + a.x) * 0.05 * V.W; ctx.setTransform(1, 0, 0, flipY, Xs, Y); ctx.drawImage(SI, q2[0], q2[1], q2[2], q2[3], 0, 0, Ww, h); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; return; }   /* one painting across the view, swaying (no tile seams) */
        for (let i = 0, X = -drift - wd * 0.85; X < V.W; X += wd * 0.85, i++) { const f = i % 2 ? -1 : 1; ctx.setTransform(f, 0, 0, flipY, f < 0 ? X + wd : X, Y); ctx.drawImage(SI, q2[0], q2[1], q2[2], q2[3], 0, 0, wd, h); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; };
      bank(y0, 1, ks * w, 'source-over'); if (A.shade) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = ks * w; ctx.fillStyle = `rgb(${A.shade})`; ctx.fillRect(0, 0, V.W, Math.max(0, y0 + h * 0.98)); ctx.globalCompositeOperation = 'source-over'; }   /* a bright painted sky taken down to the night's value */
      // 五色神光: soft columns of the five colours rise through the cloud bank, brightest at the root (its lower edge), breathing and swaying, motes drifting up them
      // 梅山's white mist, lying along the bound (thin over the fight): the field's own mist strokes, drifting
      if (A.mist) { const Rr = a.r * z * 1.04; for (let i = 0; i < 30; i++) { const t = (i / 30) * Math.PI * 2 + now * 0.012, q = MIST.cells['mist' + (i % 3)]; if (!q) continue; const rr = 0.78 + 0.2 * ((i * 0.618) % 1), mx = cx + Math.cos(t) * Rr * rr, my = cy + Math.sin(t) * Rr * KY * rr, sw = q[2] * z * 1.1, sh = q[3] * z * 0.45;   /* lying flat on the stone, thickest at the bound */
          ctx.globalAlpha = ks * w * (0.3 + 0.12 * Math.sin(now * 0.3 + i)); ctx.drawImage(MIST.img, q[0], q[1], q[2], q[3], mx - sw / 2 + Math.sin(now * 0.1 + i) * 30 * z, my - sh * 0.7, sw, sh); } ctx.globalAlpha = 1; }
      // 八九玄功's wind: thin dark streaks blowing across the ring (dark, so the effects' flying white is the brightest thing)
      if (A.wind) { const Rr = a.r * z; ctx.fillStyle = 'rgb(14,18,26)'; for (let i = 0; i < 26; i++) { const f = (now * (0.35 + 0.1 * (i % 4)) + i * 0.137) % 1, yy = cy + (((i * 0.618) % 1) * 2 - 1) * Rr * KY * 0.95, xx = cx - Rr * 1.1 + f * Rr * 2.2, len = (60 + 70 * ((i * 0.41) % 1)) * z;
          ctx.globalAlpha = ks * w * 0.55 * Math.sin(f * Math.PI); ctx.fillRect(xx, yy, len, Math.max(1.5, 2.2 * z)); ctx.fillRect(xx + len * 0.2, yy + 4 * z, len * 0.6, Math.max(1, 1.2 * z)); } ctx.globalAlpha = 1; }
      // 垓心's dust: low drifts at the riders' hooves, round the ring
      if (A.dust) { for (const p of G.props) if (p.arena === A.rim) { const X = V.sx(p.x), Y = V.sy(p.y), q = MIST.cells['mist' + (Math.floor(p.seed * 7) % 3)]; if (!q) continue; const sw = q[2] * z * 0.55, sh = q[3] * z * 0.22, st = stampOf(p), dr = Math.sin(now * 0.21 + p.seed * 5) * 14 * z;
          ctx.globalAlpha = ks * w * u * (0.16 + 0.06 * Math.sin(now * 0.5 + p.seed * 3) + 0.3 * st); ctx.drawImage(MIST.img, q[0], q[1], q[2], q[3], X - sw / 2 + dr, Y - sh * 0.8 - st * 6 * z, sw * (1 + 0.3 * st), sh * (1 + 0.6 * st)); } ctx.globalAlpha = 1; }
      // 摘星楼: the burning tower stands on the dark ground beyond the ring's north-east bound (in the world, as 孔宣's tail: the sky band
      // lies under the boss bar in a duel's view), rising past the top edge; at towerFall it falls in (sinking into its own foot, leaning)
      if (A.tower) { const tq = cell(A.tower); if (tq) { const foot = V.sy(a.y - a.r * 0.25), th = V.H * 0.6, tw = th * tq[2] / tq[3], fu = a.fallT == null ? 0 : clamp((now - a.fallT) / a.fallHold), e = fu * fu * (3 - 2 * fu), sink = th * 0.82 * e, vis = Math.max(0, 1 - sink / th), X = V.sx(a.x + a.r * 1.08);
          fallNow = a.fallT == null ? null : { u: fu, x: X, y: foot };
          if (vis > 0.01) { ctx.globalAlpha = ks * w * (1 - 0.35 * e); ctx.setTransform(Math.cos(e * 0.07), Math.sin(e * 0.07), -Math.sin(e * 0.07), Math.cos(e * 0.07), X, foot); ctx.drawImage(SI, tq[0], tq[1], tq[2], tq[3] * vis, -tw / 2, -th + sink, tw, th * vis);
            const fl = (0.16 + 0.06 * Math.sin(now * 5.3) + 0.05 * Math.sin(now * 8.9)) * fireK + 0.5 * Math.sin(Math.PI * fu) * (a.fallT == null ? 0 : 1); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = ks * w * Math.min(1, fl); ctx.drawImage(SI, tq[0], tq[1], tq[2], tq[3] * vis, -tw / 2, -th + sink, tw, th * vis); ctx.setTransform(1, 0, 0, 1, 0, 0); }   /* the fire inside it breathing */
          ctx.globalCompositeOperation = 'source-over'; ctx.setTransform(1, 0, 0, 1, 0, 0); } }
      // the fire: embers rising through the sky band (never over the fight) as small brushed flecks of orpiment and cinnabar, no glows;
      // the rim's own painted flames flicker (drawn with the piece); both grow at the last beat
      if (A.fire) { const foot = y0 + h * 0.97, n = Math.round(40 * fireK); for (let i = 0; i < n; i++) { const f = (now * (0.05 + 0.025 * (i % 4)) + i * 0.137) % 1, X = ((i * 0.618) % 1) * V.W + Math.sin(now * 0.7 + i) * 18 * D, Y = foot - f * foot * 1.05, L2 = (2.5 + (i % 3) * 1.5) * D, an = Math.sin(now * 2 + i) * 0.8;
          ctx.globalAlpha = ks * w * Math.sin(f * Math.PI) * 0.9; ctx.fillStyle = i % 3 ? 'rgb(240,176,64)' : 'rgb(214,84,40)'; ctx.setTransform(Math.cos(an), Math.sin(an), -Math.sin(an), Math.cos(an), X, Y); ctx.fillRect(-L2 / 2, -0.7 * D, L2, 1.4 * D); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; }
      if (A.columns) { const root = y0 + h * 1.25, sp = V.W / 5; for (let i = 0; i < 5; i++) { const col = FIVE[i], br = 0.8 + 0.2 * Math.sin(now * 1.1 + i * 1.7), X = (i + 0.5) * sp + Math.sin(now * 0.4 + i) * 10 * D, cw = (120 + 20 * Math.sin(i * 2.3)) * D;
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, ks * w * 0.95 * br); ctx.drawImage(columnOf(col), X - cw, 0, cw * 2, root);   /* the pigment, to the top of the view */
          ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = Math.min(1, ks * w * 0.85 * br); ctx.drawImage(columnOf(col), X - cw * 0.55, 0, cw * 1.1, root);   /* its light */
          const gw = cw * 2.6; ctx.globalAlpha = Math.min(1, ks * w * 0.7 * br); ctx.drawImage(glowOf(col), X - gw / 2, y0 + h * 0.35, gw, h * 0.9);   /* the cloud bank lit in its colour where it passes */
          for (let m = 0; m < 7; m++) { const f = (now * (0.05 + 0.02 * ((i + m) % 3)) + m * 0.17 + i * 0.13) % 1, my = root - f * root, mx = X + Math.sin(now * 0.9 + m * 2 + i) * cw * 0.5, r = (2.5 + (m % 3)) * D; ctx.globalAlpha = ks * w * (1 - f); ctx.drawImage(glowOf(col), mx - r * 3, my - r * 3, r * 6, r * 6); } }
        ctx.globalCompositeOperation = 'source-over'; }
      // 孔雀现形: his tail fans up from just behind where he stands (north of the arena's centre), past the top of the screen: one painting with its
      // sides faded into the night (baked once), in front of the cloud bank and behind the rim's feathers
      if (A.fan) { const F = fanOf(A.fan); if (F) { const rootX = V.sx(a.x), rootY = V.sy(a.y - a.r * 0.12), fw = V.W * 0.88, fhh = fw * F.height / F.width,   /* the sky: most of the view's width, rising past the top edge */ rise = 0.85 + 0.15 * smooth(0, 1.2, now - a.pt);
        ctx.globalAlpha = ks * w * 0.78; ctx.drawImage(F, rootX - fw / 2, rootY - fhh * rise, fw, fhh * rise);
        const fl = Math.max(bk, 0.12 * (0.5 + 0.5 * Math.sin(now * 1.1))); if (fl > 0.01) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.35 * fl * w; ctx.drawImage(F, rootX - fw / 2, rootY - fhh * rise, fw, fhh * rise); ctx.globalCompositeOperation = 'source-over'; } } }
      const lit = Math.max(bk, A.breathe ? 0.18 * (0.5 + 0.5 * Math.sin(now * 1.1)) : 0, A.fire ? (0.3 + 0.1 * Math.sin(now * 3.7) + 0.07 * Math.sin(now * 7.3)) * fireK : 0); if (lit > 0.01) bank(y0, 1, 0.5 * lit * w, 'screen');   /* the burning city's smoke lit from below, flickering */
      if (A.fire && A.wide) { const q3 = cell(A.sky), Ww = V.W * 1.3, sx0 = -((now * 14 * D) % Ww); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = ks * w * 0.22 * fireK; for (let X = sx0; X < V.W; X += Ww) ctx.drawImage(SI, q3[0], q3[1], q3[2], q3[3] * 0.8, X, y0 + h * 0.05, Ww, h * 0.75); ctx.globalCompositeOperation = 'source-over'; }   /* smoke rolling across, lit */   /* lights from inside on a beat; the five lights and the peacock's tail breathe */
      const lowA = Math.max(leaving ? 0 : Math.sin(Math.PI * ks), bk) * w * 0.8; if (lowA > 0.01 && A.low !== false) bank(V.H + 0.3 * h + (1 - lowA) * h * 0.8, -1, lowA, 'source-over');   /* a lower bank rolls in over the rim at the bottom on the entrance and on a beat, then draws back */
      // the storm: standing lightning splitting the bank down to the rim, and the standards alight
      if (A.storm) { ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const ang = [0.9, 1.04, 1.18, -0.18, -0.04, 0.1][i] * Math.PI, bx = cx + Math.cos(ang) * Rx * 0.98, by = cy + Math.sin(ang) * Ry * 0.98, fl = 0.55 + 0.45 * Math.sin(now * (7 + i) + i * 1.7) * Math.sin(now * 3.1 + i);
          if (by < 0) continue; ctx.globalAlpha = 0.55 * ks * w * u * Math.max(0.25, fl); const bw = 30 * D, f = i % 2 ? -1 : 1; ctx.setTransform(f, 0, 0, 1, bx, 0); ctx.drawImage(bolt, -bw / 2, 0, bw, by); }
        ctx.setTransform(1, 0, 0, 1, 0, 0); for (const p of G.props) if (p.arena === A.rim) { const gl = 0.6 + 0.4 * Math.sin(now * 5 + p.x); ctx.globalAlpha = 0.55 * ks * w * u * gl; const X = V.sx(p.x), Y = V.sy(p.y) - 120 * z, R = 46 * z; ctx.drawImage(arenaSprite(a.kind, p2, 'pool'), X - R, Y - R, R * 2, R * 2); }
        ctx.globalCompositeOperation = 'source-over'; }
      // the five lights on the rim: each piece glows in one of the five colours, the colours walking round the ring
      if (A.glow) { ctx.globalCompositeOperation = 'screen'; let i = 0; for (const p of G.props) if (p.arena === A.rim) { const col = A.glow[(i++ + Math.floor(now * 0.8)) % A.glow.length], gl = 0.6 + 0.4 * Math.sin(now * 2.2 + p.x * 0.01); ctx.globalAlpha = 0.6 * ks * w * u * gl; const X = V.sx(p.x), Y = V.sy(p.y) - 110 * z, R = 70 * z; ctx.drawImage(glowOf(col), X - R, Y - R, R * 2, R * 2); } ctx.globalCompositeOperation = 'source-over'; } });
    // the storm's breath: now and then the night goes white
    if (K.phases[ph].storm) { const f = (now * 0.37) % 1, fl = f < 0.035 ? 1 - f / 0.035 : 0; if (fl > 0) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.2 * fl * k * u; ctx.fillStyle = 'rgb(214,222,255)'; ctx.fillRect(0, 0, V.W, V.H); ctx.globalCompositeOperation = 'source-over'; } }
    ctx.globalAlpha = 1; }
  G.setGate = (id, open) => { const g = gates.get(id); if (g ? g.open !== open : open) gates.set(id, { open, t: now }); };
  /** how far open a gate is now, 0 shut .. 1 open (the city gate swings over CITYGATE.open s, the passes' doors cross over 0.9 s) */
  const openness = (id, span) => { const st = gates.get(id); if (!st) return 0; const u = smooth(0, span, now - st.t); return st.open ? u : 1 - u; };
  G.openness = (id) => openness(id, CITYGATE.open);
  /** the city gate's mouths in world units, for the rules and the effects (null outside scene three): see CITYGATE */
  G.gateMouth = () => { const gp = L && L.wall != null && L.places.find((q) => q.id === 'citygate'); if (!gp) return null;
    return { id: gp.id, wall: L.wall, inY: L.wall - 45, passY: L.wall + 20, open: openness(gp.id, CITYGATE.open), mouths: CITYGATE.holes.map((h) => { const [x, y, w, hh] = cgRect(h); return { x0: Math.round(gp.x + x), x1: Math.round(gp.x + x + w), height: Math.round(-y), lintelY: Math.round(-y) }; }) }; };
  G.setStretch = async (name) => { if (!SCENES.includes(name) || (L && scene === name)) return; scene = name; await relayout(); };
  /** start loading a scene's files (call some seconds before its march) */
  const pre = new Map(); G.preload = (name) => { const k = name + ':' + seedNow; if (!pre.has(k) && inDuel()) return Promise.resolve(null); if (!pre.has(k)) pre.set(k, bundle(name).then((b) => course(b, layoutOf(seedNow, name).course))); return pre.get(k); };
  /** the march between stretches, t 0..1 over its 3-5 seconds (null to end): mist closes by 0.3, the far band crosses over
   *  from 0.35 to 0.65, the next scene is laid at 0.5 (under full mist; the rules move the riders then), the mist opens from 0.7 */
  G.march = (t, to) => { if (t == null) { marchT = -1; marchTo = marchFrom = null; return; } marchT = clamp(t); if (to && to !== marchTo) { marchTo = to; marchFrom = scene; G.preload(to).then((c) => { const Bt = bundles[to] && done[to]; if (!c || !Bt || marchTo !== to) return; for (const im of [c.land, ...c.tiles.map((t) => t.img), Bt.far, ...Bt.paints.map((a) => a.img)]) if (im && !upDone.has(im)) { upDone.add(im); upQ.push(im); } }); }   /* its pictures start up one a frame from the march's start, under the mist */
    if (marchT >= 0.5 && marchTo && scene !== marchTo && bundles[marchTo]) { bundles[marchTo].then(() => G.setStretch(marchTo)); } };
  G.marchVeil = () => (marchT < 0 ? 0 : 0.95 * smooth(0, 0.3, marchT) * (1 - smooth(0.7, 1, marchT)));
  function findCell(name, stand) { for (const a of (B && B.paints) || []) if (a.cells[name]) return a.cells[name]; return (stand ? CODE_P : CODE_G).cells[name]; }
  await relayout(); step();
  setTimeout(() => { for (let ci = 0; ci < B.meta.land.files.length; ci++) course(B, ci); }, 20000);      // this scene's other courses, for the next ride
  function setLight() { light = clamp((HOUR[L.hour] ?? 0.42) + time * SPAN); }

  // ---------------------------------------------------------------- the paper, cached; the weather's falling sheets, made once
  const paper = document.createElement('canvas'), pctx = paper.getContext('2d'); let paperKey = '';
  const at2 = (list, k) => { const K = TIME.keys; let i = 0; while (i < K.length - 2 && k > K[i + 1]) i++; const f = smooth(K[i], K[i + 1], k); return list[i].map((v, j) => Math.round(v + (list[i + 1][j] - v) * f)); };
  const DAY = TIME.paper[1];
  const farAt = (k) => { const K = TIME.keys; let i = 0; while (i < K.length - 2 && k > K[i + 1]) i++; return TIME.far[i] + (TIME.far[i + 1] - TIME.far[i]) * smooth(K[i], K[i + 1], k); };
  const veil = document.createElement('canvas'); veil.width = 1; veil.height = 256; { const c = veil.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgb(178,184,196)'); g.addColorStop(0.35, 'rgb(222,225,231)'); g.addColorStop(0.68, 'rgb(255,255,255)'); g.addColorStop(1, 'rgb(255,255,255)'); c.fillStyle = g; c.fillRect(0, 0, 1, 256); }
  const fog = document.createElement('canvas'); fog.width = 1; fog.height = 256; { const c = fog.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(239,231,214,1)'); g.addColorStop(0.3, 'rgba(239,231,214,.55)'); g.addColorStop(0.6, 'rgba(239,231,214,.15)'); g.addColorStop(1, 'rgba(239,231,214,0)'); c.fillStyle = g; c.fillRect(0, 0, 1, 256); }
  // the sky over Zhaoge: ink and dull purple, heaviest at the top, a breath of red low in it (multiplied over the far band)
  const doom = document.createElement('canvas'); doom.width = 1; doom.height = 256; { const c = doom.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgb(112,98,112)'); g.addColorStop(0.45, 'rgb(168,146,150)'); g.addColorStop(0.75, 'rgb(226,200,190)'); g.addColorStop(1, 'rgb(255,255,255)'); c.fillStyle = g; c.fillRect(0, 0, 1, 256); }
  // torchlight in the gate's passages: a warm glow (screened) and a small flame, both drawn once
  const glow = document.createElement('canvas'); glow.width = glow.height = 64; { const c = glow.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,170,80,0.9)'); g.addColorStop(0.45, 'rgba(200,110,40,0.4)'); g.addColorStop(1, 'rgba(120,60,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  const flame = document.createElement('canvas'); flame.width = 16; flame.height = 32; { const c = flame.getContext('2d'); c.fillStyle = 'rgba(214,92,32,0.95)'; c.beginPath(); c.moveTo(8, 1); c.bezierCurveTo(15, 14, 14, 30, 8, 31); c.bezierCurveTo(2, 30, 1, 14, 8, 1); c.fill(); c.fillStyle = 'rgba(250,206,120,0.95)'; c.beginPath(); c.moveTo(8, 12); c.bezierCurveTo(12, 20, 11, 29, 8, 29); c.bezierCurveTo(5, 29, 4, 20, 8, 12); c.fill(); }
  const bell = document.createElement('canvas'); bell.width = 1; bell.height = 256; { const c = bell.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(239,231,214,0)'); g.addColorStop(0.38, 'rgba(239,231,214,.8)'); g.addColorStop(0.55, 'rgba(239,231,214,.6)'); g.addColorStop(1, 'rgba(239,231,214,0)'); c.fillStyle = g; c.fillRect(0, 0, 1, 256); }
  function sheet(kind) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let s = kind === 'rain' ? 11 : 23; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    if (kind === 'rain') { x.strokeStyle = 'rgba(40,46,56,0.32)'; x.lineCap = 'round'; for (let i = 0; i < 46; i++) { const px = r() * 256, py = r() * 256, l = 14 + r() * 22; x.lineWidth = 0.6 + r() * 0.7; x.beginPath(); x.moveTo(px, py); x.lineTo(px - l * 0.28, py + l); x.stroke(); x.beginPath(); x.moveTo(px + 256, py); x.lineTo(px + 256 - l * 0.28, py + l); x.stroke(); x.beginPath(); x.moveTo(px, py - 256); x.lineTo(px - l * 0.28, py - 256 + l); x.stroke(); } }
    else if (kind === 'dust') { x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const px = r() * 256, py = r() * 256, l = 30 + r() * 70; x.strokeStyle = `rgba(156,131,96,${0.18 + r() * 0.2})`; x.lineWidth = 0.5 + r() * 0.8; for (const dx of [0, 256, -256]) { x.beginPath(); x.moveTo(px + dx, py); x.quadraticCurveTo(px + dx + l / 2, py - 3, px + dx + l, py + 2); x.stroke(); } } }
    else { for (let i = 0; i < 90; i++) { const px = r() * 256, py = r() * 256, rad = 1.2 + r() * 2.6, g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, 'rgba(255,253,248,0.95)'); g.addColorStop(1, 'rgba(255,253,248,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); } }
    return c; }
  const sheets = {}; const fallOf = (k) => sheets[k] || (sheets[k] = sheet(k));
  function sheetOfPaper(w, h, dpr) { const key = `${w},${h},${dpr}`; if (key === paperKey) return; paperKey = key; paper.width = w; paper.height = h;
    pctx.fillStyle = `rgb(${DAY.map((v) => Math.min(255, Math.round(v / 0.94)))})`; pctx.fillRect(0, 0, w, h); const t = grain.width * dpr; for (let y = 0; y < h; y += t) for (let x = 0; x < w; x += t) pctx.drawImage(grain, x, y, t, t); }
  // a piece by name: the painted atlas (imagegen/cut.mjs) first, then the code-painted ones
  const pick = (name, code) => { for (const a of B.paints) if (a.cells[name]) return [a, a.img]; for (const k in duelAtlases) { const d = duelAtlases[k]; if (d.cells[name]) return [d, d.img]; } return [code, code.img]; }, lying = (name) => pick(name, CODE_G), standing = (name) => pick(name, CODE_P);
  const piece = (ctx, atlas, image, name, X, Y, z, flip = 1, k = 1) => { const q = atlas.cells[name]; if (!q) return; ctx.setTransform(flip * z * k, 0, 0, z * k, X, Y); ctx.drawImage(image, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2] / q[6], q[3] / q[6]); };
  // a standing painting with life (纣王's rims): bent from its foot in four bands, the top moving most (dx = amp·t², t 0 at the foot,
  // 1 at the top), so banners, plumes and standards sway and a rider's body barely does; no cut-out sliding as one piece
  // flag (0..1): the top band also ripples across its width in vertical strips (pennants and standards flying), a wave running
  // along it at its own pace
  const bend = (ctx, atlas, image, name, X, Y, z, flip, dx, flag = 0, ph = 0) => { const q = atlas.cells[name]; if (!q) return; const s = q[6], top = -q[5], bot = q[3] / s - q[5], hh = q[5], off = (y) => { const t = Math.max(0, -y / hh); return dx * t * t; }, W = q[2] / s;
    const cuts = [top, -0.66 * hh, -0.36 * hh, Math.min(0, bot), bot]; for (let i = 0; i < 4; i++) { const ya = cuts[i], yb = cuts[i + 1]; if (yb - ya < 0.5) continue; const oa = off(ya), ob = off(yb), c = (ob - oa) / (yb - ya), e = oa - c * ya, y1 = Math.min(bot, yb + 1 / s);
      if (i === 0 && flag > 0) { const N = 10; for (let j = 0; j < N; j++) { const xa = j * W / N, xw = W / N + 1 / s, dy = flag * Math.sin(now * 3.1 + ph - j * 0.7) * (0.35 + 0.65 * j / N);   /* the strip's rise and fall */
          ctx.setTransform(flip * z, 0, z * c, z, X + z * e, Y + z * dy); ctx.drawImage(image, q[0] + xa * s, q[1] + (ya - top) * s, Math.min(xw * s, q[2] - xa * s), (y1 - ya) * s, -q[4] + xa, ya, Math.min(xw, W - xa), y1 - ya); } continue; }
      ctx.setTransform(flip * z, 0, z * c, z, X + z * e, Y);   /* the sway in screen space: one wind for every piece, flipped or not */ ctx.drawImage(image, q[0], q[1] + (ya - top) * s, q[2], (y1 - ya) * s, -q[4], ya, q[2] / s, y1 - ya); } };
  // a hoof shifted now and then (垓心's riders): 0..1 for 0.4 s, once every 7-12 s, on each piece's own clock
  const stampOf = (p) => { const per = 7 + 5 * ((p.seed * 0.37) % 1), f = ((now + p.seed * 3.1) % per) / per * per; return f < 0.4 ? Math.sin(Math.PI * f / 0.4) : 0; };

  /* live getters (Object.assign below would read a getter once and copy the value) */
  Object.defineProperties(G, { places: { get: () => L.places, enumerable: true }, waters: { get: () => L.waters, enumerable: true } });
  Object.assign(G, {
    KY, field, marksImg, propsImg, landmarks: LANDMARKS,
    setTime(k) { time = clamp(k); setLight(); },
    /** for review: force the weather and the hour ({weather, hour}); undefined keeps the seed's */
    /** the camera's northward look at Zhaoge's wall (the page eases its centre toward it): null without a wall, else
     *  {wall: world y of the wall's line, from: how far south of it the look begins, lift: world units the centre moves north at the wall} */
    northView: () => (L && L.wall != null && marchT < 0 ? { wall: L.wall, from: 900, lift: 230 } : null),
    setScene(o = {}) { if (o.weather) { L.weather = o.weather; weather = WEATHER[o.weather] || WEATHER.clear; } if (o.hour) L.hour = o.hour; setLight(); },
    scene: () => ({ scene, seed: L.seed, course: L.course, mirror: L.mirror, weather: L.weather, hour: L.hour, light: +light.toFixed(3), places: L.places.length, props: G.props.length, patches: G.patches.length }),
    /** a landmark whose reward is taken: its living part (the altar's incense) goes out */
    setSpent(id, on = true) { if (on) spent.add(id); else spent.delete(id); },
    /** for review: a good place to stand for a kind of view: 'open' | 'river' | a landmark kind */
    spots(kind) { if (kind === 'open') return L.start; if (kind === 'gate') { const g = L.places.find((q) => q.kind === 'gate'); return g ? [g.x - 150, g.y + 420] : L.start; } if (kind === 'river') { const w = L.waters[0], f = w.fords[0]; return L.scene === 'mengjin' ? L.start : [f[0] + 380, f[1] - 150]; } const p = L.places.find((q) => q.kind === kind); return p ? [p.x - 120, p.y + (kind === 'platform' ? 200 : 330)] : null; },
    /** the paper's colour on screen at time k, [r, g, b] */
    paperAt(k) { const l = clamp((HOUR[L.hour] ?? 0.42) + clamp(k) * SPAN), p = at2(TIME.paper, l), t = at2(TIME.temper, l); return p.map((v, i) => Math.round(255 - (255 - Math.min(v, DAY[i])) * (255 - t[i]) / 255)); },

    /** paper, land, river, the pieces that lie, mist, the far band. V: {W, H (device px), z, dpr, cx, cy, sx(x), sy(y), hw, hh} */
    drawBase(ctx, V) {
      now = performance.now() / 1000;
      if (!(V.W > 0 && V.H > 0) || !cur) return;   /* a window with no size yet (a tab opened in the background): nothing to draw on */
      sheetOfPaper(V.W, V.H, V.dpr); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(paper, 0, 0);
      const m = L.mirror, z = V.z, mx = (x) => (m ? WORLD - x : x);
      // the land: one picture of the whole field (and its misted edges), a quarter size, drawn over the view only
      if (!G.skip.has('land')) { const LAND = B.meta.land, s = LAND.s, x0 = LAND.x0, y0 = LAND.y0, img = cur.land, vx0 = V.cx - V.hw - 40, vx1 = V.cx + V.hw + 40, vy0 = V.cy - V.hh - 40, vy1 = V.cy + V.hh + 40;
        const ux0 = m ? WORLD - vx1 : vx0, ux1 = m ? WORLD - vx0 : vx1, sx0 = clamp((ux0 - x0) * s, 0, img.width), sx1 = clamp((ux1 - x0) * s, 0, img.width), sy0 = clamp((vy0 - y0) * KY * s, 0, img.height), sy1 = clamp((vy1 - y0) * KY * s, 0, img.height);
        if (sx1 > sx0 && sy1 > sy0) { const wx0 = sx0 / s + x0, wx1 = sx1 / s + x0, wy0 = sy0 / s / KY + y0;
          ctx.setTransform(m ? -z / s : z / s, 0, 0, z / s, V.sx(mx(wx0)), V.sy(wy0)); ctx.drawImage(img, sx0, sy0, sx1 - sx0, sy1 - sy0, 0, 0, sx1 - sx0, sy1 - sy0); } }
      // the river's tiles (painted in squeezed ground: a tile at (x, y) covers world x..x+w, y/KY..)
      if (!G.skip.has('river')) for (const t of cur.tiles) { const tx0 = m ? WORLD - t.x - t.w : t.x; if (tx0 > V.cx + V.hw || tx0 + t.w < V.cx - V.hw || t.y / KY > V.cy + V.hh || (t.y + t.h) / KY < V.cy - V.hh) continue;
        ctx.setTransform(m ? -z : z, 0, 0, z, V.sx(m ? WORLD - t.x : t.x), V.sy(t.y / KY)); ctx.drawImage(t.img, 0, 0); }
      const fieldA = 1 - arenaK(); ctx.globalAlpha = fieldA;   /* the field's lying pieces and mist fade with an arena's ink wash */
      if (!G.skip.has('patches') && fieldA > 0.01) for (const p of G.patches) { const [A, I] = lying(p.cell), q = A.cells[p.cell]; if (!q || Math.abs(p.x - V.cx) > V.hw + q[2] / q[6] || Math.abs(p.y - V.cy) > V.hh + q[3] / q[6] / KY) continue; piece(ctx, A, I, p.cell, V.sx(p.x), V.sy(p.y), z, p.flip); }
      // mist lying on the ground, drifting slowly down wind (left)
      ctx.globalAlpha = 1;
      if (!G.skip.has('mist') && fieldA > 0.01) for (const f of L.mist) { const q = MIST.cells[f.cell]; if (!q) continue; let x = f.x - ((now * f.drift) % 1200); if (Math.abs(x - V.cx) > V.hw + q[2] * f.k || Math.abs(f.y - V.cy) > V.hh + q[3] * f.k / KY) continue; ctx.globalAlpha = f.a * fieldA; piece(ctx, MIST, MIST.img, f.cell, V.sx(x), V.sy(f.y), z, 1, f.k); }
      ctx.globalAlpha = 1;
      // the far band: its foot sits where the field's north edge would be, but never lower than half the screen nor higher
      // than a sixth of it; its size follows its foot, so the range is small and far from mid-field and looms near the north
      if (!G.skip.has('far')) { const D = V.dpr, Wc = V.W / D, Hc = V.H / D, foot = clamp(V.sy(-120) / D, Hc * 0.21, Hc * 0.47), FAR = B.meta.far, bs = Math.max(foot / FAR.foot, Wc / (FAR.w - 120)), Wb = Wc / bs;
        const u = clamp((V.cx + 300) / (WORLD + 600)), u0 = (m ? 1 - u : u) * (FAR.w - Wb);
        const band = (img, a) => { if (!img || a <= 0.01) return; ctx.globalAlpha = a; ctx.setTransform(m ? -bs * D : bs * D, 0, 0, bs * D, m ? V.W : 0, (foot - FAR.foot * bs) * D); ctx.drawImage(img, u0, 0, Wb, FAR.h, 0, 0, Wb, FAR.h); ctx.globalAlpha = 1; };
        // during a march the far band crosses over from the scene being left to the next (both are the same size)
        const other = marchT >= 0 ? done[scene === marchTo ? marchFrom : marchTo] : null, x = marchT >= 0 ? smooth(0.35, 0.65, marchT) : 0;
        if (other) { const mine = scene === marchTo ? x : 1 - x; band(B.far, 1); band(other.far, 1 - mine); } else band(B.far, 1);
        // over Zhaoge an ominous cloud bank (painted, imagegen/raw/z1-sky) rolls along the top, heavier as the city nears; tiles turned over by turns
        if (scene === 'mengjin' && !G.skip.has('sky')) { const [A, I] = standing('zg-sky0'), q = A.cells['zg-sky0']; if (q) { const a = (0.6 + 0.4 * smooth(3400, 1100, V.cy)) * (other ? 1 - x : 1), h = Math.max(foot * 0.95, 160) * D, w = h * q[2] / q[3], off = (u0 * bs * D * 0.35) % (2 * w);
          ctx.globalAlpha = a; for (let i = 0, X = -off; X < V.W; X += w * 0.8, i++) { const f = i % 2 ? -1 : 1; ctx.setTransform(f, 0, 0, 1, f < 0 ? X + w : X, -0.12 * h); ctx.drawImage(I, q[0], q[1], q[2], q[3], 0, 0, w, h); } ctx.globalAlpha = 1; } }
        // the sky keeps the paper's grain: lay the cached paper back over the band's empty top, a band of soft height
        // and the ground below it goes into mist toward the band: a soft veil of paper under its foot
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(bell, 0, 0, 1, 256, 0, (foot - 60 * bs - 20) * D, V.W, (110 * bs + 110) * D); ctx.globalAlpha = 1;
        G.foot = foot * D; }
      if (arena) drawArena(ctx, V);
      if (upQ.length && !inDuel()) { if (ctx.prewarm) ctx.prewarm(upQ.shift()); else upQ.length = 0; }   /* the renderer's own upload (GL); Canvas 2D needs none */
      { const t0 = performance.now(), late = t0 - lastBase > 20, busy = late && skipped < 10; lastBase = t0; skipped = busy ? skipped + 1 : 0;   /* a late frame is skipped, but never ten in a row (a busy machine would starve it) */   /* steps up to about 3 ms a frame, none on a frame that is already late */
        while (!busy && performance.now() - t0 < 3) { const i = inDuel() ? warm.findIndex((e) => e[0] === arena.kind) : warm.length && !G.holdWarm ? 0 : -1; if (i < 0) break; const step = warm.splice(i, 1)[0][1]; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; step(ctx); } }
      for (let w = drains.length - 1; w >= 0; w--) if (!drains[w][0].some((im) => upQ.includes(im)) || performance.now() > drains[w][1]) drains.splice(w, 1)[0][2]();
      for (let w = waiters.length - 1; w >= 0; w--) if (ready(waiters[w][0], waiters[w][2])) waiters.splice(w, 1)[0][1](true);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    },
    /** the hour and the weather, laid over the ground: a few fills */
    drawTone(ctx, V) {
      const p = at2(TIME.paper, light), t = at2(TIME.temper, light), r = p.map((v, i) => Math.min(255, Math.round((v / DAY[i]) * 255)));
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      const mv = G.marchVeil(); if (mv > 0.01) { ctx.globalAlpha = mv; ctx.fillStyle = 'rgb(239,234,222)'; ctx.fillRect(0, 0, V.W, V.H); ctx.globalAlpha = 1; }
      if (weather.tint) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${weather.tint})`; ctx.fillRect(0, 0, V.W, V.H); ctx.globalCompositeOperation = 'source-over'; }
      // a night arena (摘星楼) takes the field's pale veil and its screened temper away with its wash: lifted by them, its dark floor
      // read 8-10 L over the value agreed with the effects (the other arenas were agreed with them on)
      const nk = arena && KIND(arena).phases[arena.phase || 0].night ? arenaK() : 0;
      if (weather.veil && nk < 0.999) { ctx.globalAlpha = weather.veil * (1 - nk); ctx.fillStyle = L.weather === 'snow' ? 'rgb(250,249,245)' : 'rgb(239,234,222)'; ctx.fillRect(0, 0, V.W, V.H); ctx.globalAlpha = 1; }
      if (weather.farVeil) { ctx.globalAlpha = weather.farVeil; ctx.drawImage(fog, 0, 0, 1, 256, 0, 0, V.W, Math.max(1, (G.foot || V.H * 0.2) * 1.8)); ctx.globalAlpha = 1; }
      if (weather.dim) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${weather.dim})`; ctx.fillRect(0, 0, V.W, V.H); }
      if (r[0] + r[1] + r[2] < 762) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${r})`; ctx.fillRect(0, 0, V.W, V.H); }
      if (t[0] + t[1] + t[2] > 2 && nk < 0.999) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 1 - nk; ctx.fillStyle = `rgb(${t})`; ctx.fillRect(0, 0, V.W, V.H); ctx.globalAlpha = 1; }
      if (scene === 'mengjin' && L.wall != null) { const k = 0.35 + 0.65 * smooth(3200, 1100, V.cy); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = k; ctx.drawImage(doom, 0, 0, 1, 256, 0, 0, V.W, Math.max(1, (G.foot || V.H * 0.2) * 1.5)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }   /* the sky over Zhaoge darkens as the city nears */
      const far = farAt(light); if (far > 0.02) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = far; ctx.drawImage(veil, 0, 0, 1, 256, 0, 0, V.W, V.H); ctx.globalAlpha = 1; }   /* the far ground cooler and darker: one stretched strip */
      ctx.globalCompositeOperation = 'source-over';
    },
    /** the weather now, as data (see FALL): {kind, fall, veil, farVeil, dim, wind}. A renderer that draws the falling
     *  particles itself sets `ground.ownFall = true`; drawOver then draws nothing. */
    weatherState: () => { const f = 1 - arenaK(); return { kind: L.weather, fall: f > 0.02 ? weather.fall || null : null, layers: (FALL[L.weather] || FALL.clear).layers, amount: (L.weather === 'dust' ? 0.45 : 1) * f, wind: WIND[L.weather] ?? 0, veil: (weather.veil || 0) * f, farVeil: (weather.farVeil || 0) * f, dim: weather.dim || null }; },   /* the field's weather goes with the field under a duel's arena (its own sky and wind take over) */
    ownFall: false,
    /** what falls, over the figures: two sheets of rain or snow at two speeds. Thin, so the battle still reads. */
    drawOver(ctx, V) {
      const kind = weather.fall; if (!kind || G.ownFall || !(V.W > 0) || arenaK() > 0.98) return; const img = fallOf(kind), D = V.dpr, k = (kind === 'rain' ? 1.3 : 1.6) * D;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
      for (const [sp, a, sc] of kind === 'rain' ? [[620, 0.55, 1], [900, 0.4, 1.6]] : kind === 'dust' ? [[520, 0.8, 1.4], [760, 0.55, 2.2]] : [[46, 1, 1.3], [80, 0.85, 2.2]]) {
        const s = k * sc, T = 256 * s, oy = kind === 'dust' ? (now * 18 * D) % T : (now * sp * D) % T, ox = kind === 'rain' ? (now * sp * 0.28 * D) % T : kind === 'dust' ? (now * sp * D) % T : (Math.sin(now * 0.7) * 30 * D + now * 12 * D) % T;
        ctx.globalAlpha = a; for (let y = -T + oy; y < V.H; y += T) for (let x = -T - ox; x < V.W; x += T) ctx.drawImage(img, x, y, T, T); }
      ctx.globalAlpha = 1;
    },
    mark(ctx, name, X, Y, z, o = {}) { const q = field.marks.cells[name]; if (!q) return; const kx = (o.kx ?? o.k ?? 1) * z, ky = (o.ky ?? o.k ?? 1) * z, rot = o.rot || 0, c = Math.cos(rot), s2 = Math.sin(rot), f = o.flat ? KY : 1;
      ctx.setTransform(kx * c, kx * s2 * f, -ky * s2, ky * c * f, X, Y); ctx.globalAlpha = o.a ?? 1; ctx.drawImage(marksImg, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2] / q[6], q[3] / q[6]); ctx.globalAlpha = 1; },
    /* the doors drawn over a painted gate: the passes' gate is painted shut and opens; Zhaoge's is painted open and is shut until 纣王 comes out.
       rects are the doorways in the source picture's pixels, foot and scale as in imagegen/rigs.json */
    /** does the standing piece p hide the hero (feet at hx, hy)? Only when his feet are north of its foot and inside its
     *  painted box (inset 20 at the sides, 60 at the top: most of him behind it): a landmark goes thin only when he is really behind it */
    hides(p, hx, hy) { if (!(hy < p.y)) return false; const [A] = standing(p.cell), q = A.cells[p.cell]; if (!q) return false;
      const w = q[2] / q[6], left = p.flip < 0 ? p.x - (w - q[4]) : p.x - q[4]; return (p.y - hy) * KY < q[5] - 60 && hx > left + 20 && hx < left + w - 20; },
    prop(ctx, p, X, Y, z) {
      // a thing whose foot is up in the far band's mist is lost in it (it would otherwise stand on the distant range)
      /* Zhaoge's wall, gate, palace and standards come out of the band's mist together, as the wall's own line clears the band */
      if (arena && !p.arena) { ctx.globalAlpha *= 1 - arenaK(); if (ctx.globalAlpha < 0.01) return; }   /* the field's own things go with the ink wash while an arena is up, and come back with the drain */
      if (p.arena) { const k = arenaK(), ph = arena ? arena.phase || 0 : 0, u = arena ? smooth(0, 1.2, now - arena.pt) : 1, want = (pp) => (KIND(arena).phases[pp].rim === p.arena ? 1 : 0), w = unrollNow ? (X > unrollNow.x ? want(ph) : want(arena.from)) : arena && arena.from !== ph ? want(arena.from) * (1 - u) + want(ph) * u : want(ph);
        const [A, I] = standing(p.cell), q = A.cells[p.cell]; let hid = false; if (q) { const wq = q[2] / q[6], left = p.flip < 0 ? p.x - (wq - q[4]) : p.x - q[4]; for (const [ox, oy] of occ) if (oy < p.y + 10 && (p.y - oy) * KY < q[5] && ox > left - 24 && ox < left + wq + 24) { hid = true; break; } }
        p.oa = (p.oa ?? 1) + ((hid ? 0.25 : 1) - (p.oa ?? 1)) * 0.2;   /* eased to a quarter while a figure or a warning is behind it */
        const kp = arena && arena.leave != null ? k : smooth(0.6, 1, k); if (kp * w <= 0.01) return; ctx.globalAlpha *= kp * w * p.oa; const R = KIND(arena).rims[p.arena];
        if (R && R.sway) { const T = 5.5 + 3 * ((p.seed * 0.53) % 1), dx = R.sway * (0.7 * Math.sin(now * 6.283 / T + p.seed * 4) + 0.3 * Math.sin(now * 14.6 / T + p.seed * 9)) - R.sway * 0.25, st = R.stamp ? stampOf(p) : 0, a0 = ctx.globalAlpha, jt = p.jolt != null ? now - p.jolt : 9, jk = jt > 0 && jt < 0.9 ? Math.sin(Math.PI * jt / 0.9) * (1 - 0.4 * jt) : 0;   /* reared and recoiling */
          bend(ctx, A, I, p.cell, X + (p.jside || 1) * jk * 5 * z, Y - st * 2.5 * z - jk * 7 * z, z, p.flip, dx + st * 1.5 + (p.jside || 1) * jk * 16, (R.flag || 0) * (1 + jk), p.seed * 5);
          const A2 = arena && KIND(arena).phases[arena.phase].rim === p.arena ? KIND(arena).phases[arena.phase] : null; if (A2 && A2.fire) { const lastK = arena.lastT == null ? 0 : smooth(0, 1.5, now - arena.lastT); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a0 * Math.min(1, (0.14 + 0.08 * Math.sin(now * 4.1 + p.seed * 7) + 0.06 * Math.sin(now * 9.7 + p.seed)) * (1 + 0.6 * lastK)); bend(ctx, A, I, p.cell, X, Y, z, p.flip, dx, R.flag || 0, p.seed * 5); ctx.globalCompositeOperation = 'source-over'; }   /* its painted flames flicker */
          return; }
        piece(ctx, A, I, p.cell, X, Y, z, p.flip, 1); return; }
      const north = L.wall != null && p.y < L.wall + 700, Yf = north ? Y + (L.wall - p.y) * KY * z : Y;
      const f = (G.foot ? (north ? smooth(G.foot - 10 * z, G.foot + 50 * z, Yf) : smooth(G.foot - 60 * z, G.foot + 10 * z, Y)) : 1) * (1 - G.marchVeil()); if (f <= 0.01) return; if (f < 1) ctx.globalAlpha *= f;      /* lost in the band's mist, or in the march's */
      if (p.cell === 'incense' && spent.size && L.places.some((q) => spent.has(q.id) && Math.hypot(q.x - p.x, q.y - 150 - p.y) < 20)) return; const [A, I] = standing(p.cell); piece(ctx, A, I, p.cell, X, Y, z, p.flip, 1);
      if (p.cell === 'pt-citygate-in' || p.cell === 'pt-citygate') { const gp = L.places.find((q) => q.id === 'citygate'), k = gp ? openness(gp.id, CITYGATE.open) : 0, a0 = ctx.globalAlpha;
        if (p.cell === 'pt-citygate-in') { const Yg = Y + CITYGATE.back * KY * z, [B2, I2] = standing('gd-in0'); ctx.setTransform(z, 0, 0, z, X, Yg);
          CITYGATE.holes.forEach((h, i) => { const q = B2.cells['gd-in' + i]; if (!q) return; const [x, y, w, hh] = cgRect(h); ctx.drawImage(I2, q[0], q[1], q[2], q[3], x, y, w, hh);
            if (k > 0.02) { const fl = 0.85 + 0.15 * Math.sin(now * 9 + i * 2.1) * Math.sin(now * 5.3 + i); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a0 * k * 0.55 * fl; ctx.drawImage(glow, x - w * 0.2, y + hh * 0.05, w * 1.4, hh * 0.95);
              ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0 * k; for (const sx2 of [0.16, 0.84]) ctx.drawImage(flame, x + w * sx2 - 3, y + hh * 0.28 - 4 * fl, 6, 12 * fl); ctx.globalAlpha = a0; } }); }
        else if (k < 0.999) { const [B2, I2] = standing('gd-shut0'), q = B2.cells['gd-shut0']; if (q) { ctx.setTransform(z, 0, 0, z, X, Y); const th = k * 1.35, c = Math.cos(th), hw = q[2] / 2;
          for (const h of CITYGATE.holes) { const [x, y, w, hh] = cgRect(h), lw = (w / 2) * c; ctx.drawImage(I2, q[0], q[1], hw, q[3], x, y, lw, hh); ctx.drawImage(I2, q[0] + hw, q[1], hw, q[3], x + w - lw, y, lw, hh);
            if (k > 0.01) { ctx.globalAlpha = a0 * 0.55 * Math.sin(th); ctx.fillStyle = 'rgb(40,30,22)'; ctx.fillRect(x, y, lw, hh); ctx.fillRect(x + w - lw, y, lw, hh); ctx.globalAlpha = a0; } } } }
        return; }
      const D = DOORS[p.cell]; if (D) { const gp = L.places.find((q) => q.kind === 'gate' && Math.abs(q.x - p.x) < 2 && Math.abs(q.y - p.y) < 2), st = gp && gates.get(gp.id), k = st ? (st.open ? smooth(0, 0.9, now - st.t) : 1 - smooth(0, 0.9, now - st.t)) : 0, a = D.open ? k : 1 - k;
        const [B2, I2] = standing(D.cell), q = B2.cells[D.cell]; if (q && a > 0.01) { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * a; ctx.setTransform(p.flip * z, 0, 0, z, X, Y);
          for (const [x0, y0, x1, y1] of D.rects) ctx.drawImage(I2, q[0], q[1], q[2], q[3], (x0 - D.foot[0]) * D.s, (y0 - D.foot[1]) * D.s, (x1 - x0) * D.s, (y1 - y0) * D.s); ctx.globalAlpha = a0; } } },
  });
  return G;
}
