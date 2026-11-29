// 袁洪's duel: his set in the duel's sheet (render-spike, 2026-11-29; yuanhong-fx-plan.md, the rules' "袁洪: final" in
// duel-events.md). duel.js keeps the zones, the duck and the helpers and hands his parts here, as it does 孔宣's.
// His three arenas go from wash to colour and the brush follows: 梅山 dark dry ink with lead white, 八九玄功 lead white on a
// cold dark disc, 山河社稷图 blue-green and gold on tan silk (scenes keeps blue-green and gold off that disc).
// Warnings: waiting ones are faint edges only; the lit one has ink, a heavy gold-leaf line and a lead-white inner edge (the lead:
// found in 0.3 s among sixteen allies); its fill is a faint preview of its own strike, growing from him. No grey wash anywhere.
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (t) => 1 - (1 - clamp(t)) ** 3, smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const FILL = { ironStaff: 'yiron', apeShadows: 'yiron', whiteQi: 'yqi' };
const WARM_CELLS = ['yrimS', 'yedgeS', 'ywind_1', 'yrim', 'yrimL', 'yrimW', 'yedge', 'yedgeL', 'yedgeW', 'yiron', 'yironG', 'yqi', 'ywind_0', 'ywindw_0', 'ywindw_1', 'ystone', 'ydust', 'ychip', 'ycrack', 'yriver', 'yfoam', 'yroll', 'ylip', 'yrope', 'yknife', 'ygourd', 'ypeach', 'yhill', 'dband_0', 'klight_0', 'whalo_gold', 'dveil'];

export function createYuanhong(h) {
  const { D, cell, laneOf, alongLane, ringOf, veil } = h;
  // scenes' unrolling edge, handed in each frame (fx.setUnroll); without it, the same clock mirrored from the arena event
  let edge = null;
  let stone = null, wind = null, back = null, unrollAt = -9, warmCells = false, peach = null, peachEnd = null, chest0 = null; const apes = new Map(), hills = new Map();

  function onEvent(e, now) { const t = e.type;
    if (t === 'duelBegin' && e.kind === 'yuanhong') { warmCells = true; return; }
    if (t === 'warn' && e.kind === 'apeShadows') { apes.set(e.order || 0, { who: e.who || '', fromX: e.fromX, fromY: e.fromY, at: now }); return; }
    if (t === 'transform') { const f = h.boss(), x = e.x ?? (f ? f.x : 0), y = e.y ?? (f ? f.y : 0);
      if (e.form === 'stone') stone = { at: now, x, y, time: e.time || 3, rel: -9 };
      else if (e.form === null || e.form === undefined) { if (stone) { stone.rel = now; stone.rx = x; stone.ry = y; } }
      else if (e.form === 'wind') wind = { at: now, x, y };
      else if (e.form === 'back') back = { at: now, x, y };
      return; }
    if (t === 'arena' && (e.scene === 'yuanhong:2' || (e.phase === 2 && h.kind() === 'yuanhong'))) { unrollAt = now; return; }
    // his fall outranks a form in progress: the stone's cracks and dust, the wind, go within 0.3 s (the lead's joint look: he fell
    // while a stone and its cracks filled the silk under his end)
    if (t === 'duelFall') { if (stone) stone.gone = now; wind = back = null; peach = null; return; }
    if (t === 'peach') { peach = { x: e.x, y: e.y, time: e.time || 8, at: now }; peachEnd = null; return; }
    if (t === 'peachTaken' || t === 'peachGone') { peachEnd = { by: t === 'peachGone' ? 'gone' : e.by, x: e.x, y: e.y, at: now }; peach = null; return; }
  }
  function reset() { edge = null; edgeSeen = false; stone = wind = back = peach = peachEnd = chest0 = null; unrollAt = -9; apes.clear(); hills.clear(); }

  // ---------------------------------------------------------------- warnings
  // each phase's medium for a warning edge (the lead's joint look: a pattern that comes in more than one phase takes the phase's
  // medium): 梅山 ink with gold and lead white when lit; 八九玄功 lead white with gold; 山河社稷图 gold line on a thin azurite wash
  const edgeOf = (lit, wide) => { const ph = h.phase(); if (ph === 2) return wide ? 'yrimS' : 'yedgeS'; if (ph === 1) return wide ? (lit ? 'yrimW' : 'yrim') : 'yedgeW'; return wide ? (lit ? 'yrimL' : 'yrim') : (lit ? 'yedgeL' : 'yedge'); };
  // the wind: lead white on the dark disc, ink on the light grounds
  const windOf = (j) => (h.phase() === 1 ? `ywindw_${j & 1}` : `ywind_${j & 1}`);
  const apeOf = (o) => (o.pat === 'apeShadows' ? apes.get(o.order || 0) : null);
  // the lit one also has light running along it (a stretch of its own edge screened, sliding from him outward): motion is what
  // the eye finds first among sixteen allies (round 4, in the game)
  // a lane wider than 110 (whiteQi's rows, 200) has its two borders drawn as single-sided rims at a fixed width, so its lines keep
  // the weight of a 90-wide lane's
  function rims(c, V, l, n, a) { const C = cell(n); if (!C) return; const z = V.z, k = (90 / 144) * z, nx = -Math.sin(l.rot), ny = Math.cos(l.rot), hw = l.ws / 2;
    for (const s2 of [-1, 1]) D(c, n, l.X0 + nx * hw * s2, l.Y0 + ny * hw * s2, l.rot, l.Ls / C[7], -s2 * k, a); }
  function edgeLane(c, V, l, lit, a = 1, wide = false) { const ph = h.phase();
    if (wide) { const n = edgeOf(lit, true); rims(c, V, l, n, (lit ? 0.95 : 0.3) * a); if (!lit) return;
      const u = (h.now() * 1.4) % 1; c.globalCompositeOperation = 'screen'; const C = cell(n), z = V.z, k = (90 / 144) * z, nx = -Math.sin(l.rot), ny = Math.cos(l.rot), hw = l.ws / 2;
      if (C) for (const s2 of [-1, 1]) D(c, n, l.X0 + nx * hw * s2, l.Y0 + ny * hw * s2, l.rot, l.Ls / C[7], -s2 * k, 0.7, Math.max(0, u - 0.18), u); c.globalCompositeOperation = 'source-over'; return; }
    const n = edgeOf(lit, false); h.laneT(c, V, n, l, (lit ? 0.95 : 0.3) * a); if (!lit) return;
    const u = (h.now() * 1.4) % 1; c.globalCompositeOperation = 'screen'; alongLane(c, n, { ...l, X0: l.X0, Y0: l.Y0 }, 0.7, 144, Math.max(0, u - 0.18), u); c.globalCompositeOperation = 'source-over'; }
  function warn(c, V, o, firstLeft) { const z = V.z, now = h.now(), lit = o.left <= (firstLeft.get(o.pat) ?? 0) + 0.3, soon = clamp(1 - o.left / 1.2), pulse = lit ? 0.85 + 0.15 * Math.sin(now * TAU * (o.left < 0.4 ? 7 : 2.5)) : 1;
    if (o.kind === 'hill') { hillDraw(c, V, o); return; }
    if (o.shape === 'lane') { const l = laneOf(o, V);
      // the scroll: its own gold banks are the warning
      if (o.pat === 'riversRun') { alongLane(c, 'yriver', l, lit ? (0.45 + 0.2 * soon) * pulse : 0.06); return; }
      edgeLane(c, V, l, lit, pulse, (o.w || 80) > 110); if (!lit) return;
      const ap = apeOf(o), f = ap && ap.who === 'ape' ? 'yironG' : FILL[o.pat] || 'yiron', p = clamp(o.p);
      if (p > 0.02) { const lp = { ...l, Ls: l.Ls * p }; alongLane(c, f, lp, f === 'yqi' ? 0.45 : 0.22, 144, 0, p); }
      return; }
    if (o.shape === 'ring') { const w = (o.r || 232) - (o.r0 || 0), rm = ((o.r || 232) + (o.r0 || 0)) / 2, ph = h.phase();
      h.ringT(c, V, edgeOf(lit, false), o.x, o.y, rm, w, (lit ? 0.92 : 0.32) * pulse, null, 0, 30);
      if (lit) ringOf(c, V, 'yiron', o.x, o.y, rm, w * 0.7, 0.18 * (0.5 + 0.5 * o.p), null, 0, 30); return; }
    // circles: clearWind's round the hero (phase 1), mountainsRise's on the scroll (phase 2)
    const r = o.r || 70;
    if (o.pat === 'mountainsRise') { ringOf(c, V, 'yriver', o.x, o.y, r, 34, lit ? 0.55 * pulse : 0.2, null, 0, 20);
      // the hill to come, in ink only
      if (lit) { const X = V.sx(o.x), Y = V.sy(o.y), k = (r * 2.4 * z) / 290; D(c, 'yhillL', X, Y, 0, k, k, 0.3 * o.p * veil(V, X, Y)); } return; }
    // (round 4: 40-wide rings came out as hairlines) the ring as wide as a lane, and on the dark disc the wind turning inside it
    h.ringT(c, V, edgeOf(lit, false), o.x, o.y, r, 64, (lit ? 0.95 : 0.3) * pulse, null, 0, 22);
    if (lit && o.pat === 'clearWind') for (let j = 0; j < 2; j++) ringOf(c, V, windOf(j), o.x, o.y, r * (0.62 - j * 0.2) * (1 - 0.3 * o.p), 50, 0.7, (now * (j ? -3 : 3)) % TAU, 1.0, 12); }

  // a hill of the 山河社稷图 standing for its life: rising out of the silk, its foot ringed with the hurting edge (fire's band, faint),
  // a pulse at each of its strikes (every 0.5 s); thin wherever the hero is behind or inside it
  function hillDraw(c, V, o) { const z = V.z, X = V.sx(o.x), Y = V.sy(o.y), r = o.r || 60, k = (r * 2.6 * z) / 290, age = o.p > 0 && o.p < 1 ? (o.left * o.p) / (1 - o.p) : 0, rise = ease(age / 0.4);
    const H = V.hero, near = H && Math.abs(H[0] - X) < r * 1.4 * z && H[1] < Y + 20 * z && H[1] > Y - 260 * k ? 0.35 : 1;
    // (the lead, round 5: not an icon popping up) painted in: the ink contour and texture first, as a wet brush lays them, then the
    // colour filling in over 0.45 s; it stands at its full height from the first stroke
    const beat = 1 - clamp(((age % 0.5) / 0.5) * 3); ringOf(c, V, 'dband_0', o.x, o.y, r * 1.05, 22, (0.35 + 0.25 * beat) * clamp(age / 0.3), null, 0, 18);
    const v = near * veil(V, X, Y - 100 * k); D(c, 'yhill', X, Y, 0, k, k, 0.95 * v * clamp((age - 0.12) / 0.45)); D(c, 'yhillL', X, Y, 0, k, k, v * clamp(age / 0.2) * (1 - 0.6 * clamp((age - 0.5) / 0.4))); }

  // ---------------------------------------------------------------- strikes
  const LIFE = { riversRun: 0.9, whiteQi: 0.8, clearWind: 0.6, mountainsRise: 0.5 };
  const lifeOf = (o) => (o.kind === 'hill' ? 0.5 : LIFE[o.pat] || 0.7);
  function land(c, V, o, t, layer) { if (layer !== 'ground') return; const z = V.z, life = lifeOf(o), q = t / life, a = 1 - clamp((q - 0.55) / 0.45);
    // the colour goes back into the silk, then the ink
    if (o.kind === 'hill') { const X = V.sx(o.x), Y = V.sy(o.y), k = ((o.r || 60) * 2.6 * z) / 290; D(c, 'yhill', X, Y, 0, k, k, 0.9 * (1 - clamp(q * 1.6)) * veil(V, X, Y)); D(c, 'yhillL', X, Y, 0, k, k, 0.5 * (1 - q) * veil(V, X, Y)); return; }
    if (o.shape === 'lane') { const l = laneOf(o, V);
      // (the lead, round 5: solid bars) the flood's head strong (its last fifth and the foam), the body behind it thinning to a wash
      if (o.pat === 'riversRun') { const u = ease(t / 0.45), hb = Math.max(0, u - 0.2), body = { ...l, Ls: l.Ls * hb }, head = { ...l, Ls: l.Ls * u };
        if (hb > 0) alongLane(c, 'yriver', body, 0.42 * a, 144, 0, hb); alongLane(c, 'yriver', head, 0.95 * a, 144, hb, u);
        const C = cell('yfoam'); if (C && u < 1) { const ex = l.X0 + (l.X1 - l.X0) * u, ey = l.Y0 + (l.Y1 - l.Y0) * u, fw = 300 * z; D(c, 'yfoam', ex - Math.cos(l.rot) * fw * 0.85, ey - Math.sin(l.rot) * fw * 0.85, l.rot, fw / C[7], l.ws / 144, a); } return; }
      if (o.pat === 'whiteQi') { alongLane(c, 'yqi', l, a); c.globalCompositeOperation = 'screen'; alongLane(c, 'yqi', l, 0.35 * a); c.globalCompositeOperation = 'source-over'; return; }
      const ap = apeOf(o), n = ap && ap.who === 'ape' ? 'yironG' : 'yiron', u = ease(t / 0.12), sl = { ...l, Ls: l.Ls * u }; alongLane(c, n, sl, a, 144, 0, u);
      if (t < 0.5) { const X = l.X1, Y = l.Y1, k = 0.7 * z; D(c, 'ydust', X, Y, 0, k, k * V.KY, 0.6 * (1 - t / 0.5) * veil(V, X, Y)); } return; }
    if (o.shape === 'ring') { const w = (o.r || 232) - (o.r0 || 0), rm = ((o.r || 232) + (o.r0 || 0)) / 2, sweep = ease(t / 0.18);
      ringOf(c, V, 'yiron', o.x, o.y, rm, w * 0.8, a, sweep * Math.PI, TAU * (1 - sweep), 30); return; }
    const X = V.sx(o.x), Y = V.sy(o.y), r = o.r || 70;
    if (o.pat === 'clearWind') { for (let j = 0; j < 4; j++) ringOf(c, V, windOf(j), o.x, o.y, r * (1.1 - j * 0.22) * (1 - 0.4 * q), 44, a, (t * 9 + j) % TAU, 1.0, 12); return; }
    if (o.pat === 'mountainsRise') { const k = (r * 2.2 * z) / 400; D(c, 'ydust', X, Y, 0, k, k * V.KY, 0.5 * a); return; }
    // staffBlows: the staff brought down on the ring: an iron ring struck into the ground, its dust thrown out
    if (o.pat === 'staffBlows') { const sw = ease(t / 0.1); ringOf(c, V, 'yiron', o.x, o.y, r * 0.85, 60, a, Math.PI * sw, TAU * (1 - sw), 20); const k = (r * 2.4 * z) / 400; D(c, 'ydust', X, Y, 0, k, k * V.KY, 0.7 * a); return; }
    { const k = (r * 2 * z) / 400; D(c, 'ystone', X, Y, 0, k, k * V.KY, a); } }

  // ---------------------------------------------------------------- his forms, the peach, the unrolling (ground)
  function groundDraw(c, V) { const z = V.z, now = h.now();
    if (warmCells) { warmCells = false; for (const op of ['source-over', 'screen']) { c.globalCompositeOperation = op; for (const n of WARM_CELLS) D(c, n, 1, 1, 0, 0.02, 0.02, 0.005); } c.globalCompositeOperation = 'source-over'; }
    // the stone: a struck-rock burst where he stands, cracks running out across the ground from him, dust that hangs; while it holds,
    // a dry ring at his feet; then the release as its own beat: chips thrown out, white dust
    if (stone && stone.gone && now - stone.gone > 0.3) stone = null;
    if (stone) { const t = now - stone.at, X = V.sx(stone.x), Y = V.sy(stone.y), held = stone.rel < 0 ? t < stone.time + 0.5 : now - stone.rel < 0, sg = stone.gone ? 1 - clamp((now - stone.gone) / 0.3) : 1;
      if (t < 1.6) { const k = (1.1 + 0.8 * ease(t / 0.15)) * z, a = 1 - clamp((t - 0.9) / 0.7); D(c, 'ystone', X, Y, stone.x % 3, k, k * V.KY, sg * a * veil(V, X, Y)); }
      const crackA = (stone.rel < 0 && t > stone.time + 1.5 ? 1 - clamp((t - stone.time - 1.5) / 0.6) : 1) * sg * (stone.rel > 0 ? 1 - clamp((now - stone.rel - 0.6) / 0.6) : 1); if (crackA > 0) for (let k = 0; k < 5; k++) { const b = k * 1.31 + (stone.x % 1), C = cell('ycrack'), L = (320 + 90 * (k % 3)) * z * ease(t / 0.3);
        if (C && L > 2) D(c, 'ycrack', X, Y, Math.atan2(Math.sin(b) * V.KY, Math.cos(b)), L / C[7], 0.8 * z, 0.95 * crackA, 0, 1); }
      if (t < 3.2) { const k = 1.3 * z, a = 0.7 * clamp(t / 0.3) * (1 - clamp((t - 1.8) / 1.4)); D(c, 'ydust', X, Y - 30 * z * clamp(t / 3), t * 0.05, k, k * V.KY, sg * a * veil(V, X, Y)); }
      if (held && stone.rel < 0) ringOf(c, V, edgeOf(false, false), stone.x, stone.y, 120, 30, 0.4 * sg, null, 0, 16);
      if (stone.rel > 0) { const tr = now - stone.rel, Xr = V.sx(stone.rx), Yr = V.sy(stone.ry); if (tr < 0.9) { const k = (1.0 + 1.1 * ease(tr / 0.25)) * z, a = 1 - clamp((tr - 0.4) / 0.5); D(c, 'ychip', Xr, Yr - 40 * z, tr, k, k * V.KY, a * veil(V, Xr, Yr)); D(c, 'ydust', Xr, Yr, 0, k * 1.1, k * 0.8 * V.KY, 0.6 * a); } else if (tr > 1.4) stone = null; } }
    // the peach on the silk: the fruit standing in a malachite ring that empties as its time runs
    if (peach) { const t = now - peach.at, X = V.sx(peach.x), Y = V.sy(peach.y), left = clamp(1 - t / peach.time), bob = Math.sin(now * 3) * 3 * z;
      ringOf(c, V, 'klight_0', peach.x, peach.y, 58, 22, 0.85, -Math.PI / 2 + Math.PI * left, TAU * (1 - left), 24);
      D(c, 'ypeach', X, Y - 30 * z + bob, 0, 0.9 * z, 0.9 * z, Math.min(1, t / 0.3)); } }

  // the unrolling into the 山河社稷图 (scenes draws the ground behind a vertical edge sweeping right to left over 1.6 s, from the
  // arena event; this mirrors that clock): at the edge the roller (轴), the silk's curled lip, its shadow on the ground, a little dust
  function unrollDraw(c, V) { const t = h.now() - unrollAt, W = c.canvas.width, H = c.canvas.height, z = V.z; let x, a;
    if (edge) { x = edge.x; a = 1 - clamp((edge.u - 0.97) / 0.03); } else { if (edgeSeen || t < 0 || t > 1.75) return; x = W * (1 - smooth(t / 1.6)); a = 1 - clamp((t - 1.6) / 0.15); }
    const R = cell('yroll'), L = cell('ylip'); if (!R || !L) return; const ky = (H - 40) / 1080, kx = Math.max(1.3, 1.5 * z);
    const sh = cell('dveil'); if (sh) D(c, 'dveil', x - 70 * kx, 0, Math.PI / 2, H / sh[7], 1.4 * kx, 0.45 * a);
    D(c, 'ylip', x + 52 * kx, H - 30, 0, kx, ky, a); D(c, 'yroll', x, H - 30, 0, kx, ky, a);
    for (let j = 0; j < 3; j++) { const Y = H * (0.55 + 0.17 * j), k = 0.5 * z; D(c, `wdust_${j & 1}`, x + 20 * kx, Y, 0, -k, k * 0.7, 0.4 * a * Math.abs(Math.sin(t * 9 + j))); } }

  // ---------------------------------------------------------------- over the figures: the wind, the peach taken
  function overDraw(c, V) { const z = V.z, now = h.now();
    // he is gone on a clear wind: white gusts thrown off from where he stood, round and away; he comes back on a closing swirl
    if (wind) { const t = now - wind.at, X = V.sx(wind.x), Y = V.sy(wind.y); if (t > 0.8) wind = null; else { const a = 1 - clamp((t - 0.35) / 0.45);
      for (let j = 0; j < 5; j++) { const b = j * 1.26 + t * 2.5, L = (160 + 380 * ease(t / 0.5)) * z, C = cell(windOf(j)); if (C) D(c, windOf(j), X + Math.cos(b) * 40 * z, Y - 80 * z + Math.sin(b) * 20 * z, b, L / C[7], 0.9 * z, a * veil(V, X, Y)); } } }
    if (back) { const t = now - back.at; if (t > 0.6) back = null; else { const q = t / 0.6, a = 1 - q; for (let j = 0; j < 4; j++) ringOf(c, V, windOf(j), back.x, back.y, (160 - 120 * ease(q)) * (1 - j * 0.15), 50, a, (-t * 8 + j) % TAU, 1.0, 12); } }
    // the peach taken: by the hero, a gold flash and the fruit lifting off to him; by him, an ink puff (a taunt); gone, it fades
    if (peachEnd) { const t = now - peachEnd.at, X = V.sx(peachEnd.x), Y = V.sy(peachEnd.y) - 30 * z; if (t > 0.8) peachEnd = null;
      else if (peachEnd.by === 'hero') { const H = V.hero || [X, Y], q = ease(t / 0.5); c.globalCompositeOperation = 'screen'; D(c, 'whalo_gold', X, Y, 0, (0.6 + 0.6 * q) * z, (0.6 + 0.6 * q) * z, 0.9 * (1 - q)); c.globalCompositeOperation = 'source-over';
        D(c, 'ypeach', X + (H[0] - X) * q, Y + (H[1] - 60 * z - Y) * q, 0, 0.9 * z * (1 - 0.6 * q), 0.9 * z * (1 - 0.6 * q), 1 - q); }
      else if (peachEnd.by === 'gone') D(c, 'ypeach', X, Y, 0, 0.9 * z, 0.9 * z, 1 - t / 0.8);
      else { const k = (0.5 + 0.6 * ease(t / 0.3)) * z; D(c, 'ydust', X, Y, 0, k, k, 0.8 * (1 - t / 0.8)); D(c, 'ystone', X, Y + 20 * z, 0, k * 0.5, k * 0.5 * V.KY, 0.5 * (1 - t / 0.8)); } } }

  // ---------------------------------------------------------------- the beats: at the begin and each phase, a ring of his medium out to the bound
  // (phase 2's beat is the unrolling: no ring there)
  function beat(c, V, t, bx, by, r) { if (t < 0 || t > 1.4 || h.phase() === 2) return; const q = ease(t / 1.1), ph = h.phase(), n = ph === 2 ? 'yriver' : ph === 1 ? 'yedgeW' : 'yedgeL';
    ringOf(c, V, n, bx, by, 80 + (r - 80) * q, ph === 2 ? 60 : 40, 0.9 * (1 - q), null, 0, 36); }

  // ---------------------------------------------------------------- his end: bound, then beheaded (duelFall how 'bound', 3 s held)
  // 0 to 1.2 s the 缚妖索 thrown round him and drawn tight at three heights (following his chest point, as 孔宣's cords do);
  // 1.2 s 陆压's gourd above him, its mouth opening with light; 1.8 to 2.0 s the flying knife, one crescent across him at the chest;
  // then a burst of ink rising from where he was, thinning into white mist (figures-key lets his figure go). No blood.
  function fall(c, V, layer, t, x, y) { if (t < 0 || t > 3.4) return; const z = V.z, X = V.sx(x), Y = V.sy(y), out = 1 - clamp((t - 2.7) / 0.5);
    const G = h.G(), dc = G && G.campaign && G.campaign.duel && G.campaign.duel.chestAt, fb = h.boss(); const ch = dc || (fb && fb.chestAt) || null; if (t < 0.05 || !chest0) chest0 = ch ? [ch[0], ch[1]] : [x, y - 150];
    const cx = ch ? ch[0] : chest0[0], cy = ch ? ch[1] : chest0[1], body = Math.max(120, (y - cy) * 1.7), s = body / 255;
    if (layer === 'ground') { const close = ease(clamp((t - 0.2) / 1.0)); ringOf(c, V, 'dedge0', x, y, 240 - 120 * close, 40, 0.7 * clamp(t / 0.3) * out, null, 0, 30);
      if (t > 2.0) { const q = (t - 2.0) / 1.0, k = (1 + 0.8 * q) * z; D(c, 'ydust', X, Y, 0, k, k * V.KY, 0.6 * (1 - clamp(q))); } return; }
    // the rope: three bands of twisted gold closing round him, top to bottom one after another, held tight until the knife
    // (round 4: they came out small and thin) as wide as his body at the start, a thick rope
    // (with figures-key, 2026-11-29: his figure goes into the ink 1.95 to 2.03 s, the flash at 1.93 s) the ropes go with him
    const ropeA = t < 1.95 ? 1 : 1 - clamp((t - 1.95) / 0.2);
    for (let k = 0; k < 3; k++) { const tk = t - k * 0.12, close = ease(clamp(tk / 0.8)); if (tk < 0 || ropeA <= 0) continue; const R = (240 - 110 * close) * s * (1 - k * 0.1), Yk = cy + (k - 1) * 0.3 * body;
      // (the lead, round 7: fainter than before at 0.6 s) laid twice and once more screened, unveiled near the hero (he is the one
      // bound, not the hero): the first thing of the end, what the stamp 缚 means
      const Vk = { ...V, sy: (yy) => V.sy(Yk) + (V.sy(yy) - V.sy(cy)) }, ra = ropeA * clamp(tk / 0.12), Vr = { ...Vk, hero: null };
      ringOf(c, Vr, 'yrope', cx, cy, R, 70 * s, ra, null, 0, 26); ringOf(c, Vr, 'yrope', cx, cy, R, 54 * s, ra, null, 0, 26);
      c.globalCompositeOperation = 'screen'; ringOf(c, Vr, 'yrope', cx, cy, R, 70 * s, 0.45 * ra, null, 0, 26); c.globalCompositeOperation = 'source-over'; }
    // a flash of gold as they are thrown round him
    if (t > 0.1 && t < 0.7) { const q = (t - 0.1) / 0.6, k = (1.4 - 0.5 * q) * z * s; c.globalCompositeOperation = 'screen'; D(c, 'whalo_gold', V.sx(cx), V.sy(cy), 0, k, k, 0.7 * (1 - q)); c.globalCompositeOperation = 'source-over'; }
    // the gourd above him to one side, on the screen below the bar; (the lead, round 5: the book: the gourd's light pins him, then
    // the knife turns) its light comes first: from 1.3 s a beam of white-gold from its mouth onto his chest, holding him, the
    // chest lit; the knife follows down that beam at 1.8 s, a crescent no longer than the beam, a flash where it passes
    const CX = V.sx(cx), CY = V.sy(cy), W = c.canvas.width, H = c.canvas.height;
    // (the lead's joint look: he fell at the top of the arena and the gourd went under the HUD) above him to the side away from the
    // build panel's halo (top left), never above a third of the view (the boss bar), kept inside the view
    const side = CX - 220 * z < W * 0.32 ? 1 : -1, gx = Math.max(W * 0.3, Math.min(W * 0.92, CX + side * 220 * z)), gy = Math.max(Math.max(H * 0.36, h.top(c) + H * 0.12), CY - (0.6 * body + 40) * z), mx = gx + 30 * z, my = gy - 50 * z;
    if (t > 0.9 && t < 2.6) { const a = clamp((t - 0.9) / 0.3) * (1 - clamp((t - 2.2) / 0.4)); D(c, 'ygourd', gx, gy + 80 * z, Math.sin(t * 3) * 0.06 - 0.3, 1.25 * z, 1.25 * z, a);
      c.globalCompositeOperation = 'screen'; D(c, 'whalo_gold', mx, my, 0, 0.7 * z, 0.7 * z, a * (0.6 + 0.4 * Math.sin(t * 9))); c.globalCompositeOperation = 'source-over'; }
    if (t > 1.3 && t < 2.3) { const a = clamp((t - 1.3) / 0.2) * (1 - clamp((t - 2.0) / 0.3)), P = cell('dpillar'), L = Math.hypot(mx - CX, my - CY), rot = Math.atan2(my - CY, mx - CX) + Math.PI / 2;
      c.globalCompositeOperation = 'screen'; if (P) D(c, 'dpillar', CX, CY, rot, 0.55 * z, (L / 540) * ease((t - 1.3) / 0.25), 0.85 * a);
      const k = (0.55 + 0.1 * Math.sin(t * 14)) * z; D(c, 'whalo_gold', CX, CY, 0, k, k, 0.9 * a); c.globalCompositeOperation = 'source-over'; }
    if (t > 1.8 && t < 2.3) { const q = ease((t - 1.8) / 0.16), C = cell('yknife'), X1 = CX + 150 * z, Y1 = CY + 30 * z, L = Math.hypot(X1 - mx, Y1 - my), rot = Math.atan2(Y1 - my, X1 - mx), a = 1 - clamp((t - 2.02) / 0.25);
      if (C) D(c, 'yknife', mx, my, rot, (L * q) / C[7], 1.0 * z, a, 0, q);
      if (t > 1.93) { const k = (0.8 + 1.0 * ease((t - 1.93) / 0.2)) * z; c.globalCompositeOperation = 'screen'; D(c, 'whalo_gold', CX, CY, 0, k, k, (1 - clamp((t - 1.93) / 0.35))); c.globalCompositeOperation = 'source-over'; } }
    // ink rising from where he was, thinning into white mist (round 4: too faint): a dark burst first, then the pale dust going up
    if (t > 1.95) { const q = clamp((t - 1.95) / 1.25); D(c, 'ystone', CX, CY - 160 * z * q, 0, (1.2 + 0.6 * q) * z * s, (1.2 + 0.6 * q) * z * s, 0.9 * (1 - clamp(q * 1.6)));
      for (let j = 0; j < 3; j++) { const k = (1.1 + 0.7 * q + j * 0.2) * z * s; D(c, 'ydust', CX + (j - 1) * 70 * z, CY - (j * 70 + 300 * q) * z, j, k, k, 0.95 * (1 - q) * out); } } }

  // the stone's release and the knife are his set pieces: the field gives way for them
  // while the scroll unrolls, its effects are drawn only right of the edge (the lead: nothing of its palette left of the roller):
  // duel.js scissors to this x around all of 袁洪's draws, then draws the roller unclipped
  const cropX = (c) => { if (edge) return edge.x; const t = h.now() - unrollAt; return t >= 0 && t < 1.6 && !edgeSeen ? c.canvas.width * (1 - smooth(t / 1.6)) : null; };
  let edgeSeen = false; const setUnroll = (u) => { edge = u && typeof u.x === 'number' ? u : null; if (edge) edgeSeen = true; };
  // the bound's medium: phase 2's river only once the scroll has unrolled past it
  // (cropped at the edge while it unrolls)
  const boundCell = (ph) => (ph === 2 ? 'yriver' : ph === 1 ? 'yedgeW' : 'yedge');
  const duckOn = () => { const now = h.now(); return (stone && stone.rel > 0 && now - stone.rel < 0.8) || now - unrollAt < 1.7; };
  return { onEvent, reset, warn, land, lifeOf, groundDraw, overDraw, beat, fall, duckOn, boundCell, cropX, unrollDraw, setUnroll };
}
