// The duel's sheet: the stage-final bosses' set pieces on their night arenas (the lead, 2026-11-27: "big readable shapes that
// cross the arena"). The paper sheets are ink on pale ground and vanish on a dark one; here the brush works as gold ink and
// lead white on indigo paper does (绀纸金泥): the light is the pigment, the ink is only in the cloud. Still brushwork: every
// stroke loaded at its start, dry where the brush runs out, never a flat band, never a glow.
// Baked by `SET=duel node fx.gen.mjs` into ../baked/duel.webp + duel.json. Units are world units.
//   dlane_{0,1}    flat along +x: a lane warned: a dry band of lead white the width of the lane, its edges ruled in gold
//   dbolt_{0,1}    lightning upright, foot at the pivot, from y = -740: one fast dry stroke, broken-edged, thick where it lands,
//                  a gold core in its trunk, hairline forks
//   dedge          flat along +x: a lane warned, restrained: the two gold-ruled edges with small ticks inward, nothing between
//   dedge0         flat along +x: a lane waiting its turn: thin gold edges and closed ends only
//   dveil          flat along +x: a waiting lane veiled: a broad soft ink wash
//   klight_{0..4}  flat along +x: 孔宣's five lights (wood fire earth metal water) in mural pigments, gold leaf, element signs
//   kdome          flat: the floor of the red light that swallows, round him
//   kveil          upright: the red light standing as a dome he stands inside
//   keye           a peacock feather's eye
//   kfeather       along +x: a feather of the peacock's light, five-coloured barbs, the eye at the tip
//   dband_{0,1}    flat along +x: a band of 绝龙岭's fire warned: lead-white and ochre under-wash, vermilion hairs, heavy gold edges
//   dring          flat: a circle warned: a ruled gold ring, dry white hairs inside it
//   dfire          upright: a pillar of fire (通天神火柱): tongues with ox-blood roots, cinnabar bodies, dry gold tips, embers
//   dflame_{0,1,2} upright: fire for the fall: narrow root, swelling body, separate tongues curling, a white-gold core low, smoke
//   ddisc          flat: a circle warned, filled: dry white hairs laid round inside it, a ruled gold ring at its edge
//   dscorch_{0,1}  flat along +x: the burn a strike leaves along its lane, embers in it
//   dpillar        upright: a column of white light standing where thunder struck, soft at the edges, foot at the pivot
//   dcrack_{0,1}   flat along +x: the ground split by thunder, lit from below: a white core, azure round it, side cracks
//   dseal          flat: the seal of the 雷部: two rings of gold, thunder spirals between them
//   dwhip_{0,1}    along +x: a golden whip's sweep across the arena: a gold stroke leading, a white trail behind it
export function duel({cell, PAINT, pts, off, part, spline}) {
  const TAU = Math.PI * 2;
  // a jagged path made of straight runs, each run filled with points so the paint keeps its corners
  // scenes' 青绿 peaks round 袁洪's scroll ring (paint-duel-yh yh-scr*), sampled: the hills must be the same world
  const TEAL = {dark: ['#375550', '#2E4A46'], mid: ['#6F9282', '#5F8476'], light: ['#91B09A', '#82A28B'], warm: ['#C2C49D', '#B3B58E']};
  const jag = (q, n = 4) => q.slice(0, -1).flatMap((a, i) => Array.from({length: n}, (_, k) => [a[0] + (q[i + 1][0] - a[0]) * k / n, a[1] + (q[i + 1][1] - a[1]) * k / n])).concat([q[q.length - 1]]);
  // a shape filled solid: brush strokes laid across it row by row (a closed 'big' stroke paints only its outline: round-2 chips,
  // gourd and peach came out hollow), each row a little uneven so the fill reads as brushwork
  const fill = (st, poly, c, {brush = 'thick', w = 8, a = 1, R = Math.random} = {}) => { const ys = poly.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let y = y0 + w * .4; y < y1; y += w * .7) { const xs = [];
      for (let k = 0; k < poly.length; k++) { const p0 = poly[k], p1 = poly[(k + 1) % poly.length]; if ((p0[1] <= y) !== (p1[1] <= y)) xs.push(p0[0] + (y - p0[1]) / (p1[1] - p0[1]) * (p1[0] - p0[0])); }
      xs.sort((u, v) => u - v); for (let k = 0; k + 1 < xs.length; k += 2) st(brush, 'big', [[xs[k] + w * .3, y + R() * 2 - 1], [xs[k + 1] - w * .3, y + R() * 2 - 1]], {w, c, a, pr: [.9, 1, .9]}); } };
  const blob = (cx, cy, rx, ry, n = 16, jit = 0, R = Math.random) => Array.from({length: n}, (_, k) => { const t = (k / n) * TAU, j = 1 + (R() * 2 - 1) * jit; return [cx + Math.cos(t) * rx * j, cy + Math.sin(t) * ry * j]; });

  for (let v = 0; v < 2; v++) cell(`dlane_${v}`, [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // the band: the hairs of one big dry brush dragged along the lane, each starting and running out at its own place, so the
    // ground shows between them (飞白), denser toward the middle
    for (let k = 0; k < 34; k++) { const d = (R(-1, 1) + R(-1, 1)) * 32, t0 = R(0, .18), t1 = R(.72, 1), wob = R(2, 7), ph = R(0, 6);
      st('chalk', 'drag', pts(t => [1200 * (t0 + (t1 - t0) * t), d + wob * Math.sin(t * 7 + ph)], 22), {w: R(5, 13), c: PAINT[k % 7 === 3 ? 'bluePale' : 'white'], a: R(.42, .78), pr: [R(.6, 1), 1, .9, .8, .6, R(.1, .4)]}); }
    // its edges ruled in gold, each a single line pressed at its start
    for (const s2 of [-1, 1]) st('pigment', 'line', pts(t => [1200 * t, s2 * 72 + 2 * Math.sin(t * 5 + s2)], 30), {w: 2.6, c: PAINT.goldHi, pr: [1, 1, .95, .9, .8, .6, .3]});
  }, 'duel');

  for (let v = 0; v < 2; v++) cell(`dbolt_${v}`, [-180, -760, 180, 40], '', (st, {R}) => {
    // one fast stroke of the brush thrown down from the sky (the lead: no even-width zigzag, no hard outline): irregular runs,
    // the brush dry and broken at the top, loading as it falls and pressed hardest where it lands
    const p = [[R(-30, 30), -740]]; let x = p[0][0], y = -740; while (y < -60) { y += R(50, 120); x += R(-80, 80) * (y > -220 ? .45 : 1); x = Math.max(-130, Math.min(130, x)); p.push([x, Math.min(-10, y)]); } p.push([x * .3, 0]);
    const q = jag(p, 4), n = q.length;
    // the trunk in three passes of dry white, each a little apart, so its edge is broken; wider as it falls
    for (let k = 0; k < 3; k++) st('chalk', 'drag', off(q, (k - 1) * R(3, 7)), {w: R(18, 26), c: PAINT.white, a: R(.75, .95), pr: [.12, .25, .4, .55, .7, .85, 1, 1]});
    st('thick', 'big', part(q, .5, 1), {w: 24, c: PAINT.white, pr: [.15, .5, .8, 1, 1]});
    // the gold core, only in the trunk's lower half, where it is loaded
    st('pigment', 'line', part(q, .35, 1), {w: 4, c: PAINT.goldHi, pr: [.1, .7, 1, 1, .8]});
    // hairline forks off the upper turns, thinning to nothing
    for (let k = 1; k < p.length - 2; k++) { if (R(0, 1) < .35) continue; const a = p[k], b = [a[0] + R(-130, 130), a[1] + R(50, 110)], c = [b[0] + R(-70, 70), b[1] + R(30, 70)];
      st('pigment', 'line', jag([a, b, c], 3), {w: R(1, 2.2), c: PAINT.white, pr: [1, .6, .2]}); }
    // where it lands: dry white thrown out low and wide
    const fx = p[p.length - 1][0]; for (let k = 0; k < 11; k++) { const a = -Math.PI + k / 10 * Math.PI, r = R(50, 120); st('chalk', 'drag', [[fx, 0], [fx + Math.cos(a) * r, Math.sin(a) * r * .35 + 4]], {w: R(5, 12), c: PAINT.white, a: .85, pr: [1, .2]}); }
  }, 'duel');

  cell('dedge', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // a lane warned, restrained (the tester: warning and strike read alike): only its two edges ruled in gold, pressed at the start,
    // the ground between them left alone; the dry wash is laid faint over it in the renderer as the time runs out
    for (const s2 of [-1, 1]) { st('pigment', 'line', pts(t => [1200 * t, s2 * 72 + 2 * Math.sin(t * 5 + s2)], 30), {w: 4.2, c: PAINT.goldHi, pr: [1, 1, .95, .9, .85, .7, .45]});
      for (let k = 0; k < 9; k++) { const x = 60 + k * 135 + R(-10, 10); st('pigment', 'line', [[x, s2 * 72], [x + 20, s2 * 44]], {w: 3.6, c: PAINT.goldHi, a: .9, pr: [1, .7, .2]}); } }
    // (the lead, round 2: a lane must read as one closed band) its two ends closed in gold, and a light hatch across it, dry
    for (const x of [0, 1200]) st('pigment', 'line', pts(t => [x + 2 * Math.sin(t * 4), -72 + 144 * t], 10), {w: 4.2, c: PAINT.goldHi, pr: [1, 1, .9, .9, 1]});
    for (let k = 0; k < 24; k++) { const x = 25 + k * 50 + R(-6, 6); st('chalk', 'drag', [[x - 22, 62], [x + 22, -62]], {w: R(2.5, 4), c: PAINT.goldHi, a: R(.35, .55), pr: [.4, 1, .8, .3]}); }
  }, 'duel');

  cell('dedge0', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // a lane still waiting its turn (the lead: nearly bare ground): its two edges and closed ends only, thin, no ticks, no hatch
    for (const s2 of [-1, 1]) st('pigment', 'line', pts(t => [1200 * t, s2 * 72 + 2 * Math.sin(t * 5 + s2)], 30), {w: 2.6, c: PAINT.goldHi, pr: [1, 1, .95, .9, .85, .7, .45]});
    for (const x of [0, 1200]) st('pigment', 'line', pts(t => [x + 2 * Math.sin(t * 4), -72 + 144 * t], 10), {w: 2.6, c: PAINT.goldHi, pr: [1, 1, .9, .9, 1]});
  }, 'duel');

  cell('dveil', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // a lane waiting its turn, veiled (the lead: safe ground goes darker as live ground goes lighter): a broad ink wash laid along
    // it in a few loaded passes, soft-edged, the brush lifting at the ends
    for (let k = 0; k < 5; k++) { const d = (k - 2) * 26 + R(-4, 4); st('wash', 'big', pts(t => [1200 * t, d + 3 * Math.sin(t * 6 + k)], 24), {w: R(46, 60), c: PAINT.ink, a: R(.7, .9), pr: [.4, .9, 1, 1, 1, .9, .5]}); }
  }, 'duel');

  // 孔宣's five lights (五色神光), in their fixed order wood, fire, earth, metal, water (round 2, the lead: gorgeous; the minerals
  // of a temple mural laid thick, with gold leaf): malachite, vermilion, orpiment, lead white, azurite (ink only as its shadow).
  // Each a band along +x on the lane's box: a wash of the pigment's deep tone, thick loaded strokes over it nearly covering, a
  // sheen of lead white, gold-leaf edges and closed ends. And each carries its element's sign along its middle, so the five are
  // told apart without hue (colour-blind players): wood a sprout, fire a flame, earth a square, metal a ring, water a wave
  const LIGHTS = [
    {hue: 'malachite', mark: 'leadWhite', sign: 'sprout'},
    {hue: 'vermilion', mark: 'leadWhite', sign: 'flame'},
    {hue: 'orpiment', mark: 'ink', sign: 'square'},
    {hue: 'leadWhite', mark: 'ink', sign: 'ring'},
    {hue: 'azurite', mark: 'leadWhite', sign: 'wave', shadow: true}];
  const SIGN = {
    sprout: (st, x, c) => { st('pigment', 'line', [[x, 22], [x, -22]], {w: 5, c, pr: [1, 1, .6]}); for (const s2 of [-1, 1]) st('pigment', 'big', [[x, 2], [x + s2 * 12, -8], [x + s2 * 16, -16]], {w: 5, c, pr: [1, .8, .2]}); },
    flame: (st, x, c) => { st('pigment', 'big', [[x - 14, 18], [x - 4, -4], [x + 2, -24]], {w: 6, c, pr: [1, .9, .2]}); st('pigment', 'big', [[x + 14, 18], [x + 4, -2], [x + 2, -24]], {w: 6, c, pr: [1, .9, .2]}); },
    square: (st, x, c) => st('pigment', 'line', [[x - 15, -15], [x + 15, -15], [x + 15, 15], [x - 15, 15], [x - 15, -15]], {w: 5, c, pr: [1, 1, 1, 1, 1]}),
    ring: (st, x, c) => st('pigment', 'line', pts(t => [x + Math.cos(t * TAU) * 17, Math.sin(t * TAU) * 17], 18), {w: 5, c, pr: [1, 1, 1, 1]}),
    wave: (st, x, c) => st('pigment', 'line', pts(t => [x - 26 + 52 * t, 9 * Math.sin(t * TAU * 1.5)], 14), {w: 5, c, pr: [1, 1, 1, .8]})};
  // (round 3, the lead: feather matter, not a filled tile) each light is a feather laid along the lane: a gold-leaf shaft down
  // its middle, long barbs leaving it and sweeping toward the tip, loaded at the shaft and running out dry at the edges so the
  // night shows through at the sides, the ends broken; its element's sign in gold along the shaft, an eye at the tip
  LIGHTS.forEach((L, v) => cell(`klight_${v}`, [-10, -96, 1210, 96], 'x', (st, {R}) => {
    if (L.shadow) for (let k = 0; k < 40; k++) { const x = R(20, 1160); st('chalk', 'drag', [[x, 8], [x + 40, 60]], {w: R(6, 10), c: PAINT.ink, a: .5, pr: [1, .6, .2]}); }
    for (let x = 6; x < 1180; x += 9) for (const s2 of [-1, 1]) { const end = Math.min(1, (1180 - x) / 160, (x + 40) / 120), L2 = R(70, 96) * (.55 + .45 * end), a2 = R(.42, .6), c = PAINT[L.hue];
      const p0 = [x, s2 * 3], p1 = [x + L2 * Math.cos(a2) * .45, s2 * L2 * Math.sin(a2) * .5 + s2 * 6], p2 = [x + L2 * Math.cos(a2), s2 * (L2 * Math.sin(a2) + 14 + R(-4, 4))];
      st('pigment', 'big', [p0, p1, p2], {w: R(5, 8), c, a: R(.85, 1), pr: [1, .9, .55, .2]});
      if (R(0, 1) < .35) st('chalk', 'drag', [p1, [p2[0] + R(4, 14), p2[1] + s2 * R(4, 12)]], {w: R(2, 4), c, a: R(.5, .8), pr: [.8, .3]}); }
    // the sheen: a few barbs catching the light
    for (let k = 0; k < 26; k++) { const x = R(40, 1120), s2 = k % 2 ? 1 : -1; st('chalk', 'drag', [[x, s2 * 6], [x + 30, s2 * 34]], {w: R(2, 3.5), c: PAINT[v === 3 ? 'goldLeaf' : 'leadWhite'], a: R(.45, .75), pr: [.5, 1, .2]}); }
    st('pigment', 'line', pts(t => [-4 + 1170 * t, 1.5 * Math.sin(t * 7)], 40), {w: 5.5, c: PAINT.goldLeaf, pr: [.6, 1, 1, 1, .95, .9, .8, .6, .35]});
    for (let x = 120; x < 1120; x += 150) SIGN[L.sign](st, x, PAINT[L.mark]);
    // the eye at the tip: the hue round a gold ring and an azurite heart (on the azurite light, a malachite heart)
    st('pigment', 'big', pts(t => [1172 + Math.cos(t * TAU) * 18, Math.sin(t * TAU) * 24], 20), {w: 9, c: PAINT.goldLeaf, pr: [1, 1, 1, 1]});
    st('pigment', 'big', pts(t => [1172 + Math.cos(t * TAU) * 7, Math.sin(t * TAU) * 10], 14), {w: 10, c: PAINT[v === 4 ? 'malachite' : 'azurite'], pr: [1, 1, 1, 1]}); st('pigment', 'big', pts(t => [1172 + Math.cos(t * TAU) * 2, Math.sin(t * TAU) * 3], 8), {w: 5, c: PAINT.ink, pr: [1, 1, 1]});
  }, 'duel'));

  cell('kdome', [-140, -140, 140, 140], '', (st, {R}) => {
    // the floor of the red light that swallows, flat round him: vermilion laid round and round, thick at the rim, gold leaf edge
    st('wash', 'big', pts(t => [Math.cos(t * TAU) * 100, Math.sin(t * TAU) * 100], 40), {w: 60, c: PAINT.vermilion, a: .55, pr: [1, 1, 1, 1]});
    for (let k = 0; k < 30; k++) { const r = 132 - Math.abs(R(-1, 1) * R(0, 1)) * 70, a0 = R(0, TAU), sp = R(1.4, 3);
      st('pigment', 'big', pts(t => [Math.cos(a0 + t * sp) * r, Math.sin(a0 + t * sp) * r], 18), {w: R(6, 11), c: PAINT[k % 4 ? 'vermilion' : 'orpiment'], a: R(.7, .95), pr: [.3, 1, .9, .6, .2]}); }
    st('pigment', 'line', pts(t => [Math.cos(t * TAU) * 134, Math.sin(t * TAU) * 134], 48), {w: 6, c: PAINT.goldLeaf, pr: [1, .95, 1, .95, 1, .95]});
  }, 'duel');

  cell('kveil', [-150, -220, 150, 10], '', (st, {R}) => {
    // the red light standing: a dome of vermilion light he stands inside, upright: hairs of light rising from its rim and bowing
    // over, thick at the rim, thin at the crown (so he shows through), a gold-leaf line along its outline
    // meridians of a dome seen from a little above: from a point on its rim up over to the crown, the outer ones full, the inner
    // ones (crossing in front of him) thin
    for (let k = 0; k < 44; k++) { const u = Math.sign(R(-1, 1)) * Math.pow(R(0, 1), .45), x0 = u * 140, c = k % 5 ? 'vermilion' : 'orpiment';
      st('pigment', 'big', pts(t => [x0 * Math.cos(t * Math.PI / 2), -200 * Math.sin(t * Math.PI / 2) * (.75 + .25 * Math.sqrt(1 - u * u))], 14), {w: R(4, 9), c: PAINT[c], a: R(.55, .9) * (Math.abs(u) > .7 ? 1 : .22), pr: [1, .85, .55, .3, .1]}); }
    st('pigment', 'line', pts(t => [Math.cos(Math.PI * t) * 144, -Math.sin(Math.PI * t) * 204], 36), {w: 4.5, c: PAINT.goldLeaf, a: .9, pr: [1, .9, .7, .5, .7, .9, 1]});
  }, 'duel');

  cell('keye', [-50, -50, 50, 50], '', (st, {R}) => {
    // a peacock feather's eye: azurite at the heart, a bronze-gold ring, malachite round it, a fringe of gold barbs
    for (let k = 0; k < 18; k++) { const b = k / 18 * TAU; st('chalk', 'drag', [[Math.cos(b) * 30, Math.sin(b) * 36], [Math.cos(b) * 46, Math.sin(b) * 48]], {w: 3, c: PAINT.goldLeaf, a: .85, pr: [1, .3]}); }
    st('pigment', 'big', pts(t => [Math.cos(t * TAU) * 26, Math.sin(t * TAU) * 32], 24), {w: 12, c: PAINT.malachite, pr: [1, 1, 1, 1]});
    st('pigment', 'big', pts(t => [Math.cos(t * TAU) * 15, Math.sin(t * TAU) * 19], 20), {w: 8, c: PAINT.goldLeaf, pr: [1, 1, 1, 1]});
    st('pigment', 'big', pts(t => [Math.cos(t * TAU) * 6, Math.sin(t * TAU) * 9], 14), {w: 11, c: PAINT.azurite, pr: [1, 1, 1, 1]}); st('pigment', 'big', pts(t => [Math.cos(t * TAU) * 2, Math.sin(t * TAU) * 3], 8), {w: 5, c: PAINT.ink, pr: [1, 1, 1]});
  }, 'duel');

  cell('kfeather', [-20, -60, 420, 60], 'x', (st, {R}) => {
    // a feather of the peacock's light along +x: a shaft, barbs swept back in dry strokes of the five colours from root to tip,
    // and the eye at the tip (ink, malachite, gold)
    st('pigment', 'line', pts(t => [400 * t, 4 * Math.sin(t * 3)], 20), {w: 3, c: PAINT.goldHi, pr: [1, 1, .8, .4]});
    const COL = ['malachite', 'vermilion', 'orpiment', 'leadWhite', 'azurite'];
    for (let k = 0; k < 30; k++) { const x = 20 + k * 12, l = 26 + 14 * Math.sin(k / 30 * Math.PI), c = COL[Math.floor(k / 6)];
      for (const s2 of [-1, 1]) st('pigment', 'big', [[x, 0], [x - 16, s2 * l * .6], [x - 26, s2 * l * 1.2]], {w: R(5, 8), c: PAINT[c], a: R(.8, .95), pr: [1, .8, .3]}); }
    st('pigment', 'big', pts(t => [372 + Math.cos(t * TAU) * 22, Math.sin(t * TAU) * 30], 20), {w: 12, c: PAINT.malachite, pr: [1, 1, 1, 1]});
    st('pigment', 'dab', [[372, 0], [374, -1]], {w: 20, c: PAINT.goldHi, pr: [1, 1]}); st('pigment', 'dab', [[372, 0], [373, 0]], {w: 10, c: PAINT.ink, pr: [1, 1]});
  }, 'duel');

  for (let v = 0; v < 2; v++) cell(`dband_${v}`, [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // 绝龙岭's fire warned (round 2, scenes: the cinnabar alone was as dark as the night and the warm dark of 绝龙岭): first an
    // under-wash of lead white and pale ochre hairs, so the band is clearly lighter than any of the three grounds, then vermilion
    // hairs over it, dense, and the edges ruled heavy in gold, doubled, like the lanes'
    for (let k = 0; k < 30; k++) { const d = (R(-1, 1) + R(-1, 1)) * 34, t0 = R(0, .12), t1 = R(.8, 1), wob = R(2, 6), ph = R(0, 6);
      st('chalk', 'drag', pts(t => [1200 * (t0 + (t1 - t0) * t), d + wob * Math.sin(t * 7 + ph)], 22), {w: R(8, 16), c: PAINT[k % 3 ? 'white' : 'ochreHi'], a: R(.5, .75), pr: [R(.6, 1), 1, .95, .85, .6, R(.15, .4)]}); }
    // (round 3, scenes: the hue was lost under the white) the vermilion laid dense and strong over the under-wash, so the body
    // reads light red: clearly lighter than the ground, clearly not white
    st('wash', 'big', pts(t => [1200 * t, 0], 24), {w: 120, c: PAINT.redHot, a: .45, pr: [.5, .9, 1, 1, 1, .9, .5]});
    for (let k = 0; k < 64; k++) { const d = (R(-1, 1) + R(-1, 1)) * 34, t0 = R(0, .15), t1 = R(.78, 1), wob = R(2, 7), ph = R(0, 6);
      st('chalk', 'drag', pts(t => [1200 * (t0 + (t1 - t0) * t), d + wob * Math.sin(t * 7 + ph)], 22), {w: R(6, 12), c: PAINT[k % 5 ? 'redHot' : 'red'], a: R(.7, .95), pr: [R(.7, 1), 1, .95, .85, .65, R(.15, .4)]}); }
    // a few lead-white hairs back over the red, so the light stays in it
    for (let k = 0; k < 8; k++) { const d = (R(-1, 1) + R(-1, 1)) * 26, t0 = R(0, .3), t1 = R(.6, .95);
      st('chalk', 'drag', pts(t => [1200 * (t0 + (t1 - t0) * t), d], 18), {w: R(3, 6), c: PAINT.white, a: R(.35, .55), pr: [.5, 1, .8, .3]}); }
    for (const s2 of [-1, 1]) { st('pigment', 'line', pts(t => [1200 * t, s2 * 74 + 2 * Math.sin(t * 5 + s2)], 30), {w: 5, c: PAINT.goldHi, pr: [1, 1, .95, .9, .85, .7, .4]});
      st('pigment', 'line', pts(t => [1200 * t, s2 * 64 + 1.5 * Math.sin(t * 6 - s2)], 30), {w: 2.2, c: PAINT.goldHi, a: .8, pr: [.9, 1, .9, .8, .6, .3]}); }
  }, 'duel');

  cell('dring', [-130, -130, 130, 130], '', (st, {R}) => {
    // a circle warned: one ruled ring of gold and inside it a ring of dry white hairs
    const ring = (r, n = 40) => pts(t => [Math.cos(t * TAU) * r, Math.sin(t * TAU) * r], n);
    st('pigment', 'line', ring(118), {w: 3, c: PAINT.goldHi, pr: [1, .9, 1, .85, 1, .9]});
    for (let k = 0; k < 5; k++) st('chalk', 'drag', ring(R(84, 108)), {w: R(4, 9), c: PAINT.white, a: R(.3, .55), pr: [.4, 1, .7, 1, .5, .9, .3]});
  }, 'duel');

  cell('dfire', [-90, -320, 90, 16], '', (st, {R}) => {
    // a pillar of fire (通天神火柱) with depth: each tongue laid three times, a wide ox-blood root, a cinnabar body, a gold tip
    // running out dry; the tongues apart so the night shows between them; embers flung above
    for (let k = 0; k < 13; k++) { const x0 = R(-42, 42), L = R(150, 300) * (1 - Math.abs(x0) / 90), sw = R(-1, 1) * 34, w = R(9, 18);
      const q = spline([[x0, 0], [x0 + sw * .3, -L * .35], [x0 - sw * .45, -L * .7], [x0 + sw, -L]], 14);
      st('pigment', 'big', part(q, 0, .45), {w: w * 1.5, c: PAINT.redDeep, a: .9, pr: [1, .9, .6, .2]});
      st('pigment', 'big', q, {w, c: PAINT[k % 3 ? 'red' : 'redHot'], a: R(.8, .95), pr: [.8, 1, .8, .5, .2, .03]});
      st('chalk', 'drag', part(q, .55, 1), {w: w * .45, c: PAINT.goldHi, a: .85, pr: [.2, .8, .5, .1]}); }
    for (let k = 0; k < 10; k++) { const x = R(-70, 70), y = R(-320, -200); st('pigment', 'dab', [[x, y], [x + 2, y - 3]], {w: R(3, 6), c: PAINT[k % 2 ? 'goldHi' : 'redHot'], pr: [1, 1]}); }
  }, 'duel');

  for (let v = 0; v < 3; v++) cell(`dflame_${v}`, [-120, -470, 120, 20], '', (st, {R}) => {
    // a pillar of fire for the fall (通天神火柱, the lead's round 2: fire tapers and licks): a narrow root on the ground, a body
    // that swells, then breaks into separate tongues that curl at their tips; cinnabar outside, gold within, a white-gold core
    // low down, ink smoke going up off the tips. Three variants, cross-faded in the renderer so the tongues move
    const n = 8, tongues = [];
    // each tongue an S that leans out from the root, its tip hooked outward; the middle ones tallest, each breaking off at its own height
    for (let k = 0; k < n; k++) { const c = (k + .5) / n * 2 - 1, L = (430 - 180 * Math.abs(c)) * R(.78, 1.08), sw = c * R(36, 58), A = R(10, 22) * (k % 2 ? 1 : -1), ph = R(0, 6), curl = (Math.abs(c) < .2 ? (R(0, 1) > .5 ? 1 : -1) : Math.sign(c)) * R(24, 52), x0 = R(-6, 6);
      tongues.push({L, q: pts(t => [x0 + sw * Math.sin(Math.PI * .5 * Math.min(1, t / .55)) + A * Math.sin(t * Math.PI * 2.2 + ph) * t + curl * t * t * t, -L * t], 22)}); }
    // licks broken off above the body, as fire throws them
    for (let k = 0; k < 2; k++) { const x = R(-40, 40), y = -R(330, 400), l = R(60, 95), cu = R(-1, 1) * 22;
      tongues.push({L: l, lick: true, q: pts(t => [x + cu * t * t + 6 * Math.sin(t * 5), y - l * t], 10)}); }
    // the cinnabar flesh: wide loaded strokes, narrow at the root, swelling, running out to a point at the tip
    for (const {q, lick} of tongues) st('pigment', 'big', q, {w: lick ? R(12, 16) : R(22, 30), c: PAINT.redDeep, a: .9, pr: [.25, .8, 1, .9, .6, .3, .05]});
    for (const {q, lick} of tongues) st('pigment', 'big', q, {w: lick ? R(7, 10) : R(14, 20), c: PAINT[R(0, 1) > .5 ? 'red' : 'redHot'], a: .95, pr: [.25, .85, 1, .85, .55, .25, .03]});
    // dry edges: the brush running out along each tongue's flank, so the fire is ragged, not smooth
    for (const {q, lick} of tongues) if (!lick) for (const d of [-9, 9]) st('chalk', 'drag', part(off(q, d), .1, .9), {w: R(3, 6), c: PAINT[d < 0 ? 'redHot' : 'redDeep'], a: .75, pr: [.2, .8, 1, .6, .2]});
    // gold within the lower body, then the white-gold core low down by the root
    for (const {q, lick} of tongues) if (!lick) st('pigment', 'big', part(q, 0, .62), {w: R(11, 16), c: PAINT.goldHi, a: .9, pr: [.3, .9, 1, .7, .3, .05]});
    st('thick', 'big', pts(t => [4 * Math.sin(t * 6), -135 * t], 10), {w: 28, c: PAINT.white, a: .85, pr: [.5, 1, .8, .45, .15, .02]});
    // dry gold licks at the tips, broken
    for (const {q} of tongues) st('chalk', 'drag', part(q, .7, 1), {w: R(5, 8), c: PAINT.goldHi, a: .8, pr: [.3, .9, .5, .1]});
    // ink smoke curling off the tallest tips, thin
    for (let k = 0; k < 3; k++) { const t0 = tongues[2 + (k % 2)], e = t0.q[t0.q.length - 1], dir = k % 2 ? 1 : -1;
      st('wash', 'big', spline([[e[0], e[1] + 10], [e[0] + dir * R(10, 30), e[1] - R(25, 40)], [e[0] - dir * R(0, 20), e[1] - R(55, 75)], [e[0] + dir * R(15, 40), e[1] - R(85, 110)]], 12), {w: R(18, 30), c: PAINT.inkMid, a: .2, pr: [.1, .6, 1, .6, .2]}); }
    // embers flung up
    for (let k = 0; k < 8; k++) { const x = R(-80, 80), y = R(-440, -250); st('pigment', 'dab', [[x, y], [x + 2, y - 3]], {w: R(3, 6), c: PAINT[k % 2 ? 'goldHi' : 'redHot'], pr: [1, 1]}); }
  }, 'duel');

  cell('ddisc', [-130, -130, 130, 130], '', (st, {R}) => {
    // a circle warned, filled: the hairs of a dry brush laid round and round inside it (飞白), a ruled gold ring at its edge
    for (let k = 0; k < 26; k++) { const r = R(12, 108), a0 = R(0, TAU), sp = R(1.2, 2.6);
      st('chalk', 'drag', pts(t => [Math.cos(a0 + t * sp) * r, Math.sin(a0 + t * sp) * r], 16), {w: R(6, 14), c: PAINT[k % 6 === 2 ? 'bluePale' : 'white'], a: R(.35, .65), pr: [.3, 1, .9, .6, .2]}); }
    st('pigment', 'line', pts(t => [Math.cos(t * TAU) * 118, Math.sin(t * TAU) * 118], 44), {w: 3.4, c: PAINT.goldHi, pr: [1, .9, 1, .85, 1, .9]});
  }, 'duel');

  for (let v = 0; v < 2; v++) cell(`dscorch_${v}`, [-10, -40, 620, 40], 'x', (st, {R}) => {
    // what a strike leaves along its lane: a dark burn with embers in it
    const p = pts(t => [600 * t, R(-4, 4)], 20);
    st('wash', 'big', p, {w: 40, c: PAINT.ink, a: .55, pr: [.3, .9, 1, .8, 1, .6, .2]});
    for (let k = 0; k < 14; k++) { const x = R(30, 570), y = R(-12, 12); st('pigment', 'dab', [[x, y], [x + 3, y]], {w: R(3, 6), c: PAINT[k % 3 ? 'red' : 'goldHi'], pr: [1, 1]}); }
  }, 'duel');

  cell('dpillar', [-100, -540, 100, 24], '', (st, {R}) => {
    // a column of light as the hairs of a brush pulled straight up from the ground: many dry white lines, the longest at the
    // middle, the outer ones short and cool; one loaded core running out toward the top
    for (let k = 0; k < 26; k++) { const d = (R(-1, 1) + R(-1, 1)) * 36, L = 520 * (1 - Math.abs(d) / 90) * R(.55, 1);
      st('chalk', 'drag', pts(t => [d * (1 - t * .25), -L * t], 14), {w: R(4, 10), c: PAINT[Math.abs(d) > 40 ? 'bluePale' : 'white'], a: R(.35, .7), pr: [1, .9, .7, .4, .1]}); }
    st('thick', 'big', pts(t => [R(-2, 2), -480 * t], 14), {w: 26, c: PAINT.white, pr: [1, 1, .8, .5, .2, .03]});
  }, 'duel');

  for (let v = 0; v < 2; v++) cell(`dcrack_${v}`, [-10, -60, 920, 60], 'x', (st, {R}) => {
    const p = [[0, 0]]; for (let i = 1; i <= 12; i++) p.push([i * 75, R(-22, 22)]); const q = jag(p, 3);
    st('scumble', 'drag', q, {w: 34, c: PAINT.bluePale, a: .4, pr: [.3, .8, 1, 1, .8, .3]});
    st('thick', 'big', q, {w: 7, c: PAINT.white, pr: [.5, 1, 1, .9, .6, .2]});
    for (const k of [2, 5, 8, 10]) { const a = p[k], b = [a[0] + R(-20, 40), a[1] + R(-50, 50)]; st('chalk', 'drag', jag([a, b], 3), {w: 4, c: PAINT.white, a: .85, pr: [1, .2]}); }
  }, 'duel');

  cell('dseal', [-270, -270, 270, 270], '', (st, {R}) => {
    const ring = (r, n = 48) => pts(t => [Math.cos(t * TAU) * r, Math.sin(t * TAU) * r], n);
    st('pigment', 'line', ring(240), {w: 4, c: PAINT.goldHi, pr: [1, .9, 1, .8, 1, .9]});
    st('chalk', 'drag', ring(196), {w: 10, c: PAINT.gold, a: .7, pr: [.8, .4, 1, .6, .9, .3, .8]});
    // eight thunder spirals between the rings (the 雷 of seal script: coils of cloud)
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, cx = Math.cos(a) * 218, cy = Math.sin(a) * 218;
      st('pigment', 'line', pts(t => [cx + Math.cos(a + t * TAU * 1.6) * 14 * (1 - t * .7), cy + Math.sin(a + t * TAU * 1.6) * 14 * (1 - t * .7)], 14), {w: 2.4, c: PAINT.goldHi, pr: [1, 1, .6]}); }
  }, 'duel');

  for (let v = 0; v < 2; v++) cell(`dwhip_${v}`, [-20, -180, 1120, 180], 'x', (st, {R}) => {
    const p = pts(t => [1080 * t, (v ? -1 : 1) * 130 * Math.sin(t * Math.PI) * (1 - t * .3)], 30);
    // the trail it leaves in the air: a wide dry white behind the whip, gone thin toward its start
    st('scumble', 'drag', p, {w: 120, c: PAINT.white, a: .3, pr: [.05, .2, .4, .6, .8, 1, 1]});
    // the whip: gold leaf, its jointed segments pressed one by one, a white hair along it
    st('chalk', 'drag', part(p, .35, 1), {w: 26, c: PAINT.goldHi, a: .95, pr: [.4, .8, 1, 1, .9]});
    for (let k = 0; k < 7; k++) { const q = part(p, .4 + k * .085, .44 + k * .085); st('pigment', 'big', q, {w: 22, c: PAINT.gold, pr: [1, .6]}); }
    st('pigment', 'line', off(part(p, .4, 1), -8), {w: 2, c: PAINT.white, pr: [.3, 1, 1, .6]});
  }, 'duel');


  // ---- 袁洪 (render-spike, 2026-11-29; yuanhong-fx-plan.md). His three arenas go from wash to colour and the brush follows:
  // 梅山 ink and lead white, 八九玄功 adds flying-white wind, 山河社稷图 blue-green mineral with gold outlines. His arena is
  // pale mist, not night: the warnings are dark ink with a gold hairline inside (the house mark), so they read on pale ground.
  //   yedge        flat along +x: a lane warned on pale ground: two dry ink edges, a gold hairline inside each, ink ticks inward
  //   yiron        flat along +x: the iron staff's stroke: a heavy dry ink bar, a cold blue-grey glint along it, broken ends
  //   yqi          flat along +x: his white air: lead-white curls over a soft ink under-wash (so white reads on mist)
  //   ywind_{0,1}  flat along +x: a gust in flying white: one wide dry brush, its hairs running out, paper between them
  //   ystone       flat: grey ink dust thrown round where he becomes a stone
  //   ycrack       flat along +x: a crack with chips, where the stone breaks
  //   yriver       flat along +x: a painted river (青绿): azurite body, lead-white wave lines, malachite shallows, gold-leaf banks
  //   yfoam        flat along +x: the river's leading edge: lead-white foam curling forward
  cell('yedge', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // a waiting lane (round 4, in the game: lanes are 90 wide and the camera far, so a cell's 6 px line came out 2 px): dry ink
    // edges laid thick in overlapping runs, a gold hairline inside; drawn faint, it only says "this ground comes later"
    for (const s2 of [-1, 1]) {
      let t0 = R(0, .02); while (t0 < .98) { const t1 = Math.min(1, t0 + R(.32, .5)), ph = R(0, 6);
        st('thick', 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), s2 * 76 + 3 * Math.sin((t0 + (t1 - t0) * t) * 11 + ph)], 20), {w: R(13, 16), c: PAINT.ink, a: .8, pr: [1, .95, .8, .6, .4, .2]}); if (t1 >= 1) break; t0 = t1 - R(.03, .08); }
      st('pigment', 'line', pts((t) => [1200 * t, s2 * 60 + 1.5 * Math.sin(t * 6 + s2)], 30), {w: 5, c: PAINT.goldLeaf, pr: [1, 1, .95, .9, .8, .6, .3]}); }
    for (const x of [0, 1200]) st('thick', 'big', [[x, -84], [x + R(-4, 4), 0], [x, 84]], {w: 12, c: PAINT.ink, a: .75, pr: [.6, 1, .6]});
  }, 'duel');

  // the lit warning (the lead: on 梅山 the next one must be found in 0.3 s among sixteen allies): the same dry-ink edges, a heavier
  // gold-leaf line inside them and a lead-white inner edge inside that: light, gold and ink in three bands, which nothing else has
  cell('yedgeL', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // (round 4: thick enough to read at the game's scale) ink, a broad gold-leaf band and a lead-white band, three bands inward
    for (const s2 of [-1, 1]) {
      let t0 = R(0, .02); while (t0 < .98) { const t1 = Math.min(1, t0 + R(.32, .5)), ph = R(0, 6);
        st('thick', 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), s2 * 80 + 3 * Math.sin((t0 + (t1 - t0) * t) * 11 + ph)], 20), {w: R(18, 22), c: PAINT.ink, a: .92, pr: [1, .95, .85, .7, .55, .4]}); if (t1 >= 1) break; t0 = t1 - R(.03, .08); }
      st('thick', 'big', pts((t) => [1200 * t, s2 * 62 + 1.5 * Math.sin(t * 6 + s2)], 30), {w: 13, c: PAINT.goldLeaf, pr: [1, 1, 1, .95, .95, .9, .85]});
      st('thick', 'big', pts((t) => [1200 * t, s2 * 46 + 1.5 * Math.sin(t * 5 + s2 * 2)], 30), {w: 13, c: PAINT.leadWhite, a: .95, pr: [.85, 1, 1, 1, .95, .9, .8]}); }
    for (const x of [0, 1200]) st('thick', 'big', [[x, -86], [x + R(-4, 4), 0], [x, 86]], {w: 18, c: PAINT.ink, a: .92, pr: [.6, 1, .6]});
  }, 'duel');

  // the same on 八九玄功's cold dark disc: there the edges are lead white (the brightest thing on it), the gold line inside
  cell('yedgeW', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    for (const s2 of [-1, 1]) {
      let t0 = R(0, .02); while (t0 < .98) { const t1 = Math.min(1, t0 + R(.32, .5)), ph = R(0, 6);
        st('thick', 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), s2 * 76 + 3 * Math.sin((t0 + (t1 - t0) * t) * 11 + ph)], 20), {w: R(20, 24), c: PAINT.leadWhite, a: .95, pr: [1, .95, .85, .7, .55, .4]}); if (t1 >= 1) break; t0 = t1 - R(.03, .08); }
      st('thick', 'big', pts((t) => [1200 * t, s2 * 56 + 1.5 * Math.sin(t * 6 + s2)], 30), {w: 10, c: PAINT.goldLeaf, pr: [1, 1, .95, .9, .8, .7]}); }
  }, 'duel');

  cell('yiron', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // the bar: three passes of a heavy loaded brush, a little apart, dry and broken at both ends (飞白), black in its body
    for (let k = 0; k < 3; k++) st('thick', 'big', pts((t) => [20 + 1160 * t, (k - 1) * R(6, 10) + 3 * Math.sin(t * 4 + k)], 26), {w: R(34, 46), c: PAINT[k === 1 ? 'ink' : 'inkMid'], a: R(.8, .95), pr: [.15, .55, .9, 1, 1, 1, .95, .8, .5, .15]});
    for (let k = 0; k < 26; k++) { const d = R(-1, 1) * 30, t0 = R(0, .1), t1 = R(.85, 1);
      st('chalk', 'drag', pts((t) => [1200 * (t0 + (t1 - t0) * t), d], 16), {w: R(3, 7), c: PAINT.ink, a: R(.4, .75), pr: [R(.3, 1), 1, .9, .7, R(.1, .4)]}); }
    // the cold glint of iron along its upper edge, and a hairline of gold where it is struck hardest
    st('chalk', 'drag', pts((t) => [120 + 960 * t, -16 + 2 * Math.sin(t * 5)], 24), {w: 5, c: PAINT.bluePale, a: .75, pr: [.2, .8, 1, 1, .8, .3]});
    // (the lead: iron, not mud) a lead-white glint along its upper edge, broken in two or three runs
    for (const [t0, t1] of [[.08, .38], [.44, .7], [.76, .95]]) st('pigment', 'line', pts((t) => [1200 * (t0 + (t1 - t0) * t), -24 + 1.5 * Math.sin(t * 4)], 12), {w: 3, c: PAINT.leadWhite, pr: [.2, 1, 1, .8, .3]});
    st('pigment', 'line', pts((t) => [700 + 420 * t, -6], 10), {w: 2, c: PAINT.goldHi, pr: [.3, 1, .8, .2]});
  }, 'duel');

  cell('yqi', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // (round 2: no flat under-wash: it read as a grey tile) his white air as the painters' cloud scrolls (云气): each curl a
    // broad lead-white stroke with its own ink line laid along its outer side, so it reads on mist and on dark ground alike;
    // a tail of the next curl leading into it, the scrolls running along the lane
    for (let x0 = 30; x0 < 1120; x0 += R(95, 140)) { const r = R(28, 46), dir = R(0, 1) < .5 ? 1 : -1, y0 = R(-24, 24), turns = R(.75, 1.05);
      const curl = (k) => pts((t) => { const a = dir * (Math.PI + t * TAU * turns), rr = r * (1 - .55 * t) * k; return [x0 + Math.cos(a) * rr + 70 * (1 - t), y0 + Math.sin(a) * rr * .8]; }, 24);
      st('thick', 'big', curl(1.18), {w: 4.5, c: PAINT.inkMid, a: .85, pr: [.3, 1, 1, .9, .7, .4]});
      st('chalk', 'drag', curl(1), {w: R(14, 20), c: PAINT.leadWhite, a: .95, pr: [.6, 1, 1, .9, .7, .4]});
      st('chalk', 'drag', [[x0 - 70, y0 + r * .7 * dir], [x0 + 10, y0 + r * .85 * dir], [x0 + 70, y0 + r * .9 * dir]], {w: R(8, 12), c: PAINT.leadWhite, a: .85, pr: [.2, .8, 1, .6]});
    }
    for (let k = 0; k < 10; k++) { const x = R(0, 1150), y = R(-60, 60); st('chalk', 'drag', [[x, y], [x + R(50, 90), y + R(-10, 10)]], {w: R(3, 6), c: PAINT.bluePale, a: R(.5, .8), pr: [.5, 1, .2]}); }
  }, 'duel');

  for (let v = 0; v < 2; v++) cell(`ywind_${v}`, [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // one wide brush thrown fast along a long curve: its hairs, each running out at its own place, the paper showing between
    const bend = v ? -1 : 1, path = (d, t0, t1) => pts((t) => { const u = t0 + (t1 - t0) * t; return [1200 * u, d + bend * 38 * Math.sin(u * Math.PI) - bend * 14 * Math.sin(u * TAU)]; }, 26);
    for (let k = 0; k < 30; k++) { const d = (R(-1, 1) + R(-1, 1)) * 26, t0 = R(0, .15), t1 = R(.55, 1);
      st('chalk', 'drag', path(d, t0, t1), {w: R(3, 8), c: PAINT[k % 6 === 0 ? 'ink' : 'inkMid'], a: R(.45, .85), pr: [1, 1, .9, .7, .45, .2, .05]}); }
    // where the stroke turns, a few hairs flicked off it
    for (let k = 0; k < 6; k++) { const u = R(.2, .8), x = 1200 * u, y = bend * 38 * Math.sin(u * Math.PI); st('chalk', 'drag', [[x, y], [x + R(60, 120), y - bend * R(20, 50)]], {w: R(2, 4), c: PAINT.inkMid, a: .6, pr: [1, .5, .1]}); }
  }, 'duel');

  // the same gust in lead white, for phase 1's cold dark disc (scenes, 2026-11-29: L about 38%, the wind the brightest thing)
  for (let v = 0; v < 2; v++) cell(`ywindw_${v}`, [-10, -96, 1210, 96], 'x', (st, {R}) => {
    const bend = v ? -1 : 1, path = (d, t0, t1) => pts((t) => { const u = t0 + (t1 - t0) * t; return [1200 * u, d + bend * 38 * Math.sin(u * Math.PI) - bend * 14 * Math.sin(u * TAU)]; }, 26);
    for (let k = 0; k < 30; k++) { const d = (R(-1, 1) + R(-1, 1)) * 26, t0 = R(0, .15), t1 = R(.55, 1);
      st('chalk', 'drag', path(d, t0, t1), {w: R(3, 8), c: PAINT[k % 6 === 0 ? 'bluePale' : 'leadWhite'], a: R(.55, .95), pr: [1, 1, .9, .7, .45, .2, .05]}); }
    for (let k = 0; k < 6; k++) { const u = R(.2, .8), x = 1200 * u, y = bend * 38 * Math.sin(u * Math.PI); st('chalk', 'drag', [[x, y], [x + R(60, 120), y - bend * R(20, 50)]], {w: R(2, 4), c: PAINT.leadWhite, a: .7, pr: [1, .5, .1]}); }
  }, 'duel');

  cell('ystone', [-200, -200, 200, 200], '', (st, {R}) => {
    // (round 2: hollow chips) a struck-rock burst: a solid dark core where he stands, rays of ink dust driven out hard, and large
    // angular chips flung along them, filled, each with a lit edge, the far ones smaller
    fill(st, blob(0, 0, 40, 34, 12, .25, () => R(0, 1)), PAINT.ink, {w: 9, a: .9, R: () => R(0, 1)});
    for (let k = 0; k < 26; k++) { const a = (k / 26) * TAU + R(-.1, .1), r1 = R(110, 190); st('chalk', 'drag', [[Math.cos(a) * 36, Math.sin(a) * 32], [Math.cos(a) * r1, Math.sin(a) * r1]], {w: R(10, 22), c: PAINT[k % 3 ? 'inkMid' : 'ink'], a: R(.55, .85), pr: [1, .85, .5, .15]}); }
    for (let k = 0; k < 20; k++) { const a = R(0, TAU), r = R(60, 185), x = Math.cos(a) * r, y = Math.sin(a) * r, s2 = R(9, 20) * (1.3 - r / 200), q = [[x - s2, y + s2 * .3], [x - s2 * .2, y - s2], [x + s2, y - s2 * .2], [x + s2 * .3, y + s2 * .8]];
      fill(st, q, PAINT[k % 4 ? 'ink' : 'inkMid'], {w: Math.max(3, s2 * .5), R: () => R(0, 1)}); st('pigment', 'line', [q[1], q[2]], {w: 2, c: PAINT.inkClear, pr: [1, .6]}); }
  }, 'duel');

  cell('ydust', [-200, -200, 200, 200], '', (st, {R}) => {
    // (round 2: a pinwheel) the dust that hangs: soft pale dabs at random, denser low and in the middle, drifting a little sideways
    for (let k = 0; k < 60; k++) { const r = Math.abs(R(-1, 1) * R(0, 1)) * 170, a = R(0, TAU), x = Math.cos(a) * r, y = Math.sin(a) * r * .7 + 20;
      st('chalk', 'drag', [[x, y], [x + R(15, 40), y + R(-8, 4)]], {w: R(14, 30), c: PAINT[k % 3 ? 'inkClear' : 'white'], a: R(.25, .5), pr: [.5, 1, .4]}); }
  }, 'duel');

  cell('ychip', [-200, -200, 200, 200], '', (st, {R}) => {
    // the stone breaking open: big angular chips thrown out from a split, filled, each with a pale lit face, white dust between
    for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU + R(-.2, .2), r = R(85, 175), x = Math.cos(a) * r, y = Math.sin(a) * r, s2 = R(13, 26), q = [[x - s2, y], [x - s2 * .2, y - s2], [x + s2, y - s2 * .3], [x + s2 * .4, y + s2 * .8]];
      fill(st, q, PAINT.ink, {w: Math.max(4, s2 * .45), R: () => R(0, 1)}); st('pigment', 'line', [q[0], q[1], q[2]], {w: 3, c: PAINT.leadWhite, pr: [1, 1, .6]}); }
    for (let k = 0; k < 18; k++) { const a = R(0, TAU), r1 = R(60, 150); st('chalk', 'drag', [[0, 0], [Math.cos(a) * r1, Math.sin(a) * r1]], {w: R(8, 16), c: PAINT.white, a: R(.5, .8), pr: [.4, 1, .5, .1]}); }
  }, 'duel');

  cell('ycrack', [-10, -90, 630, 90], 'x', (st, {R}) => {
    // (the lead: a twig) a crack that runs out across the ground from him: wide and black at its root, narrowing, branching
    // twice, chips along it; its far end a hairline
    const p = [[0, 0]]; let x = 0, y = 0; while (x < 600) { x += R(30, 60); y = Math.max(-50, Math.min(50, y + R(-22, 22))); p.push([x, y]); }
    st('thick', 'big', jag(p, 3), {w: 16, c: PAINT.ink, pr: [1, 1, .85, .65, .45, .3, .18, .08]});
    st('pigment', 'line', off(jag(p, 3), -6), {w: 2.5, c: PAINT.inkPale, pr: [1, .8, .5, .2]});
    for (const k of [Math.floor(p.length * .35), Math.floor(p.length * .6)]) { const a = p[k], q = [a]; let bx = a[0], by = a[1]; for (let m = 0; m < 4; m++) { bx += R(25, 45); by += R(-30, 30) * (k % 2 ? 1 : -1); q.push([bx, by]); }
      st('thick', 'big', jag(q, 3), {w: 7, c: PAINT.ink, pr: [1, .7, .4, .1]}); }
    for (let k = 0; k < 16; k++) { const q = p[Math.floor(R(0, p.length * .6))], cx = q[0] + R(-20, 20), cy = q[1] + R(-28, 28), s2 = R(5, 11); st('thick', 'big', [[cx - s2, cy], [cx, cy - s2], [cx + s2, cy + s2 * .3]], {w: s2, c: PAINT.inkMid, pr: [1, 1, .8]}); }
  }, 'duel');

  cell('yriver', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // (the lead, round 5: solid blue bars with a scallop tile read as a striped flag) painted water in a 青绿 scroll is line: a thin
    // azurite wash, long ink wave lines in three or four rows, each its own length and curl, a few lead-white crests, the banks
    // in gold line; the silk shows through it
    // (round 6: one wash read as a hard-edged bar) the wash in five long strokes of their own widths and ends, so its banks come and go
    for (let k = 0; k < 5; k++) { const d = (k - 2) * 20 + R(-5, 5), t0 = R(0, .08), t1 = R(.9, 1), ph = R(0, 6); st('wash', 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), d + 6 * Math.sin(t * 5 + ph)], 20), {w: R(20, 32), c: PAINT.azurite, a: R(.18, .3), pr: [.2, .8, 1, .9, 1, .8, .3]}); }
    for (let row = 0; row < 4; row++) { const y0 = -48 + row * 32 + R(-4, 4); let x = R(-20, 40);
      while (x < 1180) { const L = R(140, 260), amp = R(6, 12), ph = R(0, 6), turns = R(1.5, 2.6);
        st('pigment', 'line', pts((t) => [x + L * t, y0 + amp * Math.sin(ph + t * TAU * turns)], 24), {w: R(2, 3.2), c: PAINT[row === 1 ? 'blue' : 'inkMid'], a: R(.6, .85), pr: [.2, .8, 1, 1, .8, .3]});
        // a crest: the wave rolls over at its end, a small curl with a lead-white lip
        if (R(0, 1) < .55) { const cx = x + L, cy = y0 + amp * Math.sin(ph + TAU * turns); st('pigment', 'line', pts((t) => [cx + Math.cos(-Math.PI / 2 + t * 4) * 9, cy + Math.sin(-Math.PI / 2 + t * 4) * 7], 8), {w: 2.4, c: PAINT.inkMid, pr: [1, 1, .6]});
          st('chalk', 'drag', [[cx - 10, cy - 8], [cx + 4, cy - 10]], {w: 4, c: PAINT.leadWhite, a: .9, pr: [.5, 1, .3]}); }
        x += L + R(20, 70); } }
    for (const s2 of [-1, 1]) { let t0 = 0; while (t0 < .97) { const t1 = Math.min(1, t0 + R(.3, .5)), ph = R(0, 6); st('pigment', 'line', pts((t) => [1200 * (t0 + (t1 - t0) * t), s2 * (72 + 4 * Math.sin((t0 + (t1 - t0) * t) * 9 + ph))], 18), {w: 3, c: PAINT.goldLeaf, pr: [1, 1, .95, .9, .7, .3]}); t0 = t1 + R(.01, .04); } }
  }, 'duel');

  cell('yfoam', [-10, -96, 330, 96], 'x', (st, {R}) => {
    // the flood's head, the danger: a deeper azurite body under it, then big foam curls breaking forward, cream with ink lines,
    // the front thrown ahead dry
    // (the lead, round 7: a hard-edged blue block) the head's body in dry azurite strokes, each its own reach forward and its own
    // edge, ragged at top and bottom, strongest at the front and feathering back into the river behind
    for (let k = 0; k < 26; k++) { const y = (R(-1, 1) + R(-1, 1)) * 34, x1 = R(200, 262) - Math.abs(y) * R(.2, .6), x0 = R(0, 90);
      st('chalk', 'drag', pts((t) => [x0 + (x1 - x0) * t, y + 3 * Math.sin(t * 5 + k)], 12), {w: R(8, 16), c: PAINT[k % 5 === 0 ? 'blue' : 'azurite'], a: R(.35, .7), pr: [.05, .2, .45, .75, 1, .9]}); }
    for (let k = 0; k < 8; k++) { const y = R(-64, 64), x = R(120, 220); st('wash', 'big', [[x - 60, y], [x, y + R(-4, 4)]], {w: R(10, 18), c: PAINT.azurite, a: .3, pr: [.1, 1]}); }
    for (let k = 0; k < 7; k++) { const y0 = -66 + k * 22 + R(-5, 5), r = R(14, 24), x0 = R(170, 250), curl = pts((t) => [x0 + Math.sin(t * Math.PI * 1.3) * r * 1.4 - 70 * (1 - t), y0 - Math.cos(t * Math.PI * 1.3) * r * .7], 14);
      st('thick', 'big', curl, {w: R(9, 14), c: PAINT.leadWhite, a: .95, pr: [.6, 1, .9, .6, .2]}); st('pigment', 'line', curl.map((p) => [p[0] + 3, p[1] + 5]), {w: 2, c: PAINT.inkMid, a: .7, pr: [.3, 1, .8, .3]}); }
    for (let k = 0; k < 14; k++) { const x = R(250, 320), y = R(-80, 80); st('chalk', 'drag', [[x, y], [x + R(6, 16), y + R(-5, 5)]], {w: R(3, 6), c: PAINT.leadWhite, a: .85, pr: [1, .3]}); }
  }, 'duel');

  // ---- 袁洪, round 2 (the lead's go, 2026-11-29): the apes' iron, the unrolling, his end, the peach, the hills
  //   yironG       flat along +x: a shadow ape's staff: the iron bar in pale grey ink (his own is black), so the player tells them
  //   yroll        upright, foot at the pivot, 1000 tall: the scroll's roller (轴): a lacquered rod, gilt caps at both ends
  //   ylip         upright, foot at the pivot, 1000 tall: the curled silk lip beside the roller, tan silk, a shadow in its curl
  //   yrope        flat along +x: the 缚妖索: a twisted gold rope, its strands laid on the slant, an ink line under it
  //   yknife       flat along +x: 陆压's flying knife: one crescent of lead white with a gold core, thrown fast
  //   ygourd       upright: 陆压's gourd, small, its mouth open with a white light
  //   ypeach       upright: the peach of the 山河社稷图, brushed: blush to cream, two malachite leaves
  //   yhill        upright, foot at the pivot: a painted 青绿 mountain rising from the scroll, malachite and azurite, gold outline
  cell('yironG', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    for (let k = 0; k < 3; k++) st('thick', 'big', pts((t) => [20 + 1160 * t, (k - 1) * R(6, 10) + 3 * Math.sin(t * 4 + k)], 26), {w: R(30, 40), c: PAINT[k === 1 ? 'inkPale' : 'inkClear'], a: R(.7, .85), pr: [.15, .55, .9, 1, 1, 1, .95, .8, .5, .15]});
    for (let k = 0; k < 18; k++) { const d = R(-1, 1) * 26, t0 = R(0, .1), t1 = R(.85, 1); st('chalk', 'drag', pts((t) => [1200 * (t0 + (t1 - t0) * t), d], 16), {w: R(3, 6), c: PAINT.inkPale, a: R(.4, .7), pr: [R(.3, 1), 1, .9, .7, R(.1, .4)]}); }
    for (const [t0, t1] of [[.1, .45], [.55, .9]]) st('pigment', 'line', pts((t) => [1200 * (t0 + (t1 - t0) * t), -20], 10), {w: 2.5, c: PAINT.leadWhite, pr: [.2, 1, .8, .2]});
  }, 'duel');

  cell('yroll', [-80, -1040, 80, 40], '', (st, {R}) => {
    // (the lead, round 5: a thin red bar) a handscroll's roll: the wound silk's thickness, cream and tan in layers with fine
    // turns lined along it, shaded round on its right; brocade bands at each end; the rod's two caps standing out beyond them
    const rr = () => R(0, 1);
    fill(st, [[-44, -60], [44, -60], [44, -940], [-44, -940]], PAINT.ochreHi, {brush: 'wash', w: 12, R: rr});
    for (let x = -40; x <= 40; x += 6) st('chalk', 'drag', pts((t) => [x + R(-1, 1), -70 - 860 * t], 10), {w: 4, c: x > 16 ? PAINT.ochre : x < -24 ? TEAL.warm : PAINT.white, a: x > 16 ? .7 : .45, pr: [1, 1, 1, 1]});
    st('wash', 'big', pts((t) => [34, -70 - 860 * t], 10), {w: 16, c: PAINT.inkPale, a: .45, pr: [1, 1, 1, 1]});
    for (const y0 of [-60, -940]) { const d = y0 < -500 ? -1 : 1; fill(st, [[-46, y0], [46, y0], [46, y0 + d * 34], [-46, y0 + d * 34]], PAINT.blue, {w: 8, R: rr});
      for (let x = -40; x < 44; x += 12) st('pigment', 'line', [[x, y0 + d * 8], [x + 6, y0 + d * 26]], {w: 2.5, c: PAINT.goldLeaf, pr: [1, 1]}); }
    for (const y0 of [-26, -974]) { fill(st, blob(0, y0, 30, 24, 14), PAINT.goldLeaf, {w: 7, R: rr}); st('pigment', 'line', pts((t) => [Math.cos(t * TAU) * 30, y0 + Math.sin(t * TAU) * 24], 16), {w: 3, c: PAINT.gold, pr: [1, 1, 1, 1]}); fill(st, blob(-8, y0 - 6, 9, 7, 8), PAINT.leadWhite, {w: 4, a: .7, R: rr}); }
  }, 'duel');

  cell('ylip', [-70, -1010, 30, 10], '', (st, {R}) => {
    // the silk as it comes off the roller: a band of tan silk curling, its shadowed inner face, a mounting edge of brocade
    for (let k = 0; k < 4; k++) st('wash', 'big', pts((t) => [-40 + k * 8, -40 - 920 * t], 10), {w: 18, c: PAINT[k < 2 ? 'ochre' : 'ochreHi'], a: .85, pr: [1, 1, 1, 1]});
    st('chalk', 'drag', pts((t) => [-48, -40 - 920 * t], 10), {w: 10, c: PAINT.inkMid, a: .55, pr: [1, 1, 1, 1]});
    st('pigment', 'line', pts((t) => [-6, -40 - 920 * t], 10), {w: 4, c: PAINT.blue, pr: [1, 1, 1, 1]});
    for (let y = -80; y > -960; y -= R(40, 70)) st('chalk', 'drag', [[-44, y], [-20, y - 8]], {w: 3, c: PAINT.ochreHi, a: .6, pr: [1, .3]});
  }, 'duel');

  cell('yrope', [-10, -60, 1210, 60], 'x', (st, {R}) => {
    // the rope: an ink line under it for weight, then strands of gold on the slant, each a short loaded stroke, lit ones in lead white
    st('thick', 'big', pts((t) => [1200 * t, 3 + 2 * Math.sin(t * 9)], 30), {w: 30, c: PAINT.ink, a: .6, pr: [.6, 1, 1, 1, 1, .6]});
    for (let x = 0; x < 1190; x += 16) { st('thick', 'big', [[x, 14], [x + 14, -14]], {w: 9, c: PAINT[x % 48 ? 'goldLeaf' : 'gold'], pr: [.7, 1, .7]});
      if (x % 32 === 0) st('pigment', 'line', [[x + 4, 4], [x + 11, -8]], {w: 2, c: PAINT.leadWhite, pr: [1, .5]}); }
  }, 'duel');

  cell('yknife', [-10, -70, 810, 70], 'x', (st, {R}) => {
    // one crescent thrown fast: lead white, thickest just behind its tip, a gold core, hairs trailing off its back
    const arc = (k) => pts((t) => [800 * t, -50 * Math.sin(t * Math.PI) * k], 30);
    st('thick', 'big', arc(1), {w: 28, c: PAINT.leadWhite, a: .95, pr: [.05, .2, .45, .7, .9, 1, 1, .7, .2]});
    st('pigment', 'line', arc(1), {w: 5, c: PAINT.goldHi, pr: [0, .2, .6, 1, 1, .7, .2]});
    for (let k = 0; k < 10; k++) { const t0 = R(.1, .6), d = R(-14, 14); st('chalk', 'drag', pts((t) => [800 * (t0 * t), -50 * Math.sin(t0 * t * Math.PI) + d], 8), {w: R(2, 5), c: PAINT.leadWhite, a: R(.4, .7), pr: [.1, .5, 1]}); }
  }, 'duel');

  cell('ygourd', [-60, -170, 60, 10], '', (st, {R}) => {
    // the gourd upright, filled: two rounds of cinnabar, gold-leaf rims, a cord at its waist, white light from its open mouth
    const rr = () => R(0, 1); fill(st, blob(0, -44, 32, 32, 18), PAINT.red, {w: 8, R: rr}); fill(st, blob(0, -106, 21, 21, 16), PAINT.red, {w: 7, R: rr});
    fill(st, blob(-9, -52, 12, 14, 10), PAINT.redHot, {w: 5, R: rr});
    const ring = (cy, r) => pts((t) => [Math.cos(t * TAU) * r, cy + Math.sin(t * TAU) * r], 18);
    st('pigment', 'line', ring(-44, 33), {w: 3, c: PAINT.goldLeaf, pr: [1, 1, 1, 1]}); st('pigment', 'line', ring(-106, 22), {w: 3, c: PAINT.goldLeaf, pr: [1, 1, 1, 1]});
    st('thick', 'big', [[-13, -76], [13, -76]], {w: 8, c: PAINT.goldLeaf, pr: [1, 1]});
    for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + R(-.5, .5); st('chalk', 'drag', [[0, -128], [Math.cos(a) * R(25, 45), -128 + Math.sin(a) * R(25, 45)]], {w: R(4, 8), c: PAINT.leadWhite, a: .9, pr: [1, .4]}); }
  }, 'duel');

  cell('ypeach', [-56, -60, 56, 50], '', (st, {R}) => {
    // the fruit, filled: cream, a blush deepening to its cheek, the seam, an ink outline, two malachite leaves at the stalk
    const rr = () => R(0, 1), shape = Array.from({length: 22}, (_, k) => { const t = (k / 22) * TAU, pinch = 1 - .12 * Math.max(0, -Math.sin(t)) ** 6; return [Math.cos(t) * 38 * pinch, 6 + Math.sin(t) * 36 - (Math.sin(t) < -.9 ? 6 : 0)]; });
    fill(st, shape, PAINT.leadWhite, {w: 8, R: rr}); fill(st, blob(8, 2, 26, 24, 14), PAINT.vermilion, {brush: 'wash', w: 10, a: .55, R: rr}); fill(st, blob(12, 0, 13, 12, 10), PAINT.redHot, {brush: 'wash', w: 7, a: .6, R: rr});
    st('pigment', 'line', [...shape, shape[0]], {w: 3, c: PAINT.inkMid, pr: shape.map(() => 1).concat(1)});
    st('pigment', 'line', [[0, -28], [-5, 4], [0, 38]], {w: 2, c: PAINT.redDeep, pr: [.3, 1, .3]});
    for (const s2 of [-1, 1]) fill(st, [[0, -32], [s2 * 18, -50], [s2 * 40, -44], [s2 * 18, -36]], PAINT.malachite, {w: 5, R: rr});
  }, 'duel');

  // (the lead, round 5: flat two-colour triangles beside scenes' painted peaks) a peak in scenes' hand: two rocks standing, the
  // tall one and a low one, filled with the sage teal, the lit side lighter, the folds and the shadow side dark teal, hemp-fibre
  // texture strokes (披麻皴) down them, an ink contour broken where the light hits, a gold-leaf hairline on the lit edge, and a band
  // of cloud scrolls (cream, ink-lined) at the foot. yhillL is its ink alone (contour and texture), laid first when it rises.
  // (round 6: domes) angular rock, faceted as scenes' are
  const HILL = { tall: [[-30, 0], [-46, -70], [-38, -140], [-50, -190], [-28, -250], [-14, -298], [6, -318], [20, -282], [36, -244], [30, -196], [50, -132], [44, -70], [56, 0]], low: [[-150, 0], [-146, -42], [-128, -82], [-114, -118], [-88, -142], [-70, -128], [-60, -98], [-44, -72], [-36, 0]] };
  const FACETS = [[[-8, -300], [-14, -220], [-4, -150], [-12, -60]], [[18, -270], [10, -190], [22, -110], [16, -20]], [[-90, -136], [-96, -80], [-86, -20]]];
  const hillInk = (st, R) => { for (const k of ['tall', 'low']) { const q = HILL[k];
      st('thick', 'big', [...q.slice(0, Math.ceil(q.length / 2) + 1)], {w: 4.5, c: PAINT.inkMid, a: .9, pr: q.map(() => 1).slice(0, Math.ceil(q.length / 2) + 1)});
      st('pigment', 'line', q.slice(Math.ceil(q.length / 2)), {w: 3, c: PAINT.inkMid, a: .8, pr: q.slice(Math.ceil(q.length / 2)).map(() => .8)});
      const [x0, x1] = [Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[0]))], top = Math.min(...q.map((p) => p[1]));
      for (const f of FACETS) st('pigment', 'line', f, {w: 2.4, c: PAINT.inkMid, a: .75, pr: [.3, 1, .8, .3]});
      for (let n = 0; n < (k === 'tall' ? 18 : 10); n++) { const x = R(x0 + 10, x1 - 8), y = R(top * .85, -20); st('chalk', 'drag', pts((t) => [x + 4 * Math.sin(t * 3 + n), y + t * R(40, 80)], 6), {w: R(1.5, 3), c: PAINT.inkMid, a: R(.45, .7), pr: [.4, 1, .8, .2]}); } } };
  cell('yhillL', [-170, -330, 120, 40], '', (st, {R}) => { hillInk(st, R); }, 'duel');
  cell('yhill', [-170, -330, 120, 40], '', (st, {R}) => {
    const rr = () => R(0, 1);
    for (const k of ['low', 'tall']) { const q = HILL[k]; fill(st, q, TEAL.light, {brush: 'wash', w: 10, a: .95, R: rr});      // (round 6: too dark and even) light ground, mid and dark laid over it
      const xs = q.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), top = Math.min(...q.map((p) => p[1]));
      // the lit (left) side lighter, the shadow side and the folds dark, both in long vertical strokes so the form stands
      for (let n = 0; n < 9; n++) { const x = x0 + (x1 - x0) * R(.05, .4); st('wash', 'big', pts((t) => [x + 2 * Math.sin(t * 4), top * R(.6, .9) * (1 - t)], 8), {w: R(6, 12), c: TEAL.light, a: R(.5, .8), pr: [.4, 1, 1, .6]}); }
      for (let n = 0; n < 9; n++) { const x = x0 + (x1 - x0) * R(.62, .95); st('wash', 'big', pts((t) => [x + 2 * Math.sin(t * 4), top * R(.5, .85) * (1 - t)], 8), {w: R(6, 12), c: TEAL.dark, a: R(.45, .75), pr: [.4, 1, 1, .6]}); }
      for (let n = 0; n < 7; n++) { const x = x0 + (x1 - x0) * R(.35, .7); st('wash', 'big', pts((t) => [x + 2 * Math.sin(t * 4), top * R(.5, .9) * (1 - t)], 8), {w: R(5, 9), c: TEAL.mid, a: R(.35, .6), pr: [.4, 1, 1, .6]}); }
      for (let n = 0; n < 16; n++) { const x = R(x0 + 6, x1 - 6), y = R(top * .55, -6) * (n < 8 ? .35 : 1); st('chalk', 'drag', [[x, y], [x + R(-6, 6), y + R(6, 18)]], {w: R(4, 8), c: TEAL.warm, a: R(.45, .75), pr: [.6, 1, .3]}); } }
    hillInk(st, R);
    // the gold-leaf hairline on the lit edges
    for (const k of ['tall', 'low']) { const q = HILL[k]; st('pigment', 'line', q.slice(1, Math.ceil(q.length / 2) + 1).map((p) => [p[0] + 3, p[1] + 2]), {w: 2, c: PAINT.goldLeaf, pr: q.slice(1, Math.ceil(q.length / 2) + 1).map(() => .9)}); }
    // the cloud band at the foot: cream scrolls, ink-lined, as scenes' clouds
    // (round 6: the clouds sat on a flat slab) a few small scrolls of cloud, cream lined in ink, and dry mist strokes between them
    for (let x0 = -150; x0 < 80; x0 += R(30, 44)) { const r = R(8, 13), y0 = R(-10, 8), curl = pts((t) => { const a = Math.PI + t * TAU * .9, rr = r * (1 - .5 * t); return [x0 + Math.cos(a) * rr + 20 * (1 - t), y0 + Math.sin(a) * rr * .8]; }, 16);
      st('thick', 'big', curl, {w: R(6, 9), c: PAINT.leadWhite, a: .95, pr: [.6, 1, 1, .8, .4]}); st('pigment', 'line', curl.map((p) => [p[0], p[1] + 3]), {w: 1.5, c: PAINT.inkMid, a: .65, pr: [.3, 1, 1, .6, .2]}); }
    for (let k = 0; k < 8; k++) { const x = R(-160, 60), y = R(-4, 16); st('chalk', 'drag', [[x, y], [x + R(30, 70), y + R(-3, 3)]], {w: R(4, 8), c: PAINT.leadWhite, a: R(.35, .6), pr: [.3, 1, .3]}); }
  }, 'duel');

  // ---- 袁洪, round 7: one edge of a wide lane (whiteQi's rows are 200 wide: a two-edged cell scaled to that drew its lines as
  // heavy bars across the arena). Drawn twice, once on each border, at a fixed width; inward is +y. yrim waiting, yrimL lit
  // (梅山, the scroll), yrimW lit on 八九玄功's dark disc.
  for (const [name, bands] of [['yrim', [['ink', -10, 13, .8, 'thick'], ['goldLeaf', 8, 5, 1, 'pigment']]], ['yrimL', [['ink', -14, 20, .92, 'thick'], ['goldLeaf', 4, 12, 1, 'thick'], ['leadWhite', 18, 12, .95, 'thick']]], ['yrimW', [['leadWhite', -12, 22, .95, 'thick'], ['goldLeaf', 8, 9, 1, 'thick']]]])
    cell(name, [-10, -40, 1210, 40], 'x', (st, {R}) => { for (const [c, y, w, a, brush] of bands) {
      if (brush === 'pigment') { st('pigment', 'line', pts((t) => [1200 * t, y + 1.5 * Math.sin(t * 6)], 30), {w, c: PAINT[c], a, pr: [1, 1, .95, .9, .8, .6, .3]}); continue; }
      let t0 = R(0, .02); while (t0 < .98) { const t1 = Math.min(1, t0 + R(.32, .5)), ph = R(0, 6);
        st(brush, 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), y + 3 * Math.sin((t0 + (t1 - t0) * t) * 11 + ph)], 20), {w: R(w * .9, w * 1.1), c: PAINT[c], a, pr: [1, .95, .85, .7, .55, .4]}); if (t1 >= 1) break; t0 = t1 - R(.03, .08); } } }, 'duel');

  // ---- 袁洪, round 8 (the lead's joint look: ink rims on the light silk read as a black striped flag): the scroll phase's own
  // warning medium, no ink: a gold-leaf line with a thin azurite wash inside it. yedgeS two-sided (a 90 lane), yrimS one edge.
  cell('yedgeS', [-10, -96, 1210, 96], 'x', (st, {R}) => { for (const s2 of [-1, 1]) {
      for (let k = 0; k < 4; k++) { const t0 = R(0, .1), t1 = R(.9, 1); st('wash', 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), s2 * (60 + R(-3, 3)) + 3 * Math.sin(t * 7 + k)], 16), {w: R(12, 18), c: PAINT.azurite, a: R(.25, .4), pr: [.3, 1, 1, .9, .4]}); }
      st('thick', 'big', pts((t) => [1200 * t, s2 * 74 + 1.5 * Math.sin(t * 6 + s2)], 30), {w: 7, c: PAINT.goldLeaf, pr: [1, 1, 1, .95, .9, .85, .7]}); }
    for (const x of [0, 1200]) st('thick', 'big', [[x, -76], [x, 0], [x, 76]], {w: 6, c: PAINT.goldLeaf, pr: [.6, 1, .6]}); }, 'duel');
  cell('yrimS', [-10, -40, 1210, 40], 'x', (st, {R}) => {
    for (let k = 0; k < 4; k++) { const t0 = R(0, .1), t1 = R(.9, 1); st('wash', 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), 8 + R(-3, 3) + 3 * Math.sin(t * 7 + k)], 16), {w: R(12, 18), c: PAINT.azurite, a: R(.25, .4), pr: [.3, 1, 1, .9, .4]}); }
    st('thick', 'big', pts((t) => [1200 * t, -8 + 1.5 * Math.sin(t * 6)], 30), {w: 8, c: PAINT.goldLeaf, pr: [1, 1, 1, .95, .9, .85, .7]}); }, 'duel');

  // ---- 纣王 (render-spike, 2026-11-29; zhouwang-fx-plan.md). 午门 imperial lacquer (vermilion, gold leaf, ink); 垓心 takes 袁洪's ink
  // edges (yedge/yedgeL/yrim/yrimL); 摘星楼 takes the lead-white ones (yedgeW/yrimW) and 闻仲's fire (dband, dflame, dfire).
  //   zedge/zedgeL, zrim/zrimL  午门's warning edges: ink outside, gold leaf, vermilion inside when lit
  //   zblade     the gold-backed blade's crescent, an ink trail behind it         zwhip   the jointed steel whip, gold at its joints
  //   zshout     one broad dry ink arc of the shout                                 zbanner a royal banner band: vermilion silk, gold border, a sun or moon, a gold dragon stroke
  //   zsnow      blade light like snow: lead-white crescents and flakes             zpillar a palace pillar, vermilion lacquer, gold capital and base (upright)
  //   zwind_0/1  the foxes' demon wind: plum and grey dry strokes                   zdust   a dust band with hoof strokes and spear glints
  //   zsoul      a wronged soul: a pale hooded wisp, lead white and blue-grey (upright)
  //   zbeam      a burning beam: ink timber, cinnabar fire along its edges          zash    an ash burst with embers      zember  a drift of embers
  //   zyang      a wave of yang light: dry orpiment and lead-white strokes, warm, painted
  const edge2 = (name, bands) => cell(name, [-10, -96, 1210, 96], 'x', (st, {R}) => { for (const s2 of [-1, 1]) for (const [c, y, w, a] of bands) {
      let t0 = R(0, .02); while (t0 < .98) { const t1 = Math.min(1, t0 + R(.32, .5)), ph = R(0, 6);
        st('thick', 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), s2 * y + 3 * Math.sin((t0 + (t1 - t0) * t) * 11 + ph)], 20), {w: R(w * .9, w * 1.1), c: PAINT[c], a, pr: [1, .95, .85, .7, .55, .4]}); if (t1 >= 1) break; t0 = t1 - R(.03, .08); } }
    for (const x of [0, 1200]) st('thick', 'big', [[x, -84], [x, 0], [x, 84]], {w: bands[0][2] * .8, c: PAINT[bands[0][0]], a: bands[0][3], pr: [.6, 1, .6]}); }, 'duel');
  edge2('zedge', [['ink', 78, 13, .8], ['vermilion', 62, 4, .9]]);
  edge2('zedgeL', [['ink', 80, 22, .92], ['goldLeaf', 62, 15, 1], ['vermilion', 49, 5, .95]]);
  const rim1 = (name, bands) => cell(name, [-10, -40, 1210, 40], 'x', (st, {R}) => { for (const [c, y, w, a] of bands) { let t0 = R(0, .02); while (t0 < .98) { const t1 = Math.min(1, t0 + R(.32, .5)), ph = R(0, 6);
      st('thick', 'big', pts((t) => [1200 * (t0 + (t1 - t0) * t), y + 3 * Math.sin((t0 + (t1 - t0) * t) * 11 + ph)], 20), {w: R(w * .9, w * 1.1), c: PAINT[c], a, pr: [1, .95, .85, .7, .55, .4]}); if (t1 >= 1) break; t0 = t1 - R(.03, .08); } } }, 'duel');
  rim1('zrim', [['ink', -10, 13, .8], ['vermilion', 8, 4, .9]]);
  rim1('zrimL', [['ink', -14, 22, .92], ['goldLeaf', 4, 14, 1], ['vermilion', 16, 5, .95]]);

  cell('zblade', [-10, -130, 830, 40], 'x', (st, {R}) => {
    const arc = (k, d = 0) => pts((t) => [800 * t, d - 100 * Math.sin(t * Math.PI) * k], 30);
    for (let k = 0; k < 8; k++) { const d = R(6, 26); st('chalk', 'drag', arc(.95, d), {w: R(4, 8), c: PAINT.ink, a: R(.35, .6), pr: [.05, .2, .5, .8, 1, .7, .2]}); }
    st('thick', 'big', arc(1), {w: 30, c: PAINT.goldLeaf, pr: [.05, .25, .55, .85, 1, 1, .8, .3]}); st('pigment', 'line', arc(1, -8), {w: 4, c: PAINT.leadWhite, pr: [0, .3, .8, 1, 1, .5]});
    st('pigment', 'line', arc(1, 10), {w: 3, c: PAINT.gold, pr: [0, .3, .8, 1, .8, .3]});
  }, 'duel');
  cell('zwhip', [-10, -40, 1010, 40], 'x', (st, {R}) => {
    // thirteen joints of a bamboo-jointed steel whip, iron grey with a lit edge, gold at each joint, a slight sag
    for (let k = 0; k < 13; k++) { const x0 = k * 76, x1 = x0 + 66, y = 10 * Math.sin((k / 12) * Math.PI);
      st('thick', 'big', [[x0, y], [x1, y + 1]], {w: 22 - k * .6, c: PAINT.inkMid, pr: [1, 1]}); st('pigment', 'line', [[x0 + 4, y - 7], [x1 - 4, y - 6]], {w: 3, c: PAINT.bluePale, pr: [1, 1]});
      st('thick', 'big', [[x1 + 2, y - 12], [x1 + 2, y + 12]], {w: 9, c: PAINT.goldLeaf, pr: [1, 1]}); }
  }, 'duel');
  cell('zshout', [-10, -60, 610, 60], 'x', (st, {R}) => {
    // one arc of the shout laid flat along +x (the renderer bends it round him): a broad dry ink stroke, its hairs running out
    st('thick', 'big', pts((t) => [600 * t, 4 * Math.sin(t * 7)], 20), {w: 26, c: PAINT.ink, a: .8, pr: [.3, 1, 1, .8, .5, .2, .05]});
    for (let k = 0; k < 18; k++) { const d = (R(-1, 1) + R(-1, 1)) * 16, t0 = R(0, .15), t1 = R(.6, 1); st('chalk', 'drag', pts((t) => [600 * (t0 + (t1 - t0) * t), d], 16), {w: R(8, 15), c: PAINT[k % 3 ? 'inkMid' : 'ink'], a: R(.7, .95), pr: [.4, 1, 1, .8, .4, .1]}); }
  }, 'duel');
  cell('zbanner', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // a long banner of vermilion silk streaming along the row: gold-leaf border, a gold dragon stroke along it, a sun disc, a fringe
    const rr = () => R(0, 1), wave = (x) => 8 * Math.sin(x / 140);
    for (let y = -54; y <= 54; y += 9) st('wash', 'big', pts((t) => [20 + 1160 * t, y + wave(1160 * t)], 20), {w: 12, c: PAINT[Math.abs(y) > 40 ? 'redDeep' : 'vermilion'], a: .85, pr: [.4, 1, 1, 1, 1, .8]});
    for (const s2 of [-1, 1]) st('thick', 'big', pts((t) => [20 + 1160 * t, s2 * 62 + wave(1160 * t)], 30), {w: 8, c: PAINT.goldLeaf, pr: [1, 1, 1, 1, 1, 1]});
    st('thick', 'big', pts((t) => [120 + 900 * t, 20 * Math.sin(t * TAU * 2.2) + wave(120 + 900 * t)], 40), {w: 7, c: PAINT.goldLeaf, pr: [.3, 1, 1, 1, .9, .7, .4]});
    for (let k = 0; k < 9; k++) { const x = 160 + k * 100; st('pigment', 'line', [[x, 20 * Math.sin(((x - 120) / 900) * TAU * 2.2) + wave(x)], [x + 14, 20 * Math.sin(((x - 120) / 900) * TAU * 2.2) + wave(x) - 12]], {w: 3, c: PAINT.goldLeaf, pr: [1, .3]}); }
    fill(st, blob(1080, wave(1080), 26, 26, 16), PAINT.orpiment, {w: 7, R: rr}); st('pigment', 'line', pts((t) => [1080 + Math.cos(t * TAU) * 27, wave(1080) + Math.sin(t * TAU) * 27], 16), {w: 3, c: PAINT.gold, pr: [1, 1, 1, 1]});
    for (let x = 30; x < 1180; x += 22) st('pigment', 'line', [[x, 66 + wave(x)], [x + 2, 84 + wave(x)]], {w: 2.5, c: PAINT.goldLeaf, pr: [1, .4]});
  }, 'duel');
  cell('zsnow', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    for (let k = 0; k < 24; k++) { const x = R(20, 1180), y = R(-60, 60), r = R(14, 26), a0 = R(0, TAU); st('thick', 'big', pts((t) => [x + Math.cos(a0 + t * 2.2) * r, y + Math.sin(a0 + t * 2.2) * r * .5], 10), {w: R(4, 7), c: PAINT.leadWhite, pr: [.1, .7, 1, .6, .1]}); }
    for (let k = 0; k < 60; k++) { const x = R(0, 1200), y = R(-80, 80); st('chalk', 'drag', [[x, y], [x + R(2, 6), y + R(2, 6)]], {w: R(3, 6), c: PAINT[k % 5 ? 'leadWhite' : 'bluePale'], a: R(.6, .95), pr: [1, .5]}); }
  }, 'duel');
  cell('zpillar', [-70, -560, 70, 20], '', (st, {R}) => {
    // a lacquered palace pillar standing: vermilion shaft in long strokes, lit left edge, shadowed right, a gold capital and base,
    // an ink contour
    const rr = () => R(0, 1);
    fill(st, [[-34, -40], [34, -40], [30, -500], [-30, -500]], PAINT.vermilion, {w: 9, R: rr});
    for (let k = 0; k < 6; k++) st('wash', 'big', pts((t) => [16 + k * 3, -50 - 440 * t], 8), {w: 7, c: PAINT.redDeep, a: .5, pr: [.5, 1, 1, .5]});
    st('wash', 'big', pts((t) => [-22, -60 - 420 * t], 8), {w: 8, c: PAINT.redHot, a: .55, pr: [.5, 1, 1, .5]});
    fill(st, [[-46, -500], [46, -500], [40, -540], [-40, -540]], PAINT.goldLeaf, {w: 7, R: rr}); fill(st, [[-48, 0], [48, 0], [40, -40], [-40, -40]], PAINT.goldLeaf, {w: 7, R: rr});
    for (const y of [-520, -20]) st('pigment', 'line', [[-44, y], [44, y]], {w: 2.5, c: PAINT.gold, pr: [1, 1]});
    st('pigment', 'line', [[-34, -40], [-30, -500]], {w: 3, c: PAINT.inkMid, pr: [1, 1]}); st('pigment', 'line', [[34, -40], [30, -500]], {w: 3.5, c: PAINT.ink, pr: [1, 1]});
  }, 'duel');
  for (let v = 0; v < 2; v++) cell(`zwind_${v}`, [-10, -96, 1210, 96], 'x', (st, {R}) => {
    const bend = v ? -1 : 1, path = (d, t0, t1) => pts((t) => { const u = t0 + (t1 - t0) * t; return [1200 * u, d + bend * 30 * Math.sin(u * Math.PI * 1.5)]; }, 26);
    for (let k = 0; k < 30; k++) { const d = (R(-1, 1) + R(-1, 1)) * 28, t0 = R(0, .15), t1 = R(.55, 1); st('chalk', 'drag', path(d, t0, t1), {w: R(8, 15), c: k % 3 ? ['#7A3557', '#5E2843'] : PAINT.inkMid, a: R(.75, .95), pr: [1, 1, .9, .7, .45, .2, .05]}); }
    for (let k = 0; k < 5; k++) { const u = R(.2, .9), x = 1200 * u, y = R(-30, 30); st('pigment', 'line', [[x, y], [x + R(40, 70), y - 6]], {w: 3, c: PAINT.leadWhite, pr: [.3, 1, .2]}); }
  }, 'duel');
  cell('zdust', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // a dust band: ochre dry strokes driven along +x in clumps, a few struck-up streaks, spear glints
    // (scenes' 垓心 earth is mid ochre, L 49: ochre dust sank into it) pale dust, white-ochre over a little ink, with dark hoof ticks
    for (let k = 0; k < 46; k++) { const x = R(0, 1150), y = (R(-1, 1) + R(-1, 1)) * 32; st('chalk', 'drag', [[x, y], [x + R(60, 140), y + R(-10, 6)]], {w: R(14, 28), c: PAINT[k % 4 ? 'white' : 'ochreHi'], a: R(.55, .85), pr: [.3, 1, .7, .15]}); }
    for (let k = 0; k < 10; k++) { const x = R(20, 1150), y = R(-30, 30); st('chalk', 'drag', [[x, y], [x + R(30, 60), y - R(20, 40)]], {w: R(6, 10), c: PAINT.inkMid, a: .7, pr: [1, .5, .1]}); }
    for (let k = 0; k < 14; k++) { const x = R(30, 1150), y = R(-44, 44); st('pigment', 'big', [[x, y], [x + 9, y - 3]], {w: 5, c: PAINT.ink, a: .8, pr: [1, .5]}); }
    for (let k = 0; k < 8; k++) { const x = R(40, 1160), y = R(-50, 50); st('pigment', 'line', [[x, y], [x + 40, y - 14]], {w: 3, c: PAINT.leadWhite, pr: [.4, 1, .3]}); }
  }, 'duel');
  cell('zsoul', [-70, -210, 70, 30], '', (st, {R}) => {
    // a wronged soul: a pale head and veil streaming down into a curling tail, built of washed strokes; two faint ink eyes
    const rr = () => R(0, 1);
    for (let k = 0; k < 9; k++) { const o = (k - 4) * 5, ph = R(0, 6); st('wash', 'big', pts((t) => [o * (1 - t * .7) + 18 * Math.sin(t * 4.2 + ph * .2) * t, -150 + 170 * t], 16), {w: R(8, 13), c: PAINT[k % 3 ? 'leadWhite' : 'bluePale'], a: R(.55, .8), pr: [1, 1, .85, .6, .35, .12]}); }
    fill(st, blob(0, -158, 26, 30, 14), PAINT.leadWhite, {brush: 'wash', w: 8, a: .9, R: rr});
    for (const x of [-8, 8]) st('wash', 'big', [[x, -160], [x + .5, -154]], {w: 5, c: PAINT.inkPale, a: .75, pr: [1, 1]});
    for (let k = 0; k < 6; k++) { const a = R(-2.6, -.5); st('chalk', 'drag', [[Math.cos(a) * 26, -158 + Math.sin(a) * 30], [Math.cos(a) * 40, -158 + Math.sin(a) * 44]], {w: R(3, 6), c: PAINT.bluePale, a: .6, pr: [1, .2]}); }
  }, 'duel');
  cell('zbeam', [-10, -90, 810, 50], 'x', (st, {R}) => {
    // a burning beam: dark timber in heavy ink strokes with charred notches, flame tongues licking up from its top edge
    for (let k = 0; k < 3; k++) st('thick', 'big', pts((t) => [20 + 760 * t, (k - 1) * 10 + 3 * Math.sin(t * 5 + k)], 16), {w: 20, c: PAINT[k === 1 ? 'ink' : 'inkMid'], pr: [.6, 1, 1, 1, 1, .7]});
    for (let k = 0; k < 7; k++) { const x = R(60, 740); st('thick', 'big', [[x, -16], [x + 8, -2], [x - 2, 14]], {w: 4, c: PAINT.redHot, pr: [1, 1, .4]}); }
    for (let k = 0; k < 22; k++) { const x = R(30, 770), h = R(28, 70), l = R(-14, 6); st('thick', 'big', pts((t) => [x + l * t + 6 * Math.sin(t * 5), -18 - h * t], 8), {w: R(10, 18), c: PAINT[k % 3 ? 'vermilion' : 'orpiment'], a: R(.8, 1), pr: [1, .9, .6, .3, .05]}); }
    for (let k = 0; k < 12; k++) { const x = R(30, 770); st('chalk', 'drag', [[x, 22], [x + R(-6, 6), R(32, 44)]], {w: R(5, 9), c: PAINT.vermilion, a: .75, pr: [1, .3]}); }
  }, 'duel');
  // zpyre_{0,1,2} upright: 纣王's end, the fire he sits inside (the lead, 11-29: "one body of fire, not a fence of flames"). A
  // single burning mass whose bases merge behind the dais, its hot core low and orpiment (no white root; the dais hides it), tongues
  // rising from both sides and leaning in over the middle, crossing high above him, a darker smoky heart where his head is (the
  // 冕旒's strings read as strings against it); ink smoke and sparks going up off the top. Pivot at the middle of its foot; he sits
  // about 0.47 units a cell unit (his crown near y = -350, the tongues crossing near -600, the tallest tips near -760)
  for (let v = 0; v < 3; v++) cell(`zpyre_${v}`, [-360, -960, 360, 30], '', (st, {R}) => {
    // (trial 1: long thin blades on a striped block, a sheaf of grass; trial 2 in the game: a flat vermilion skirt wider than the
    // dais, no darks) the foot is the dais' width, the body tongues rise at the sides and arch in, the middle stays deep and dark
    const lick = (x0, y0, L, lean, A, ph, hook) => pts((t) => [x0 + lean * t * t + A * Math.sin(t * Math.PI * 1.6 + ph) * t + hook * t * t * t, y0 - L * t], 22);
    // the low mass across the foot: short broad licks, ox-blood under, cinnabar over (the dais hides most of it)
    const low = []; for (let k = 0; k < 18; k++) { const x0 = R(-230, 230), L = R(110, 220) * (1 - Math.abs(x0) / 520); low.push(lick(x0, -R(0, 20), L, -x0 * R(.05, .2), R(8, 16) * (k % 2 ? 1 : -1), R(0, 6), 0)); }
    // the side bodies: broad tongues rooted at either side, leaning in, the inner ones taller, crossing over the middle
    // (trial 3: straight leaning tongues crossed like spears) each side tongue bends in and then rises, its tip near the middle, so the
    // two sides close over him as one flame's point
    const bend = (x0, y0, L, xt, A, ph) => pts((t) => { const e = t * t * (3 - 2 * t); return [x0 + (xt - x0) * e + A * Math.sin(t * Math.PI * 1.7 + ph) * t * (1 - t) * 2, y0 - L * t]; }, 24);
    const side = []; for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const u = (k + R(.2, .8)) / 6, x0 = s * (100 + 170 * u), L = (640 - 280 * u) * R(.88, 1.06), xt = s * R(10, 60) + s * 90 * u;
      side.push(bend(x0, -R(10, 70), L, xt, R(18, 34) * (k % 2 ? 1 : -1), R(0, 6))); }
    // two or three tongues straight up the middle, tallest, rooted behind his head's height so the heart stays dark
    const mid = []; for (let k = 0; k < 3; k++) mid.push(lick(R(-60, 60), -R(380, 460), R(260, 330), R(-40, 40), R(14, 24) * (k % 2 ? 1 : -1), R(0, 6), R(-20, 20)));
    // the heart behind him, under the tongues: a deep-red wash
    st('wash', 'big', pts((t) => [R(-6, 6), -60 - 500 * t], 10), {w: 260, c: PAINT.redDeep, a: .8, pr: [.5, 1, 1, .9, .6, .2]});
    // each tongue: a dark contour first (ox-blood, wide), then cinnabar narrower inside it, so every tongue is drawn, not a flat sheet
    const all = [...side, ...mid];
    for (const q of low) st('pigment', 'big', q, {w: R(70, 96), c: PAINT.redDeep, a: .92, pr: [.15, .8, 1, .9, .6, .15]});
    for (const q of low) st('pigment', 'big', part(q, 0, .8), {w: R(40, 60), c: PAINT.redHot, a: .9, pr: [.15, .85, 1, .8, .4]});
    for (const q of all) st('pigment', 'big', q, {w: R(54, 72), c: PAINT.redDeep, a: .95, pr: [.1, .7, 1, .95, .75, .45, .2, .03]});
    for (const q of all) st('pigment', 'big', part(q, .02, .96), {w: R(26, 38), c: PAINT[R(0, 1) > .45 ? 'red' : 'redHot'], a: .95, pr: [.1, .75, 1, .85, .6, .35, .12, .02]});
    // dry edges on the flanks
    for (const q of all) for (const d of [-18, 18]) st('chalk', 'drag', part(off(q, d), .2, .85), {w: R(4, 7), c: PAINT[d < 0 ? 'redHot' : 'redDeep'], a: .6, pr: [.2, .8, 1, .6, .2]});
    // (in the game, round 4: the side tongues covered the heart, and the 冕's board and strings framed bright fire) smoke in the
    // heart laid over the tongues where his head and crown sit, so they stand against dark
    for (let k = 0; k < 3; k++) st('wash', 'big', pts((t) => [R(-14, 14) + 10 * Math.sin(t * 4 + k), -230 - 290 * t], 10), {w: R(150, 200), c: PAINT[k ? 'redDeep' : 'inkMid'], a: k ? .5 : .32, pr: [.1, .7, 1, 1, .7, .2]});
    // torn-off licks above the crossing
    for (let k = 0; k < 4; k++) { const x = R(-120, 120), y = -R(680, 780), l = R(50, 90); st('pigment', 'big', lick(x, y, l, R(-20, 20), 8, R(0, 6), 0), {w: R(16, 24), c: PAINT.redHot, a: .9, pr: [.2, 1, .7, .3, .05]}); }
    // the heat low in the foot (behind the dais): cinnabar-hot, orpiment and gold flicks; gold up the side tongues' lower bodies; no white
    for (let k = 0; k < 34; k++) { const x = (R(-1, 1) + R(-1, 1)) * 120, y = -R(0, 110), l = R(35, 95);
      st('pigment', 'big', lick(x, y, l, -x * .1, 5, R(0, 6), 0), {w: R(12, 22), c: PAINT[k % 3 ? 'orpiment' : 'goldHi'], a: R(.7, .9), pr: [.3, 1, .6, .2]}); }
    for (const q of side) st('chalk', 'drag', part(off(q, R(-8, 8)), .05, .5), {w: R(8, 13), c: PAINT.goldHi, a: .7, pr: [.2, .9, .7, .2]});
    for (const q of all) st('chalk', 'drag', part(q, .74, 1), {w: R(5, 8), c: PAINT.goldHi, a: .7, pr: [.3, .9, .5, .1]});
    // ink smoke climbing off the top into the dark: thin wisps in loose bundles, curling as they rise, fading out
    for (let k = 0; k < 5; k++) { const x = R(-160, 160), y = -R(600, 700), dir = R(-1, 1), ph = R(0, 6);
      for (let j = 0; j < 4; j++) { const dx = R(-22, 22), ph2 = ph + R(-.6, .6);
        st('wash', 'big', pts((t) => [x + dx + dir * 110 * t * t + 26 * Math.sin(t * 5 + ph2) * t, y - 280 * t], 16), {w: R(16, 30), c: PAINT[j % 2 ? 'inkMid' : 'inkPale'], a: R(.16, .24), pr: [.1, .5, .9, 1, .8, .5, .2, .05]}); } }
    // sparks flung up
    for (let k = 0; k < 26; k++) { const x = R(-240, 240), y = -R(600, 940), l = R(8, 16), b = R(-.5, .5); st('thick', 'big', pts((t) => [x + l * b * t, y - l * t], 4), {w: R(3, 5.5), c: PAINT[k % 3 ? 'redHot' : 'goldHi'], pr: [.5, 1, .6, .1]}); }
  }, 'duel');
  cell('zash', [-200, -200, 200, 200], '', (st, {R}) => {
    for (let k = 0; k < 40; k++) { const a = R(0, TAU), r0 = R(0, 40), r1 = r0 + R(60, 150); st('chalk', 'drag', [[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1 * .8]], {w: R(18, 34), c: PAINT[k % 3 ? 'inkPale' : 'inkMid'], a: R(.6, .85), pr: [1, .8, .4, .1]}); }
    for (let k = 0; k < 40; k++) { const a = R(0, TAU), r = R(30, 190), x = Math.cos(a) * r, y = Math.sin(a) * r; const l = R(8, 16); st('thick', 'big', [[x, y], [x + R(-3, 3), y - l * .5], [x + R(-4, 4), y - l]], {w: R(3, 5), c: PAINT[k % 3 ? 'vermilion' : 'orpiment'], pr: [.5, 1, .1]}); }
  }, 'duel');
  cell('zember', [-200, -200, 200, 200], '', (st, {R}) => {
    // a drift of embers: short tapered fire flecks rising, a few longer sparks
    for (let k = 0; k < 60; k++) { const x = R(-190, 190), y = R(-190, 190), l = R(9, 18), b = R(-.4, .4); st('thick', 'big', pts((t) => [x + l * b * t + 2 * Math.sin(t * 3 + k), y - l * t], 5), {w: R(3, 5), c: PAINT[k % 4 ? 'vermilion' : 'orpiment'], pr: [.5, 1, .7, .3, .05]}); if (k % 5 === 0) st('chalk', 'drag', [[x, y + 4], [x - l * b * 2, y + 14]], {w: 2.5, c: PAINT.vermilion, a: .5, pr: [.8, .1]}); }
  }, 'duel');
  cell('zyang', [-10, -96, 1210, 96], 'x', (st, {R}) => {
    // yang light as pigment: dry orpiment strokes across the band, lead white at its leading edge, never a soft glow
    for (let k = 0; k < 34; k++) { const d = (R(-1, 1) + R(-1, 1)) * 34, t0 = R(0, .2), t1 = R(.6, 1); st('chalk', 'drag', pts((t) => [1200 * (t0 + (t1 - t0) * t), d], 14), {w: R(9, 18), c: PAINT[k % 3 ? 'orpiment' : 'goldLeaf'], a: R(.75, .95), pr: [.2, .8, 1, .7, .3]}); }
    for (let k = 0; k < 12; k++) { const x = R(900, 1180), y = R(-60, 60); st('chalk', 'drag', [[x, y], [x + R(20, 50), y]], {w: R(5, 9), c: PAINT.leadWhite, a: .9, pr: [.3, 1, .3]}); }
  }, 'duel');

  // ---- 纣王's foxes (the user, 11-29: they keep their paintings' weapons; their blows are drawn in his duel, in his phase's medium)
  //   zsword   妲己's sword cut: a narrow steel crescent, lead white on its edge, a plum fox-fire trail behind it
  //   zfan     胡喜媚's feather fan: a sweep of pheasant feathers fanned along +x, ochre and dull gold barred with ink, malachite eyes
  //   zstring  王贵人's 琵琶 string struck: a taut line along +x shaking, lead white with a gold core, the shake dying out along it
  cell('zsword', [-10, -100, 830, 40], 'x', (st, {R}) => {
    const arc = (k, d = 0) => pts((t) => [800 * t, d - 80 * Math.sin(t * Math.PI) * k], 30);
    for (let k = 0; k < 7; k++) { const d = R(8, 30); st('chalk', 'drag', arc(.95, d), {w: R(4, 8), c: ['#7A3557', '#5E2843'], a: R(.35, .6), pr: [.05, .2, .5, .8, 1, .7, .2]}); }
    st('thick', 'big', arc(1), {w: 14, c: PAINT.inkMid, pr: [.05, .25, .55, .85, 1, 1, .8, .3]}); st('thick', 'big', arc(1, -5), {w: 8, c: PAINT.leadWhite, pr: [0, .3, .8, 1, 1, .6, .2]});
    st('pigment', 'line', arc(1, -9), {w: 2.5, c: PAINT.bluePale, pr: [0, .3, .8, 1, .8, .3]});
  }, 'duel');
  cell('zfan', [-10, -240, 560, 240], 'x', (st, {R}) => {
    // (round 1: flat slats) nine pheasant feathers fanned from the left, each a rachis with dry barbs brushed out both ways (ochre,
    // barred in ink every few), a round malachite eye with an ink pupil at its tip
    const rr = () => R(0, 1);
    for (let k = 0; k < 9; k++) { const a = (k / 8 - .5) * 0.8, L = R(440, 500), ca = Math.cos(a), sa = Math.sin(a), P = (u, o = 0) => [ca * L * u - sa * o, sa * L * u + ca * o];
      // (round 2: spokes) a soft washed vane under the barbs, then the barbs brushed heavier
      st('wash', 'big', pts((u) => P(.08 + .84 * u), 12), {w: 34, c: PAINT[k % 2 ? 'ochre' : 'ochreHi'], a: .55, pr: [.3, .9, 1, 1, .8, .5]});
      for (let u = .1; u < .9; u += .028) { const w = 30 * (1 - u * .45), bar = Math.floor(u / .028) % 5 === 0; for (const s2 of [-1, 1]) st('chalk', 'drag', [P(u), P(u + .035, s2 * w)], {w: R(6, 9), c: bar ? PAINT.ink : PAINT[k % 2 ? 'ochre' : 'ochreHi'], a: bar ? .7 : R(.75, .95), pr: [1, .7, .2]}); }
      st('pigment', 'line', pts((u) => P(.04 + .86 * u), 8), {w: 2.2, c: PAINT.gold, pr: [1, 1, 1, .6]});
      const [ex, ey] = P(.93); fill(st, blob(ex, ey, 13, 11, 12), PAINT.green, {w: 6, R: rr}); fill(st, blob(ex, ey, 5, 4, 8), PAINT.ink, {w: 4, R: rr}); }
  }, 'duel');
  // (the lead, round 2: the shaking string read as a bolt) a 琵琶 string is straight and taut: zline the string itself, zspindle its
  // vibration as a standing wave (a slim lens, nodes at both ends), its height animated by the renderer
  cell('zline', [-10, -16, 1210, 16], 'x', (st, {R}) => {
    st('pigment', 'line', [[0, 0], [1200, 0]], {w: 6, c: PAINT.gold, a: .95, pr: [1, 1]}); st('pigment', 'line', [[0, -1.5], [1200, -1.5]], {w: 2.5, c: PAINT.leadWhite, pr: [1, 1]});
    for (const x of [0, 1200]) st('thick', 'big', [[x, -7], [x, 7]], {w: 7, c: PAINT.ink, pr: [1, 1]});
  }, 'duel');
  cell('zspindle', [-10, -40, 1210, 40], 'x', (st, {R}) => {
    const rr = () => R(0, 1), lens = [...pts((t) => [1200 * t, -30 * Math.sin(Math.PI * t)], 24), ...pts((t) => [1200 * (1 - t), 30 * Math.sin(Math.PI * (1 - t))], 24)];
    fill(st, lens, PAINT.leadWhite, {brush: 'wash', w: 10, a: .45, R: rr});
    for (const s2 of [-1, 1]) st('pigment', 'line', pts((t) => [1200 * t, s2 * 30 * Math.sin(Math.PI * t)], 30), {w: 2.2, c: s2 < 0 ? PAINT.leadWhite : PAINT.gold, a: .85, pr: [.2, .8, 1, 1, .8, .2]});
  }, 'duel');
}
