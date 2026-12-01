// The fire dragons round a painted hood of 九龙神火罩 (2026-12-01; the user: 改进笔刷龙, then 用 A 上线), in the hand of the wonders
// (wonders.cells.mjs): every stroke pressed, swelling and lifted, dry hair where the brush runs out, no glow. Their own sheet, so
// the wonders sheet is not repacked (a repack moves every cell and changes the grain and trim of the ones already in play).
// Baked by `SET=dragons node fx.gen.mjs` into ../baked/dragons.webp + dragons.json. Units are world units.
//   wdrgA_{0,1,2}       a fire dragon's body, tail at x = 0, neck at x = 400 (axis x)
//   wdrgA_head_{0,1}    its head, pivot at the neck, facing +x
export function dragons({cell, PAINT, pts, off, part, strokeAt, spline}) {
  const TAU = Math.PI * 2;

  /* ------------------------------------------------ the fire dragon, improved (2026-12-01; the user: 改进笔刷龙, then 用 A 上线).
     On the page the old body was a wet wash that read as a faint red smear at game size. This keeps the gesture (one S, tail lost in
     hair) and lays the flesh as full pigment that tapers from neck to tail, with a dry-brush edge, gold belly plates, an ink spine hair,
     the hooked flame ridge and four clawed legs: the body's own colour carries it. wdrgA_{0,1,2} (body, tail at x = 0, neck at
     x = 400) and wdrgA_head_{0,1} (pivot at the neck, facing +x). */
  {
    const X = 'A';
    for (let v = 0; v < 3; v++) cell(`wdrg${X}_${v}`, [-110, -150, 430, 140], 'x', (st, {R}) => {
      const L = 420, N = 40, ph = R(0, 6), A = 50 + 8 * v, p = pts(t => [L * t, A * Math.sin(TAU * 1.3 * t + ph) * (.55 + .45 * t)], N);
      const nrm = (k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(N, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
      const at = (t) => Math.min(N, Math.round(t * N)), TAPER = [.04, .14, .3, .5, .68, .82, .93, 1, 1, .97, .93];
      // the flesh: full cinnabar, tapering to the tail; the back deeper; a dry-brush edge on both sides where the brush ran out
      st('pigment', 'big', p, {w: 36, c: PAINT.red, pr: TAPER});
      st('pigment', 'big', part(off(p, -8), .2, 1), {w: 15, c: PAINT.redDeep, pr: [.1, .5, .85, 1, .95, .9]});
      st('chalk', 'drag', part(off(p, -15), .12, 1), {w: 7, c: PAINT.redDeep, a: .95, pr: [.1, .6, .9, 1, .9, .7]});
      st('chalk', 'drag', part(off(p, 14), .15, 1), {w: 6, c: PAINT.redDeep, a: .8, pr: [.1, .6, .9, 1, .8, .5]});
      st('thick', 'dab', part(off(p, 4), .45, .97), {w: 9, c: PAINT.redHot, pr: [.1, .7, 1, .8, .3]});
      // the belly: gold plates, one dab each, smaller toward the tail
      for (let t = .3; t < .96; t += .055) { const k = at(t), q = off(p, 11)[k], n = nrm(k); st('scumble', 'dab', [[q[0] - n[0] * 2, q[1] - n[1] * 2], [q[0] + 5, q[1] + 1]], {w: 4 + 4 * t, c: PAINT.goldHi, a: 1, pr: [1, .6]}) }
      // the spine: dry ink hair, pressed hard at the neck
      st('chalk', 'drag', part(off(p, -18), .1, 1), {w: 5.5, c: PAINT.ink, a: .95, pr: [.1, .5, .8, 1, .9, 1]});
      st('heavy', 'big', part(off(p, -18), .8, 1), {w: 5, c: PAINT.ink, pr: [.2, 1, 1]});
      // the flame ridge: hooked tongues, bigger toward the neck, curling toward the tail
      for (let i = 0, t = .22; t < .98; i++) { const k = at(t), q = off(p, -19)[k], n = nrm(k), d = [p[Math.min(N, k + 1)][0] - p[k][0], p[Math.min(N, k + 1)][1] - p[k][1]], dl = Math.hypot(d[0], d[1]) || 1, fw = [d[0] / dl, d[1] / dl];
        const m = 2 + (i % 2), big = i % 5 === 3 ? 1.7 : 1;
        for (let j = 0; j < m; j++) { const h = (16 + 40 * t) * big * (1 - j * .28) * R(.85, 1.15), b0 = [q[0] - fw[0] * j * 6, q[1] - fw[1] * j * 6], c1 = [b0[0] + n[0] * h * .55 + fw[0] * h * .1, b0[1] + n[1] * h * .55 + fw[1] * h * .1], tip = [b0[0] + n[0] * h - fw[0] * h * .45, b0[1] + n[1] * h - fw[1] * h * .45], hook = [tip[0] - fw[0] * h * .25 - n[0] * h * .12, tip[1] - fw[1] * h * .25 - n[1] * h * .12];
          st('pigment', 'big', spline([b0, c1, tip, hook], 7), {w: (6 + 8 * t) * (1 - j * .2), c: PAINT[j === 1 ? 'redDeep' : i % 3 === 2 && j === 0 ? 'ink' : 'redHot'], pr: [1, .8, .45, .15, .02]}) }
        t += R(.12, .17) }
      // four legs: shoulder, elbow, a spread of three hooked ink claws
      for (const [t, sw] of [[.36, -1], [.52, 1], [.74, -1], [.88, 1]]) { const k = at(t), q = off(p, 12)[k], n = nrm(k), e = [q[0] - n[0] * 26 + sw * 12, q[1] - n[1] * 26 + 6], f = [e[0] + 22, e[1] + 16 * sw * .5 + 14];
        st('pigment', 'big', spline([q, e, f], 8), {w: 12, c: PAINT.red, pr: [1, .8, .55, .35]}); st('pigment', 'line', spline([q, e, f], 8), {w: 1.6, c: PAINT.ink, pr: [.5, 1, .5]});
        for (let c = 0; c < 3; c++) { const a = -.7 + c * .55; st('heavy', 'big', spline([f, [f[0] + Math.cos(a) * 12, f[1] + Math.sin(a) * 8 + 3], [f[0] + Math.cos(a) * 15 + 2, f[1] + Math.sin(a) * 8 + 12]], 5), {w: 3.6, c: PAINT.ink, pr: [1, .7, .15]}) } }
      // the tail lost: dry strands running past the end of the stroke
      for (let h = 0; h < 4; h++) st('chalk', 'drag', spline([p[2], [-30, p[0][1] + R(-20, 20)], [-100, p[0][1] + R(-50, 50)]], 6), {w: 7 - h * 1.3, c: PAINT[h % 2 ? 'redDeep' : 'ink'], a: .75, pr: [.9, .6, .3, .05]});
    }, 'dragons');
    for (let v = 0; v < 2; v++) cell(`wdrg${X}_head_${v}`, [-90, -140, 230, 80], 'x', (st, {R}) => {
      const k = 2.3, S = (q) => q.map(([x, y]) => [x * k, y * k]);
      // the mane: hooked flame tufts streaming back off the skull, more ink than before so it reads as hair, not smoke
      for (let i = 0; i < 7; i++) { const y0 = -22 + i * 5, x0 = 20 - i * 2, L = R(20, 32) * (1 - Math.abs(i - 2) * .08), lift = R(5, 12);
        const q = S(spline([[x0, y0], [x0 - L * .45, y0 - lift], [x0 - L, y0 - lift * .4 + R(-4, 4)], [x0 - L * .86, y0 - lift * .4 - 7]], 8));
        st('pigment', 'big', q, {w: R(4.5, 6.5) * k, c: PAINT[i % 3 === 1 ? 'ink' : i % 2 ? 'redDeep' : 'red'], pr: [1, .8, .5, .2, .03]}) }
      // the skull and upper jaw in full pigment (the old head laid it as a wet wash), the snout turned up
      st('pigment', 'big', S([[-2, -1], [20, -6], [42, -9], [56, -10], [64, -15]]), {w: 19 * k, c: PAINT.red, pr: [1, 1, .9, .62, .36, .16]});
      st('pigment', 'big', S([[4, -6], [26, -11], [44, -13]]), {w: 8 * k, c: PAINT.redDeep, pr: [.6, 1, .8, .3]});
      st('thick', 'dab', S([[58, -13], [63, -16]]), {w: 7 * k, c: PAINT.redDeep, pr: [1, .6]});
      st('pigment', 'big', S([[8, 7], [28, 10], [46, 15], [56, 22]]), {w: 9 * k, c: PAINT.redDeep, pr: [1, .85, .55, .2]});                 // the lower jaw, open
      st('heavy', 'line', S([[-2, -10], [20, -16], [40, -19], [56, -16], [64, -19]]), {w: 2.6 * k, c: PAINT.ink, pr: [.5, 1, .9, .6, .3]});
      st('heavy', 'dab', S([[30, -19], [44, -19]]), {w: 5.5 * k, c: PAINT.ink, pr: [.6, 1, .4]});                                           // the brow
      st('thick', 'dab', S([[37, -11], [43, -11]]), {w: 9 * k, c: PAINT.white, pr: [1, 1]}); st('heavy', 'dab', S([[40, -11], [42, -11]]), {w: 4 * k, c: PAINT.ink, pr: [1, 1]});
      for (const x of [40, 47, 54]) st('scumble', 'dab', S([[x, 2], [x + 1, 7]]), {w: 2.6 * k, c: PAINT.white, a: 1, pr: [1, .3]});          // teeth: paper
      for (const [y0, len, w] of [[-20, .7, 6.5], [-16, .55, 5]]) { const horn = S(spline([[30, y0], [14, y0 - 16 * len], [0, y0 - 26 * len], [-14, y0 - 28 * len]], 8));
        st('pigment', 'big', horn, {w: w * k, c: PAINT.goldHi, pr: [1, .9, .65, .35, .08]}); st('heavy', 'line', off(horn, -w * k * .45), {w: 1.8 * k, c: PAINT.ink, pr: [1, .9, .6, .2]}) }   // horns in gold, so the head reads against the red body
      st('pigment', 'line', S(spline([[62, -8], [80, -16], [92, -34], [84, -52], [70, -56]], 10)), {w: 2 * k, c: PAINT.goldHi, pr: [.4, 1, .9, .6, .3, .1]});   // whiskers
      st('pigment', 'line', S(spline([[56, 12], [74, 22], [90, 20], [98, 8]], 10)), {w: 1.8 * k, c: PAINT.goldHi, pr: [.4, 1, .7, .3, .1]});
      st('pigment', 'dab', S(spline([[60, 2], [76, 0], [90, 6], [96, 0]], 6)), {w: 6 * k, c: PAINT.redHot, pr: [.6, 1, .5, .08]});           // breath
    }, 'dragons');
  }
}
