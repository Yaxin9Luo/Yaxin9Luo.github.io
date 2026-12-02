// 火尖枪 in brush, round 2 (2026-12-01; the user: the treasures are ink-and-brush painting again, painted better; the lead on round 1:
// no ink, feathers, a vector spearhead, airbrushed lanes). The design is in the shared notes, treasures-audit/firespear-brush-design.md.
// Ink carries it: 浓墨 and 焦墨 laid first, 淡墨 washes that bloom and dry to a tide line, cinnabar and a little gold over the ink as
// the fire. Baked by `SET=spearfire node fx.gen.mjs` into ../baked/spearfire.webp + spearfire.json, on a sheet of its own. Units are
// world units.
//   sfbody_{0,1,2}    the thrust: hand at x = 0, point at x = 450 (axis x: laid from the hand out)
//   sfwash_{0,1}      the 淡墨 bloom the stroke leaves on the paper, which stays and dries after it breaks (axis x, the same frame)
//   sfbreak_{0,1}     the thrust broken into dry fragments of ink and cinnabar, and embers (axis x, the same frame)
//   sfsplash_{0,1}    泼墨 at the strike: ink and cinnabar thrown off the point, pivot at the point, flying toward +x
//   sfgather          the brush pressed down at his hand before the thrust (起笔): an ink blot, pivot at its middle
//   sffork_{0,1}      the evolved fork: the same hand, smaller (axis x, point at x = 300)
//   sfbloom_{0,1}     the burn lane on the ground, wet: ink and cinnabar pooled, a tide line (flat, along x from 0 to 400)
//   sfscorch_{0,1}    the same lane dried: 焦墨 dry strokes along it and an ash-grey wash (flat, along x)
//   sfflame_{0,1,2}   a small flame standing on a burning lane, foot at the pivot
export function spearfire({cell, PAINT, pts, off, part, spline}) {
  const TAU = Math.PI * 2, L = 430;
  const M = {
    ink: {base: 'gouache', note: '浓墨: ink ground thick, a full brush', body: .7, ridges: .22, level: .3, gloss: .08, dry: .3, reach: 0, open: .05, bury: .9},
    burnt: {base: 'gouache', note: '焦墨: ink ground thickest, the brush nearly dry', body: .5, opacity: .97, ridges: .3, grain: .12, gloss: .05, dry: .7, charge: .95, reach: 0, open: 0},
    wash: {base: 'ink', note: '淡墨: ink let down with water, a stain that dries to a darker rim', opacity: .38},
    pale: {base: 'ink', note: 'ink let down further', opacity: .2},
    flesh: {base: 'gouache', note: 'cinnabar in glue', body: 1.0, ridges: .22, grain: .05, level: .2, gloss: .05, dry: .35, reach: 0, open: .1, bury: .85},
    hair: {base: 'gouache', note: 'cinnabar on a brush nearly dry', body: .35, opacity: .9, ridges: .3, grain: .14, gloss: .02, dry: .85, charge: .7, reach: 0, open: 0},
    thin: {base: 'gouache', note: 'cinnabar let down: thin body colour, the paper and ink show through', body: .15, opacity: .55, ridges: .08, grain: .16, gloss: 0, dry: .55, reach: 0, open: 0, bury: .25},
    hot: {base: 'gouache', note: 'orpiment, thick and clean', body: 1.2, ridges: .2, level: .2, gloss: .05, dry: .15, reach: 0, open: 0, bury: .95},
    core: {base: 'gouache', note: 'clean cinnabar for the hot core, laid last and left alone', body: 1.3, ridges: .18, level: .25, gloss: .05, dry: .1, reach: 0, open: 0, merge: 0, pickup: 0, bury: 1},
  };
  const B = {
    split: {base: 'dry', note: 'a loaded brush whose hairs part as it runs: 飞白', streak: 2.2, gaps: .25, rag: 10},
    splitR: {base: 'round', note: 'the same on a round brush, so the dry tail narrows to nothing (a flat brush keeps its width and ends square)', clump: 3, streak: 2.2, gaps: .28, rag: 10, wobble: .2},
    load: {base: 'round', note: 'a large pointed brush, fully loaded', clump: 3, streak: 1.2, wobble: .2, var: .06},
  };
  const line = (v, n = 30, len = L) => pts(t => [len * t, (2 + v) * Math.sin(t * 4.4 + v * 1.7) * (0.3 + t * 0.7)], n);
  const rev = (p) => p.slice().reverse();
  const at = (p, t) => p[Math.max(0, Math.min(p.length - 1, Math.round(t * (p.length - 1))))];

  // a flick thrown off the stroke: one decided stroke, ink under and cinnabar over, leaving the body back and up, its end in dry hair
  function flick(st, R, x, y, h, w, lift) {   // (round 3: one or two of them, large and fast)
    const P = spline([[x + h * .12, y + 2], [x - h * .25, y - h * lift * .08], [x - h * .6, y - h * lift * .35], [x - h * .85, y - h * lift * .72], [x - h * .9, y - h * lift]], 12);   // leaves along the body, then rises
    st(M.burnt, B.split, P, {w: w * .85, c: PAINT.ink, pr: [.9, 1, .8, .55, .3, .1]});
    st(M.flesh, B.load, off(part(P, 0, .55), -w * .2), {w: w * .8, c: PAINT.red, pr: [.6, 1, .7, .3, .05]});
    st(M.hair, B.split, off(part(P, .35, .9), -w * .15), {w: w * .7, c: PAINT.red, pr: [.8, .5, .2, .02]});
    st(M.hot, 'line', off(part(P, .05, .4), -w * .3), {w: R(1.2, 1.8), c: PAINT.orpiment, pr: [.3, 1, .2]});
  }
  // the thrust as one loaded stroke: ink first, pressed at the head and dragged back so the hairs part into 飞白 at the tail; 焦墨 on
  // its upper edge at the head; cinnabar over the front as the fire, vermilion at its heart, orpiment as the heat; flicks; the point
  function thrust(st, R, v, len, wt, cfg) {
    const p = line(v, 30, len), back = rev(p), tip = at(p, 1);
    st(M.ink, B.load, off(part(back, 0, .6), -4 * wt), {w: 12 * wt, c: PAINT.ink, pr: [.12, .55, .9, 1, .9, .78, .62, .48, .34]});   // from the point it swells, then thins back
    for (let k = 0; k < 5; k++) { const end = 1 - k * .1 - R(0, .05), o2 = (k - 2) * 3.2 * wt; st(M.burnt, B.split, off(part(back, .38, end), o2), {w: (7.5 - Math.abs(k - 2)) * wt, c: PAINT.ink, pr: [.9, .85, .7, .5, .3, .12]}); }   // the dry tail as a bundle of hairs of staggered length: it tapers and stays 飞白 (one flat stroke ends square)
    st(M.burnt, B.split, off(part(back, .55, .97), R(-5, 5) * wt), {w: 4 * wt, c: PAINT.ink, pr: [.7, .5, .3, .08]});
    st(M.burnt, 'drag', off(part(back, .02, .25), -8 * wt), {w: 6 * wt, c: PAINT.ink, pr: [.9, 1, .6, .2]});
    // the fire over the ink, in several loaded strokes, not one tube (the path runs back: + is the upper side)
    st(M.flesh, B.load, off(part(back, 0, .46), 2 * wt), {w: 17 * wt, c: PAINT.redHot, pr: [.1, .6, 1, .8, 1, .75, .45, .18, .04]});
    st(M.flesh, B.load, off(part(back, .1, .32), 1 * wt), {w: 9 * wt, c: PAINT.vermilion, pr: [.3, 1, .6, .1]});
    st(M.hair, B.split, off(part(back, .04, .5), 8 * wt), {w: 8 * wt, c: PAINT.redDeep, pr: [.3, 1, .8, .55, .3, .08]});   // its upper edge broken, dry
    st(M.flesh, B.load, off(part(back, .03, .24), 4 * wt), {w: 8 * wt, c: PAINT.vermilion, pr: [.2, 1, .8, .3]});
    st(M.hot, B.load, off(part(back, .05, .18), 3 * wt), {w: 3 * wt, c: PAINT.orpiment, pr: [.2, 1, .5, .1]});
    for (let k = 0; k < 2; k++) { const a = R(.05, .22); st(M.burnt, B.split, off(part(back, a, a + R(.06, .12)), R(3, 7) * wt), {w: R(3, 5) * wt, c: PAINT.ink, pr: [.8, 1, .4, .05]}); }   // 破墨 over the red
    st(M.hair, B.split, off(part(back, .35, .8), 3 * wt), {w: 12 * wt, c: PAINT.red, pr: [.8, .65, .45, .22, .05]});
    st(M.hot, 'line', off(part(p, .7, .93), -6 * wt), {w: 2.2 * wt, c: PAINT.orpiment, pr: [.2, 1, .7, .1]});
    // the tail, each variant its own: one long split stroke, three hairs parting, or a dry end curling up
    if (cfg.tail === 'split') for (let k = 0; k < 3; k++) st(M.burnt, B.split, pts(u => [len * (.35 - .35 * u), (k - 1) * 9 * wt * u * u + R(-2, 2)], 8), {w: R(5, 8) * wt, c: PAINT.ink, pr: [.7, .5, .3, .05]});
    if (cfg.tail === 'curl') st(M.burnt, B.split, spline([[len * .3, 0], [len * .12, -2], [len * .02, -14 * wt], [len * .06, -30 * wt]], 8), {w: 9 * wt, c: PAINT.ink, pr: [.7, .55, .3, .05]});
    // the flicks: one or two, large and fast, each variant its own
    cfg.flicks.forEach(([t, h, lift, side]) => { const q = at(p, t + R(-.02, .02)); flick(st, R, q[0], q[1] - 6 * wt * side, h * wt, (side < 0 ? 9 : 14) * wt, lift * .6 * side); });
    // the point: the stroke's own head drawn out sharp in ink, a little gold-ochre along it, no outline
    st(M.ink, B.load, [[tip[0] - 20, tip[1] - .5 * wt], [tip[0] + 6 * wt, tip[1] - .5 * wt], [tip[0] + 26 * wt, tip[1]]], {w: 8 * wt, c: PAINT.ink, pr: [.7, .55, .3, .1, .01]});   // 出锋: the point carried on out of the head
    st('scumble', 'drag', [[tip[0] - 4, tip[1] - 1.5 * wt], [tip[0] + 14 * wt, tip[1] - 1 * wt]], {w: 1.8 * wt, c: PAINT.goldHi, a: .9, pr: [.3, 1, .2]});
    // the hot core, laid last and left alone: clean cinnabar down the head, a thread of orange-gold in its middle
    st(M.core, B.load, off(part(back, .03, .42), 3 * wt), {w: 9 * wt, c: PAINT.vermilion, pr: [.2, .9, 1, .9, .6, .25, .05]});
    st(M.core, B.load, off(part(back, .05, .3), 3 * wt), {w: 3 * wt, c: PAINT.orpiment, pr: [.2, 1, .8, .4, .08]});
    return p;
  }

  /* ---------------- the thrust ---------------- */
  const BODY = [{tail: 'long', flicks: [[.7, 120, 1, 1], [.42, 46, .8, -1]]}, {tail: 'split', flicks: [[.55, 100, 1.1, 1], [.8, 58, .9, 1]]}, {tail: 'curl', flicks: [[.62, 132, .9, 1]]}];
  for (let v = 0; v < 3; v++) cell(`sfbody_${v}`, [-30, -110, 480, 40], 'x', (st, {R}) => { thrust(st, R, v, L, 1, BODY[v]); }, 'spearfire');

  /* ---------------- the 淡墨 bloom it leaves, wet, and dried ---------------- */
  // Its outline (round 4: an 18-point polygon filled flat read as a grey block with cut edges in the fight): many points, lobed by
  // three waves of its own, pointed at both ends, fixed by the variant so the dried rim lies on the wet bloom.
  const washShape = (v) => { const up = [], dn = [], N = 60;
    for (let i = 0; i <= N; i++) { const u = i / N, x = L * (.1 + .88 * u), env = Math.pow(Math.sin(Math.PI * u), .75), lob = 1 + .22 * Math.sin(u * 17 + v * 2.3) + .12 * Math.sin(u * 41 + v) + .06 * Math.sin(u * 83 + v * 5);
      up.push([x, -(2 + 34 * env * lob)]); dn.push([x, (1 + 18 * env * (1 + .25 * Math.sin(u * 23 + v * 3.1) + .1 * Math.sin(u * 57 + v)))]); }
    return {shape: up.concat(dn.slice().reverse()), up, dn}; };
  // where the ink is dropped in, fixed by the variant (no chance), so the dried bloom is the same bloom
  const drops = (v) => Array.from({length: 8}, (_, k) => { const h = (n) => (Math.sin((k + 1) * 12.9898 + v * 78.233 + n * 37.719) * 43758.5453) % 1, f = (n) => Math.abs(h(n));
    const x0 = L * (.3 + .6 * f(1)), x1 = Math.max(L * .24, x0 - 20 - 40 * f(3)); return {a: [x0, -14 + 14 * f(2)], b: [x1, -16 + 14 * f(4)], w: 8 + 7 * f(5)}; });   // inside the water: a drop on dry paper keeps a hard edge
  // wet: water laid in that shape and ink dropped into it: it spreads to the wet edge, darker where it pools, grainy inside
  for (let v = 0; v < 2; v++) cell(`sfwash_${v}`, [-30, -90, 480, 60], 'x', (st, {fl, flow}) => {
    fl('water', washShape(v).shape, {});
    for (const d of drops(v)) st({base: 'ink', opacity: .3, rim: .9, gran: .6}, 'round', [d.a, d.b], {w: d.w, c: PAINT.ink, pr: [.6, 1, .6]});
    flow(1.2);
  }, 'spearfire');
  // dried: the same bloom laid paler and let dry further: it has dried from the edges in to a tide line, the inside thin and grainy
  for (let v = 0; v < 2; v++) cell(`sfwashdry_${v}`, [-30, -90, 480, 60], 'x', (st, {fl, flow}) => {
    fl('water', washShape(v).shape, {});
    for (const d of drops(v)) st({base: 'ink', opacity: .16, rim: 1, gran: .8}, 'round', [d.a, d.b], {w: d.w, c: PAINT.ink, pr: [.6, 1, .6]});
    flow(2);
  }, 'spearfire');

  /* ---------------- the thrust broken into dry fragments ---------------- */
  for (let v = 0; v < 2; v++) cell(`sfbreak_${v}`, [-30, -80, 480, 30], 'x', (st, {R}) => {
    const p = line(v), back = rev(p);
    for (let k = 0; k < 5; k++) { const a = R(0, .7), b = a + R(.08, .22); st(M.burnt, B.split, off(part(back, a, b), R(-7, 7)), {w: R(6, 14), c: PAINT.ink, a: .9, pr: [.6, .9, .5, .1]}); }
    for (let k = 0; k < 4; k++) { const a = R(0, .6), b = a + R(.06, .18); st(M.hair, B.split, off(part(back, a, b), R(-10, 2)), {w: R(5, 10), c: PAINT.red, pr: [.5, .9, .4, .05]}); }
    for (let k = 0; k < 3; k++) { const q = at(p, R(.3, .9)), h = R(20, 40); st(M.burnt, B.split, [[q[0], q[1] - 8], [q[0] - h * .5, q[1] - 8 - h * .45], [q[0] - h, q[1] - 8 - h * .7]], {w: R(4, 7), c: PAINT.ink, a: .85, pr: [.7, .5, .2]}); }
    for (let k = 0; k < 16; k++) { const q = at(p, R(.2, 1)), x = q[0] + R(-8, 8), y = q[1] - R(0, 46); st(M.hot, 'dab', [[x, y], [x + .6, y - .3]], {w: R(1.3, 2.8), c: PAINT[k % 3 ? 'vermilion' : 'orpiment'], pr: [1, 1]}); }
  }, 'spearfire');

  /* ---------------- 泼墨 at the strike ---------------- */
  // larger than the stroke (round 3): a wet blot at the point with ink dropped in, streaks flung on along the thrust, ink and
  // cinnabar thrown far, one curved flick
  for (let v = 0; v < 2; v++) cell(`sfsplash_${v}`, [-40, -140, 440, 140], 'x', (st, {R, fl, dot, flow}) => {
    const blob = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = (30 + R(-8, 12)) * (Math.cos(a) > 0 ? 1.7 : 1); blob.push([22 + Math.cos(a) * r, Math.sin(a) * r * .8]); }
    fl('water', blob, {});
    dot(M.wash, [30, R(-4, 4)], R(20, 26), {c: PAINT.ink}); dot(M.ink, [12, 0], R(9, 12), {c: PAINT.ink}); dot(M.flesh, [26, R(-6, 0)], R(6, 8), {c: PAINT.red});
    flow(.6);
    for (let k = 0; k < 8; k++) { const a = R(-.28, .28) * (k < 3 ? .4 : 1), d0 = R(20, 50), l = R(90, 260) * (1 - Math.abs(a));
      st(k % 3 === 1 ? M.hair : M.burnt, B.split, [[Math.cos(a) * d0, Math.sin(a) * d0], [Math.cos(a) * (d0 + l * .5), Math.sin(a) * (d0 + l * .5) + R(-4, 4)], [Math.cos(a) * (d0 + l), Math.sin(a) * (d0 + l)]], {w: R(5, 12), c: PAINT[k % 3 === 1 ? 'red' : 'ink'], pr: [1, .8, .5, .25, .05]}); }
    const lobes = [R(-.5, -.15), R(-.1, .1), R(.15, .5)];
    for (let k = 0; k < 70; k++) { const a = lobes[k % 3] + R(-.25, .25), d = 40 + Math.pow(R(0, 1), .75) * 340, r = (k < 12 ? R(3, 7) : R(1, 3.4)) * (1 - d / 560), x = Math.cos(a) * d, y = Math.sin(a) * d;
      dot(k % 3 === 1 ? M.flesh : M.ink, [x, y], r, {c: PAINT[k % 3 === 1 ? (k % 2 ? 'vermilion' : 'red') : 'ink']}); }
    const side = v ? 1 : -1; st(M.flesh, B.load, spline([[40, 0], [110, side * 10], [170, side * 40], [200, side * 80]], 10), {w: 12, c: PAINT.red, pr: [1, .8, .5, .2, .03]});
    st(M.burnt, B.split, spline([[44, side * 3], [114, side * 14], [172, side * 44], [196, side * 84]], 10), {w: 9, c: PAINT.ink, pr: [.3, .8, .6, .3, .05]});
  }, 'spearfire');

  /* ---------------- the brush pressed down at his hand ---------------- */
  // a quick ink ring thrown round his spear hand (three quarters of a turn, dry where it ends) and a cinnabar spark in it
  cell('sfgather', [-50, -50, 50, 50], '', (st, {R, dot}) => {
    const a0 = R(0, TAU); st(M.ink, B.load, pts(u => [Math.cos(a0 + u * 4.6) * (30 - u * 4), Math.sin(a0 + u * 4.6) * (26 - u * 4)], 18), {w: 7, c: PAINT.ink, pr: [.6, 1, .9, .7, .5, .3, .15]});
    st(M.burnt, B.split, pts(u => [Math.cos(a0 + 3.6 + u * 1.4) * 27, Math.sin(a0 + 3.6 + u * 1.4) * 23], 8), {w: 6, c: PAINT.ink, pr: [.7, .5, .2]});
    dot(M.core, [R(-3, 3), R(-3, 3)], R(5, 7), {c: PAINT.vermilion}); dot(M.hot, [R(-2, 2), R(-2, 2)], R(2, 3), {c: PAINT.orpiment});
    for (let k = 0; k < 8; k++) { const a = R(0, TAU), d = R(34, 46); dot(k % 2 ? M.ink : M.flesh, [Math.cos(a) * d, Math.sin(a) * d], R(1, 2.4), {c: PAINT[k % 2 ? 'ink' : 'red']}); }
  }, 'spearfire');

  /* ---------------- the fork: the same hand, smaller ---------------- */
  for (let v = 0; v < 2; v++) cell(`sffork_${v}`, [-20, -70, 340, 30], 'x', (st, {R}) => { thrust(st, R, v + 1, 300, .62, {tail: v ? 'split' : 'long', flicks: [[v ? .6 : .7, 80, 1, 1]]}); }, 'spearfire');

  /* ---------------- the burn lane on the ground ---------------- */
  const laneShape = (v, R, w0) => { const up = [], dn = [];
    for (let i = 0; i <= 20; i++) { const x = 400 * i / 20, taper = Math.min(1, x / 50, (400 - x) / 60), w = w0 * (.4 + .6 * taper) * (1 + .3 * Math.sin(x * .05 + v * 3) + R(-.15, .15));
      up.push([x + R(-4, 4), -w + 3 * Math.sin(x * .02 + v)]); dn.push([x + R(-4, 4), w * .85 + 3 * Math.sin(x * .02 + v)]); }
    return up.concat(dn.reverse()); };
  // wet: water along the lane, ink dropped in: it blooms to the wet edge and dries there to a tide line, granulating; then a dry drag of
  // cinnabar along the lane's direction
  for (let v = 0; v < 2; v++) cell(`sfbloom_${v}`, [-20, -40, 430, 40], 'x', (st, {R, fl, dot, flow}) => {
    fl('water', laneShape(v, R, 24), {});
    for (let k = 0; k < 6; k++) { const x0 = R(20, 360); st(k % 2 ? M.wash : M.pale, 'round', [[x0, R(-6, 6)], [x0 + R(30, 60), R(-6, 6)]], {w: R(8, 14), c: PAINT.ink, pr: [.5, 1, .5]}); }
    flow(.7);
    for (let k = 0; k < 4; k++) { const a = R(0, .4), x0 = 400 * a, x1 = 400 * Math.min(1, a + R(.3, .6)), y = R(-8, 8); st(M.hair, B.split, [[x0, y], [(x0 + x1) / 2, y + R(-3, 3)], [x1, y + R(-3, 3)]], {w: R(7, 12), c: PAINT[k % 2 ? 'red' : 'vermilion'], pr: [.9, .8, .6, .3, .05]}); }
    for (let k = 0; k < 10; k++) dot(M.hot, [R(10, 390), R(-14, 14)], R(.7, 1.6), {c: PAINT[k % 2 ? 'orpiment' : 'vermilion']});
  }, 'spearfire');
  // dried: 焦墨 dry strokes along the lane, an ash-grey wash on dry paper with its rim, a few embers still red
  for (let v = 0; v < 2; v++) cell(`sfscorch_${v}`, [-20, -40, 430, 40], 'x', (st, {R, dot}) => {
    for (let k = 0; k < 3; k++) { const x0 = R(0, 60) + k * 120; st(M.pale, 'round', [[x0, R(-4, 4)], [x0 + R(90, 140), R(-4, 4)]], {w: R(16, 24), c: PAINT.ink, pr: [.3, .9, 1, .9, .3]}); }
    for (let k = 0; k < 5; k++) { const a = R(0, .5), x0 = 400 * a, x1 = 400 * Math.min(1, a + R(.25, .5)), y = R(-9, 9); st(M.burnt, B.split, [[x0, y], [(x0 + x1) / 2, y + R(-2, 2)], [x1, y + R(-3, 3)]], {w: R(5, 10), c: PAINT.ink, a: .85, pr: [.9, .8, .5, .2, .03]}); }
    for (let k = 0; k < 2; k++) st(M.hair, B.split, pts(t => [400 * (R(.1, .3) + t * .5), R(-5, 5)], 6), {w: R(4, 7), c: PAINT.redDeep, pr: [.6, .8, .4, .1]});
    for (let k = 0; k < 8; k++) dot(M.hot, [R(10, 390), R(-10, 10)], R(.8, 1.6), {c: PAINT[k % 3 ? 'vermilion' : 'orpiment']});
  }, 'spearfire');
  // a flame standing on a burning lane: an ink stroke rising with cinnabar over it and a clean hot core, a second smaller tongue beside
  for (let v = 0; v < 3; v++) cell(`sfflame_${v}`, [-40, -100, 40, 8], 'up', (st, {R}) => {
    const lean = [-.25, .1, .3][v], sw = lean > 0 ? -1 : 1;
    [[1, 0], [.62, -sw]].forEach(([sz, off0]) => { const h = (70 + 14 * v) * sz, x0 = off0 * 12, P = spline([[x0, 0], [x0 + lean * h * .3 + sw * 6, -h * .38], [x0 + lean * h * .8 - sw * 4, -h * .74], [x0 + lean * h + sw * h * .14, -h]], 10);
      st(M.ink, B.load, P, {w: 15 * sz, c: PAINT.ink, pr: [.9, 1, .75, .45, .2, .04]});
      st(M.flesh, B.load, off(part(P, 0, .8), sw * 2), {w: 12 * sz, c: PAINT.red, pr: [.8, 1, .7, .35, .06]});
      st(M.core, B.load, off(part(P, .05, .55), sw * 2), {w: 5 * sz, c: PAINT.vermilion, pr: [.5, 1, .6, .1]});
      st(M.burnt, B.split, part(P, .45, 1), {w: 8 * sz, c: PAINT.ink, pr: [.6, .4, .1]}); });
    st(M.hot, 'dab', [[R(-3, 3), -10], [R(-3, 3), -20]], {w: 4, c: PAINT.orpiment, pr: [1, .3]});
  }, 'spearfire');

}
