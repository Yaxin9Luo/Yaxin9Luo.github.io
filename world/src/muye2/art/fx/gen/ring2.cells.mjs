// 乾坤圈 in brush (2026-12-02; the user: the treasures are ink-and-brush painting again, painted better; the 火尖枪 (5e5b763) and the
// 玲珑宝塔 (7344b8e) set the hand). The design is in the shared notes, treasures-audit/ring-brush-design.md. Baked by
// `SET=ring2 node fx.gen.mjs` into ../baked/ring2.webp + ring2.json, on a sheet of its own. Units are world units.
//   rr_ring_{e}_{t}  the ring in flight, its middle at the pivot, about 100 across, flying toward +x; t = 0 face-on, 1 three-quarter,
//                    2 nearly edge-on (the same stroke foreshortened along the flight); e = 1 the evolved 乾坤无极
//   rr_silk_{e}_{v}  its silk tie: the knot at the pivot, two ribbons trailing toward -x; v = three flutters
//   rr_trail_{0,1}   the dry stroke laid behind it along its path: tail at the left, loaded at the right where the ring is (along +x)
//   rr_back_{0,1}    the evolved return: a longer, wetter 浓墨 stroke (along +x, loaded at the right)
//   rr_hit_{0,1}     the bite: a short bright gold arc, a small ink splash thrown on along the blow (+x), gold flecks
//   rr_mark_{0,1}    a small 淡墨 bloom on the ground under the struck foe (flat, its middle at the pivot)
//   rr_catch         a small ink 圆相 closing round his hand, with a touch of gold
export function ring2({cell, PAINT, pts, off, part, spline}) {
  const TAU = Math.PI * 2;
  const M = {
    ink: {base: 'gouache', note: '浓墨: ink ground thick, a full brush', body: .7, ridges: .22, level: .3, gloss: .08, dry: .3, reach: 0, open: .05, bury: .9},
    burnt: {base: 'gouache', note: '焦墨: the brush nearly dry', body: .5, opacity: .97, ridges: .3, grain: .12, gloss: .05, dry: .7, charge: .95, reach: 0, open: 0},
    wash: {base: 'ink', note: '淡墨: ink let down with water', opacity: .34},
    pale: {base: 'ink', note: 'ink let down further', opacity: .16},
    gold: {base: 'gouache', note: 'gold-ochre body colour, laid thick inside the ink', body: .8, ridges: .2, grain: .1, level: .25, gloss: .04, dry: .3, reach: 0, open: 0, bury: .7},
    goldDry: {base: 'gouache', note: 'gold on a nearly dry brush: the lit side', body: .35, opacity: .92, ridges: .3, grain: .14, gloss: .03, dry: .8, charge: .7, reach: 0, open: 0},
    flesh: {base: 'gouache', note: 'cinnabar in glue', body: 1.0, ridges: .22, grain: .05, level: .2, gloss: .05, dry: .35, reach: 0, open: .1, bury: .85},
    hair: {base: 'gouache', note: 'cinnabar on a brush nearly dry', body: .35, opacity: .9, ridges: .3, grain: .14, gloss: .02, dry: .85, charge: .7, reach: 0, open: 0},
    thin: {base: 'gouache', note: 'cinnabar let down: thin body colour, the paper shows through', body: .15, opacity: .6, ridges: .08, grain: .16, gloss: 0, dry: .5, reach: 0, open: 0, bury: .25},
    leaf: {base: 'gouache', note: '泥金: gold ground in glue, laid thick and left alone', body: 1.15, ridges: .16, grain: .06, level: .3, gloss: .04, dry: .2, reach: 0, open: 0, merge: 0, pickup: 0, bury: 1},
    hot: {base: 'gouache', note: 'clean colour laid last', body: 1.2, ridges: .18, level: .25, gloss: .05, dry: .12, reach: 0, open: 0, merge: 0, bury: 1},
  };
  const B = {
    split: {base: 'dry', note: '飞白', streak: 2.2, gaps: .25, rag: 10},
    splitR: {base: 'round', note: 'a round brush whose hairs part, so a dry end narrows to nothing', clump: 3, streak: 2.2, gaps: .28, rag: 10, wobble: .2},
    load: {base: 'round', note: 'a large pointed brush, fully loaded', clump: 3, streak: 1.2, wobble: .2, var: .06},
  };
  const rev = (p) => p.slice().reverse();

  /* ---------------- the ring ---------------- */
  // round 2 (the lead: khaki, an even band with an outline, a drawn hoop): one turn of the wrist, heavy where it starts, thinning, 飞白
  // where it closes; ink laid first, then clean 泥金 and 石黄 over it thick and left alone, so the ink shows only at the outer edge and where
  // the stroke opens; a brighter touch on the near rim. The three tilts are that same stroke foreshortened along the flight (its course,
  // widths and start fixed per form, not drawn anew). No silk here: the silk is its own cells (rr_silk), so it can trail and snap.
  const TILT = [1, .56, .24];
  for (let e = 0; e < 2; e++) for (let t = 0; t < 3; t++) cell(`rr_ring_${e}_${t}`, [-62, -62, 62, 62], 'x', (st, {R}) => {
    const f = TILT[t], Ro = 47, a0 = e ? -2.55 : -2.2, turn = 1.04;
    const C = (r, u0, u1, n = 44, wob = 0) => pts(u => { const s2 = u0 + (u1 - u0) * u, a = a0 + s2 * turn * TAU, rr = r * (1 + .018 * Math.sin(s2 * 9 + e)) - wob * s2; return [Math.cos(a) * rr * f, Math.sin(a) * rr]; }, n);
    const W0 = e ? 19 : 16;
    // the ink turn: pressed in, heavy, thinning round, parting dry where it closes over its start
    st(M.ink, B.load, C(Ro, -.025, .7), {w: W0, c: PAINT.ink, pr: [.2, .85, 1, 1, .9, .8, .72, .65]});   /* pressed in from a point, not cut square */
    for (let k = 0; k < 4; k++) st(M.burnt, B.split, C(Ro + (k - 1.5) * 2.2, .6, 1 - k * .015), {w: W0 * .38, c: PAINT.ink, pr: [.9, .75, .55, .3, .08]});
    // the gold over it, a little inside so the ink keeps only the outer edge: clean 泥金 thick and left alone, then 石黄 in its heart
    st(M.leaf, B.load, C(Ro - 2.8, -.01, .68), {w: W0 * .78, c: PAINT.goldLeaf, pr: [.4, 1, .95, .85, .75, .65]});
    st(M.leaf, B.split, C(Ro - 2.8, .62, .93), {w: W0 * .55, c: PAINT.goldLeaf, pr: [.8, .6, .35, .1]});
    st(M.hot, B.load, C(Ro - 3.2, .05, .55, 30), {w: W0 * .36, c: PAINT.orpiment, pr: [.2, 1, .8, .5, .1]});
    // the near rim (the lower arc, toward us): a brighter touch, short, laid last
    const near = pts(u => { const a = .35 + u * 1.9; return [Math.cos(a) * (Ro - 3) * f, Math.sin(a) * (Ro - 3)]; }, 14);
    st(M.hot, 'drag', near, {w: W0 * .28, c: PAINT[e ? 'leadWhite' : 'goldLeaf'], a: e ? .7 : 1, pr: [.1, .8, 1, .5, .05]});
    if (e) st(M.hot, 'drag', pts(u => { const a = -1.9 + u * 1.2; return [Math.cos(a) * (Ro - 3.5) * f, Math.sin(a) * (Ro - 3.5)]; }, 10), {w: 3, c: PAINT.orpiment, pr: [.2, 1, .2]});
  }, 'ring2');
  // the silk tie (the lead: good, keep it lively): a knot at the pivot, two flat cinnabar ribbons flicked back toward -x, three flutters,
  // drawn under the ring at its back and turned on a spring, so it trails and snaps over when the ring turns
  for (let e = 0; e < 2; e++) for (let v = 0; v < 3; v++) cell(`rr_silk_${e}_${v}`, [e ? -96 : -82, -32, 8, 32], 'x', (st, {R}) => {
    for (let k = 0; k < 2; k++) { const L = (e ? 84 : 70) * (1 - k * .2), sy = (k - .5) * 11, ph = v * 2.1 + k * 1.3, wav = (6 + 5 * v) * (k ? -1 : 1);
      const P = spline([[-2, 0], [-L * .3, sy * .45 + wav * .15 * Math.sin(ph)], [-L * .6, sy * .9 - wav * .45 * Math.cos(ph)], [-L * .82, sy * 1.15 + wav * .6 * Math.sin(ph + 1)], [-L, sy * 1.2 - wav * .3]], 16);
      const tw = v === 1 ? [.9, .5, 1, .4, .95, .7, .1] : [.9, 1, .45, .95, 1, .35, .8, .5, .1];
      st(M.thin, 'drag', P, {w: 11 - k * 1.5, c: PAINT.red, pr: tw});
      st(M.flesh, 'drag', off(P, -2.5), {w: 6 - k * .6, c: PAINT[k ? 'red' : 'redHot'], pr: tw});
      st(M.hair, B.split, part(P, .55, 1), {w: 9 - k, c: PAINT.redDeep, pr: [.9, .6, .3, .05]});
      st(M.ink, 'line', off(part(P, .05, .5 + v * .08), 5 - k * .5), {w: 1.1, c: PAINT.ink, a: .75, pr: [.2, 1, .4, 1, .1]}); }
    st(M.flesh, B.load, [[3, -4], [-4, 3]], {w: 8, c: PAINT.redDeep, pr: [1, .6]}); st(M.flesh, B.load, [[-4, -5], [2, 4]], {w: 6, c: PAINT.red, pr: [.6, 1]});
    st(M.ink, 'line', [[-6, -4], [-2, 5]], {w: 1, c: PAINT.ink, a: .7, pr: [.3, 1]});
  }, 'ring2');

  /* ---------------- the flight ---------------- */
  // round 2 (the lead: a grey smudge that lies about like dirt): mostly gold with an ink edge, short and quick; loaded at the ring (+x),
  // parting into dry gold hairs toward the tail, where it is gone
  const LT = 140;
  for (let v = 0; v < 2; v++) cell(`rr_trail_${v}`, [-6, -22, LT + 6, 22], 'x', (st, {R}) => {
    const p = pts(u => [LT * u, (4 + v * 2) * Math.sin(u * 3 + v * 2) * u], 18), back = rev(p);
    st(M.ink, B.load, off(part(back, 0, .35), 3.5), {w: 5, c: PAINT.ink, pr: [.2, .9, 1, .5, .1]});   // the ink edge, on one side only
    st(M.leaf, B.load, part(back, 0, .45), {w: 10, c: PAINT.goldLeaf, pr: [.3, 1, .9, .6, .3]});
    for (let k = 0; k < 4; k++) { const end = .95 - k * .1 - R(0, .05); st(M.goldDry, B.split, off(part(back, .1, end), (k - 1.5) * 2.4), {w: 4.5 - Math.abs(k - 1.5), c: PAINT[k % 2 ? 'orpiment' : 'goldLeaf'], pr: [.95, .7, .4, .12]}); }
    st(M.burnt, B.split, off(part(back, .2, .6), 4), {w: 2.4, c: PAINT.ink, a: .7, pr: [.8, .4, .05]});
  }, 'ring2');
  // the evolved return: longer, the same gold with a heavier ink edge
  const LB = 220;
  for (let v = 0; v < 2; v++) cell(`rr_back_${v}`, [-6, -26, LB + 6, 26], 'x', (st, {R}) => {
    const p = pts(u => [LB * u, (5 + v * 3) * Math.sin(u * 3.6 + v * 1.6) * u], 24), back = rev(p);
    st(M.ink, B.load, off(part(back, 0, .55), 4), {w: 7, c: PAINT.ink, pr: [.2, .9, 1, .8, .5, .15]});
    st(M.leaf, B.load, part(back, 0, .55), {w: 12, c: PAINT.goldLeaf, pr: [.3, 1, .95, .8, .5, .2]});
    st(M.hot, B.load, off(part(back, .02, .3), -1), {w: 4, c: PAINT.orpiment, pr: [.3, 1, .4]});
    for (let k = 0; k < 4; k++) { const end = .95 - k * .08 - R(0, .05); st(M.goldDry, B.split, off(part(back, .35, end), (k - 1.5) * 2.8), {w: 4.5, c: PAINT.goldLeaf, pr: [.9, .6, .3, .08]}); }
  }, 'ring2');

  /* ---------------- the strike ---------------- */
  // round 2 (the lead: dark scratches in a crowd; a ring cuts, it does not crush): where the ring bites, one bright short arc of gold with
  // an ink edge outside it; a small ink splash thrown on along the blow (+x), smaller than the pagoda's; gold flecks with the ink
  for (let v = 0; v < 2; v++) cell(`rr_hit_${v}`, [-50, -70, 120, 70], 'x', (st, {R, fl, dot, flow}) => {
    const blob = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = (12 + R(-3, 4)) * (Math.cos(a) > 0 ? 1.4 : 1); blob.push([10 + Math.cos(a) * r, Math.sin(a) * r * .8]); }
    fl('water', blob, {}); dot(M.wash, [12, 0], R(9, 11), {c: PAINT.ink}); flow(.5);
    st(M.ink, B.load, [[4, R(-2, 2)], [14, R(-2, 2)], [26, R(-1, 1)]], {w: 8, c: PAINT.ink, pr: [.5, 1, .2]});
    for (let k = 0; k < 4; k++) { const a = (k - 1.5) * .28 + R(-.08, .08), d0 = R(16, 24), l = R(22, 46);
      st(M.burnt, B.splitR, [[Math.cos(a) * d0, Math.sin(a) * d0], [Math.cos(a) * (d0 + l * .5), Math.sin(a) * (d0 + l * .5)], [Math.cos(a) * (d0 + l), Math.sin(a) * (d0 + l)]], {w: R(4, 6.5), c: PAINT.ink, pr: [1, .8, .4, .05]}); }
    for (let k = 0; k < 18; k++) { const a = R(-.7, .7), d = 26 + Math.pow(R(0, 1), .8) * 70, r = R(.9, 2.6) * (1 - d / 140); dot(M.ink, [Math.cos(a) * d, Math.sin(a) * d], r, {c: PAINT.ink}); }
    // the bite: an arc across the blow, as the ring's own edge would cut it
    const sgn = v ? 1 : -1, arc = pts(u => { const a = Math.PI + sgn * (-.9 + u * 1.8); return [30 + Math.cos(a) * 38, Math.sin(a) * 38]; }, 18);
    st(M.ink, B.load, off(arc, -5.5), {w: 6, c: PAINT.ink, pr: [.1, .8, 1, .7, .05]});
    st(M.leaf, B.load, arc, {w: 13, c: PAINT.goldLeaf, pr: [.1, .8, 1, .8, .1]});
    st(M.hot, 'drag', part(arc, .3, .7), {w: 4.5, c: PAINT.leadWhite, a: .8, pr: [.2, 1, .2]});
    for (let k = 0; k < 9; k++) { const a = R(-.9, .9), d = R(18, 75), w = R(2.5, 4.5); dot(k % 3 ? M.leaf : M.hot, [Math.cos(a) * d, Math.sin(a) * d], w * .55, {c: PAINT[k % 3 ? 'goldLeaf' : 'orpiment']}); }
  }, 'ring2');
  // under the struck foe: a small 淡墨 bloom that dries to its rim
  for (let v = 0; v < 2; v++) cell(`rr_mark_${v}`, [-70, -70, 70, 70], '', (st, {R, fl, dot, flow}) => {
    const sh = pts(u => [Math.cos(u * TAU) * (50 + 6 * Math.sin(u * 7 + v * 2) + 3 * Math.sin(u * 13)), Math.sin(u * TAU) * (48 + 5 * Math.sin(u * 5 + v))], 60);
    fl('water', sh, {}); for (let k = 0; k < 4; k++) { const a = R(0, TAU), d = R(10, 30); dot(M.wash, [Math.cos(a) * d, Math.sin(a) * d], R(9, 14), {c: PAINT.ink}); }
    flow(.75);
  }, 'ring2');
  // the catch: a small ink 圆相 closing round his hand, a touch of gold in it
  cell('rr_catch', [-46, -46, 46, 46], '', (st, {R, dot}) => {
    const a0 = R(0, TAU), C = pts(u => [Math.cos(a0 + u * 5.8) * (32 - u * 3), Math.sin(a0 + u * 5.8) * (30 - u * 3)], 24);
    st(M.ink, B.load, part(C, 0, .6), {w: 8, c: PAINT.ink, pr: [.7, 1, .9, .7]}); st(M.burnt, B.split, part(C, .5, 1), {w: 7, c: PAINT.ink, pr: [.8, .5, .2, .03]});
    st(M.goldDry, 'drag', pts(u => [Math.cos(a0 + .4 + u * 2) * 27, Math.sin(a0 + .4 + u * 2) * 25], 10), {w: 3.2, c: PAINT.goldLeaf, pr: [.3, 1, .3]});
    dot(M.hot, [R(-2, 2), R(-2, 2)], 2.6, {c: PAINT.goldLeaf});
  }, 'ring2');
}
