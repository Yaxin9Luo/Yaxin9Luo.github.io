// 玲珑宝塔 in brush (2026-12-02; the user: the treasures are ink-and-brush painting again, painted better; the 火尖枪 pilot, 5e5b763, set
// the hand). The design is in the shared notes, treasures-audit/tower-brush-design.md. A pagoda painted as a pagoda: 白描 ink line, a thin
// gold-ochre wash, its seven eaves each one loaded ink stroke with up-turned ends (飞檐), so it reads as a pagoda at game size. Baked by
// `SET=tower2 node fx.gen.mjs` into ../baked/tower2.webp + tower2.json, on a sheet of its own. Units are world units.
//   tw2pagoda_{0,1}  the pagoda standing, foot (the plinth's bottom middle) at the pivot, 300 tall, plinth 124 wide; 1 is the evolved 黄金宝塔
//   tw2ring_{0,1}    the dry ink ring marking the ground it will crush (flat, radius 100 round the pivot)
//   tw2shadow        the pale ink shadow gathering inside the ring as it falls (flat, radius 90)
//   tw2land_{0,1}    泼墨 thrown out round the plinth where it lands (flat, radius 190, empty in the middle)
//   tw2crack_{0,1}   焦墨 cracks running out from under it (flat, radius 170)
//   tw2dust_{0,1}    ink-wash dust rising at its foot (upright, foot at the pivot)
//   tw2roll_{0,1}    dust rolling out low along the ground from the landing (upright, foot at the pivot, rolling toward +x)
export const TW2 = {height: 300, foot: 124};
export function tower2({cell, PAINT, pts, off, part, spline}) {
  const TAU = Math.PI * 2;
  const M = {
    ink: {base: 'gouache', note: '浓墨: ink ground thick, a full brush', body: .7, ridges: .22, level: .3, gloss: .08, dry: .3, reach: 0, open: .05, bury: .9},
    burnt: {base: 'gouache', note: '焦墨: the brush nearly dry', body: .5, opacity: .97, ridges: .3, grain: .12, gloss: .05, dry: .7, charge: .95, reach: 0, open: 0},
    wash: {base: 'ink', note: '淡墨: ink let down with water', opacity: .32},
    pale: {base: 'ink', note: 'ink let down further', opacity: .16},
    gold: {base: 'gouache', note: 'gold-ochre let down: thin body colour, the ink shows through', body: .2, opacity: .7, ridges: .1, grain: .14, gloss: .02, dry: .45, reach: 0, open: 0, bury: .3},
    goldDry: {base: 'gouache', note: 'gold on a nearly dry brush: the lit side', body: .35, opacity: .9, ridges: .3, grain: .14, gloss: .03, dry: .8, charge: .7, reach: 0, open: 0},
    flesh: {base: 'gouache', note: 'cinnabar in glue', body: 1.0, ridges: .22, grain: .05, level: .2, gloss: .05, dry: .35, reach: 0, open: .1, bury: .85},
    hot: {base: 'gouache', note: 'clean colour laid last', body: 1.2, ridges: .18, level: .25, gloss: .05, dry: .12, reach: 0, open: 0, merge: 0, bury: 1},
  };
  const B = {
    split: {base: 'dry', note: '飞白', streak: 2.2, gaps: .25, rag: 10},
    load: {base: 'round', note: 'a large pointed brush, fully loaded', clump: 3, streak: 1.2, wobble: .2, var: .06},
  };

  /* ---------------- the pagoda ---------------- */
  // round 2 (the lead: drawn, not painted; seven identical bars, dead-symmetric; a stamp of red teeth): each eave one loaded stroke pressed
  // and lifted, thick in its middle, its corners flicked up on their own and dry, no two alike; the tower a touch off true; 淡墨 down its
  // shadow side, paper on its lit side; roof ridges and doors as a few dark accents; the lotus as single pressed dabs over an ink line
  for (let v = 0; v < 2; v++) cell(`tw2pagoda_${v}`, [-95, -340, 95, 8], 'up', (st, {R, dot}) => {
    const ev = v === 1, G = ev ? PAINT.goldHi : PAINT.ochreHi, G2 = ev ? PAINT.goldLeaf : PAINT.gold;
    // the plinth: an ink line laid in one pull; on it the lotus, two rows of pressed cinnabar dabs, uneven, overlapping
    st(M.ink, B.load, [[-66, -4], [-24, -2], [20, -3.5], [66, -5.5]], {w: 10, c: PAINT.ink, pr: [.45, 1, .85, 1, .5]});
    st(M.burnt, B.split, [[-60, -1], [60, -2]], {w: 5, c: PAINT.ink, pr: [.7, 1, .4]});
    for (let row = 0; row < 2; row++) for (let k = 0; k < 10 - row * 2; k++) { const x = -56 + row * 8 + k * (112 - row * 16) / (9 - row * 2) + R(-3, 3), y0 = -8 - row * 7 + R(-1.5, 1.5), lean = x * .05 + R(-1.5, 1.5), h = R(7, 12) - row * 2;
      st(M.flesh, B.load, [[x, y0], [x + lean, y0 - h]], {w: R(8, 13) - row * 2, c: PAINT[(k + row) % 3 === 0 ? 'redDeep' : (k % 2 ? 'red' : 'redHot')], pr: [1, .75, .25]});
      if (R(0, 1) < .5) st(M.hot, B.load, [[x + lean * .4, y0 - 2], [x + lean * .8, y0 - h * .6]], {w: 2.6, c: PAINT.vermilion, pr: [.6, 1, .2]}); }
    st(M.ink, 'line', [[-58, -10], [-20, -11], [20, -10.5], [58, -11.5]], {w: 1.1, c: PAINT.ink, a: .6, pr: [.2, 1, .4, 1, .2]});
    st(M.goldDry, 'drag', [[-56, -28], [0, -27], [56, -29]], {w: 3, c: G2, pr: [.4, 1, .8, 1, .4]});
    // the storeys, bottom up, drifting a little off true
    let y = -29, drift = 0; const lean = R(-.35, .35);
    for (let i = 0; i < 7; i++) { const bw = 78 - i * 7.5 + R(-2, 2), sh = 30 - i * 1.6 + R(-1, 1), top = y - sh; drift += lean + R(-.5, .5); const dx = drift;
      for (let k = 0; k < 5; k++) { const x = dx - bw / 2 + bw * (k + .5) / 5; st(k < 2 || ev ? M.goldDry : M.gold, 'drag', [[x, y - 2], [x + R(-1, 1), top + 2]], {w: bw / 4.4, c: k < 2 ? G2 : G, a: ev ? 1 : .9, pr: [.8, 1, .9]}); }
      if (ev) st(M.hot, 'drag', [[dx - bw * .2, y - 3], [dx - bw * .2, top + 4]], {w: bw * .14, c: PAINT.goldLeaf, a: .9, pr: [.5, 1, .6]});
      for (const sx of [-1, 1]) if (R(0, 1) < .85) st(M.ink, 'line', [[dx + sx * bw / 2, y - 1], [dx + sx * (bw / 2 - .5) + R(-.8, .8), (y + top) / 2], [dx + sx * (bw / 2 - 1), top + 3]], {w: R(1, 1.8), c: PAINT.ink, pr: [.2, 1, .1, .9, .5]});
      st(M.ink, B.load, [[dx + R(-1, 1), y - 2], [dx, top + sh * .5]], {w: 6.5 - i * .5, c: PAINT.ink, pr: [1, .9, .5]});   // the door
      // the eave: one loaded stroke pressed and lifted, its sag, span and weight its own, a little off level
      const span = bw + 38 - i * 2 + R(-4, 4), tilt = R(-2.5, 2.5), sag = R(1, 4), wE = 9.5 - i * .55 + R(-1, 1.5), ey = top, L0 = dx - span / 2 + R(-3, 2), L1 = dx + span / 2 + R(-2, 3);
      const E = [[L0 + 5, ey - 2 - tilt], [dx - span * .22, ey + sag * .6 - tilt * .4], [dx + R(-4, 4), ey + sag], [dx + span * .24, ey + sag * .5 + tilt * .4], [L1 - 5, ey - 2 + tilt]];
      st(M.wash, 'big', [[L0 + span * .1, ey - 4], [dx, ey - 11 + i * .4], [L1 - span * .1, ey - 4]], {w: 10, c: PAINT.ink, pr: [.3, 1, .4]});                    // the roof, in wash
      st(M.ink, B.load, E, {w: wE, c: PAINT.ink, pr: [.3, .75, 1, 1, .8, .45, .15]});
      st(M.burnt, B.split, part(E, .55, 1), {w: wE * .8, c: PAINT.ink, pr: [.7, .5, .2]});
      for (const [sx, ex] of [[-1, L0], [1, L1]]) { const fl = R(8, 14), tx = ex + (sx < 0 ? 5 : -5), ty = ey - 2 + sx * tilt;
        st(M.ink, B.load, [[tx, ty], [tx + sx * 6, ty - fl * .35], [tx + sx * 9, ty - fl]], {w: wE * .7, c: PAINT.ink, pr: [.9, .6, .25, .04]});   // 飞檐: the corner flicked up
        if (R(0, 1) < .7) { st(M.ink, 'line', [[tx + sx * 7, ty - 4], [tx + sx * 7.5, ty + 2]], {w: .9, c: PAINT.ink, pr: [1, 1]}); dot(M.hot, [tx + sx * 7.5, ty + 3], R(1.6, 2.4), {c: G}); } }   // a bell, on most
      if (R(0, 1) < .6) st(M.burnt, 'drag', [[dx + R(-6, 6), ey - 10 + i * .4], [dx + R(-2, 2), ey - 4]], {w: 2.6, c: PAINT.ink, pr: [1, .3]});   // a ridge accent
      st(ev ? M.hot : M.flesh, 'line', [[dx - bw / 2 - 3, ey + 4 + sag * .5], [dx, ey + 5 + sag * .7], [dx + bw / 2 + 3, ey + 4 + sag * .5]], {w: ev ? 3 : 2.1, c: ev ? PAINT.goldLeaf : PAINT.red, pr: [.3, 1, .6, 1, .3]});
      if (ev) st(M.goldDry, 'drag', [[L0 + 8, ey - 4], [dx, ey - 1], [L1 - 8, ey - 4]], {w: 3.2, c: PAINT.goldLeaf, a: .95, pr: [.4, 1, .6, 1, .4]});
      y = top - 6; }
    // its shadow side: 淡墨 down the right of the whole tower, in two pulls, paper left on the lit side
    st({base: 'ink', opacity: .22}, 'big', [[30 + drift * .3, -32], [24 + drift * .7, -150], [14 + drift, y + 14]], {w: 18, c: PAINT.ink, pr: [.9, 1, .7, .3]});   // narrow, on the right only
    // the finial: an ink spire with gold rings, a cinnabar pearl (larger on the 黄金宝塔, its rays in dry gold: it carries the tower over a crowd)
    st(M.ink, B.load, [[drift, y + 2], [drift + R(-1, 1), y - 34]], {w: 4.2, c: PAINT.ink, pr: [1, .9, .6]});
    for (let k = 0; k < 4; k++) st(M.hot, 'line', [[drift - 7 + k, y - 6 - k * 6], [drift + 7 - k, y - 6 - k * 6]], {w: 2.6, c: G, pr: [.6, 1, .6]});
    const pr0 = ev ? 9 : 6.5; dot(M.flesh, [drift, y - 41], pr0, {c: PAINT.red}); dot(M.hot, [drift - 2, y - 43], pr0 * .38, {c: PAINT.vermilion});
    st(M.ink, 'line', pts(u => [drift + Math.cos(u * TAU) * (pr0 + .8), y - 41 + Math.sin(u * TAU) * (pr0 + .8)], 12), {w: 1.1, c: PAINT.ink, a: .8, pr: [.5, 1, .2, 1, .5]});
    if (ev) for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .33; st(M.goldDry, 'drag', [[drift + Math.cos(a) * 12, y - 41 + Math.sin(a) * 12], [drift + Math.cos(a) * 22, y - 41 + Math.sin(a) * 22]], {w: 2.2, c: PAINT.goldLeaf, pr: [1, .3]}); }
  }, 'tower2');

  /* ---------------- on the ground ---------------- */
  // the ring marking what it will crush: an 圆相, one turn of the wrist, loaded where it starts, dry and open where it closes, a little oval
  for (let v = 0; v < 2; v++) cell(`tw2ring_${v}`, [-116, -112, 116, 112], '', (st, {R}) => {
    const a0 = R(0, TAU), C = pts(u => [Math.cos(a0 + u * 5.9) * (104 + 4 * Math.sin(u * 7)), Math.sin(a0 + u * 5.9) * (96 + 3 * Math.sin(u * 5))], 44);
    st(M.ink, B.load, part(C, 0, .55), {w: 12, c: PAINT.ink, pr: [.7, 1, 1, .85, .7, .55]});
    st(M.burnt, B.split, part(C, .45, 1), {w: 10, c: PAINT.ink, pr: [.8, .7, .5, .35, .2, .05]});
  }, 'tower2');
  cell('tw2shadow', [-96, -96, 96, 96], '', (st, {fl, flow}) => {
    const sh = pts(u => [Math.cos(u * TAU) * (86 + 4 * Math.sin(u * 13)), Math.sin(u * TAU) * (86 + 4 * Math.sin(u * 7 + 1))], 48);
    fl('water', sh, {}); fl(M.pale, sh.map(([x, y]) => [x * .8, y * .8]), {c: PAINT.ink}); flow(.6);
  }, 'tower2');
  // 泼墨 where it lands (round 2: harder): a dark wet ring of ink at the plinth, drops and streaks flung far out, a little ochre earth among them
  for (let v = 0; v < 2; v++) cell(`tw2land_${v}`, [-260, -260, 260, 260], '', (st, {R, fl, dot, flow}) => {
    const ring = [], N = 48; for (let i = 0; i < N; i++) { const a = i / N * TAU, r = 84 + 12 * Math.sin(a * 5 + v) + 7 * Math.sin(a * 11); ring.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const inner = ring.map(([x, y]) => [x * .7, y * .7]).reverse();
    fl('water', ring.concat([ring[0], inner[inner.length - 1]], inner), {});
    for (let k = 0; k < 9; k++) { const a = R(0, TAU), d = R(64, 82); dot(M.wash, [Math.cos(a) * d, Math.sin(a) * d], R(6, 12), {c: PAINT.ink}); }
    for (let k = 0; k < 3; k++) { const a = R(0, TAU), d = R(70, 90); dot(M.ink, [Math.cos(a) * d, Math.sin(a) * d], R(3, 6), {c: PAINT.ink}); }   // a few dark drops, not a ring of studs
    flow(.8);
    for (let k = 0; k < 28; k++) { const a = R(0, TAU), d0 = R(74, 92), l = R(50, 170); st(k % 4 === 1 ? M.flesh : M.burnt, B.split, [[Math.cos(a) * d0, Math.sin(a) * d0], [Math.cos(a + R(-.05, .05)) * (d0 + l * .5), Math.sin(a) * (d0 + l * .5)], [Math.cos(a) * (d0 + l), Math.sin(a) * (d0 + l)]], {w: R(4, 11), c: PAINT[k % 4 === 1 ? 'ochre' : 'ink'], pr: [1, .8, .5, .2, .03]}); }
    for (let k = 0; k < 90; k++) { const a = R(0, TAU), d = 92 + Math.pow(R(0, 1), .8) * 150, r = R(1, 4.4) * (1 - (d - 92) / 210); dot(k % 5 === 2 ? M.flesh : M.ink, [Math.cos(a) * d, Math.sin(a) * d], r, {c: PAINT[k % 5 === 2 ? 'ochre' : 'ink']}); }
  }, 'tower2');
  // 焦墨 cracks from under it (round 2: painted, not polylines): dry-brush breaks, thick where they leave the plinth, splitting and thinning,
  // their edges broken, chips of ink beside them
  for (let v = 0; v < 2; v++) cell(`tw2crack_${v}`, [-190, -190, 190, 190], '', (st, {R, dot}) => {
    // each crack a chain of short dry strokes, each pressed and lifted, turning a little at each joint, heavier near the plinth
    const chain = (x, y, a, n, w0) => { for (let j = 0; j < n; j++) { const l = R(14, 26), b = a + R(-.35, .35), x1 = x + Math.cos(b) * l, y1 = y + Math.sin(b) * l, w = w0 * (1 - j / (n + 1));
        st(M.burnt, B.split, [[x, y], [x1, y1]], {w, c: PAINT.ink, pr: [1, .8, .35]}); if (j < 2) st(M.ink, B.load, [[x, y], [x + (x1 - x) * .6, y + (y1 - y) * .6]], {w: w * .45, c: PAINT.ink, pr: [1, .5]});
        if (R(0, 1) < .5) dot(M.ink, [x1 + R(-7, 7), y1 + R(-7, 7)], R(1, 2.4), {c: PAINT.ink});
        x = x1 - Math.cos(b) * 2; y = y1 - Math.sin(b) * 2; a = b * .7 + a * .3; } return [x, y]; };
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R(-.35, .35), r = R(58, 70), x = Math.cos(a) * r, y = Math.sin(a) * r;
      chain(x, y, a, 5, R(10, 13));
      if (R(0, 1) < .7) { const r2 = r + R(30, 50); chain(Math.cos(a + .05) * r2, Math.sin(a + .05) * r2, a + R(.5, .8) * (R(0, 1) < .5 ? 1 : -1), 3, 6); } }
  }, 'tower2');
  // dust rolling out low along the ground from the landing: a long low band of ink wash, lumpy on top, flat underneath (upright, foot at the
  // pivot, rolling toward +x)
  for (let v = 0; v < 2; v++) cell(`tw2roll_${v}`, [-20, -80, 230, 6], 'up', (st, {R, fl, flow}) => {
    const top = pts(u => [210 * u, -(14 + 46 * Math.sin(Math.PI * Math.pow(u, .7)) * (1 + .22 * Math.sin(u * 19 + v * 2)))], 30);
    const band = top.concat([[210, 0], [0, 0]]);
    fl('water', band, {}); fl(M.pale, band.map(([x, y]) => [x, y * .75]), {c: PAINT.ink});
    for (let k = 0; k < 4; k++) { const x0 = R(20, 160); st(M.wash, 'round', [[x0, -R(8, 26)], [x0 + R(20, 40), -R(6, 20)]], {w: R(12, 20), c: PAINT.ink, pr: [.6, 1, .6]}); }
    flow(.7);
  }, 'tower2');
  // ink-wash dust rising at its foot: pale lumps, drying grainy
  for (let v = 0; v < 2; v++) cell(`tw2dust_${v}`, [-70, -90, 70, 6], 'up', (st, {R, fl, flow}) => {
    for (let k = 0; k < 4; k++) { const cx = R(-34, 34), cy = R(-50, -16), r = R(14, 24); const lump = pts(u => [cx + Math.cos(u * TAU) * r * (1 + .2 * Math.sin(u * 17)), cy + Math.sin(u * TAU) * r * .8], 24);
      fl('water', lump, {}); fl(M.pale, lump.map(([x, y]) => [cx + (x - cx) * .7, cy + (y - cy) * .7]), {c: PAINT.ink}); }
    flow(.6);
    for (let k = 0; k < 3; k++) st(M.burnt, B.split, [[R(-40, 40), -2], [R(-50, 50), R(-30, -10)]], {w: R(3, 5), c: PAINT.inkPale, a: .7, pr: [.8, .4, .05]});
  }, 'tower2');
}
