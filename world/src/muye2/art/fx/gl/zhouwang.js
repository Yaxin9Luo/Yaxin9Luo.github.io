// 纣王's duel: his set in the duel's sheet (render-spike, 2026-11-29; zhouwang-fx-plan.md, the rules' "纣王's duel … FINAL" in
// duel-events.md). duel.js keeps the zones, the duck and the helpers and hands his parts here, as it does 孔宣's and 袁洪's.
// His three arenas go from court to siege to fire, and the brush follows:
//   0 午门    imperial lacquer: ink, gold leaf and vermilion (zedge/zrim); strikes in gold leaf and the royal banners
//   1 垓心    dust and ink (梅山's edges, yedge/yrim, which read among the squads); the foxes' plum demon wind, dust
//   2 摘星楼  fire on night: lead white with gold for the warnings (yedgeW/yrimW), 闻仲's fire set, the souls the only cold thing
// The foxes' own blows are theirs (the paper effects draw them, as any lieutenant's): only his patterns are drawn here, so the
// fight reads as his. His end (duelFall how 'tower', held 6 s): seated in the fire, the flames closing behind and beside him but
// never over his face or the 碧圭; at towerFall the beams come down on him, ash and embers; then smoke.
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (t) => 1 - (1 - clamp(t)) ** 3;
const WARM_CELLS = ['zsword', 'zfan', 'zline', 'zspindle', 'zedge', 'zedgeL', 'zrim', 'zrimL', 'zblade', 'zwhip', 'zshout', 'zbanner', 'zsnow', 'zpillar', 'zwind_0', 'zwind_1', 'zdust', 'zsoul', 'zbeam', 'zash', 'zember', 'zyang',
  'yedge', 'yedgeL', 'yrim', 'yrimL', 'yedgeW', 'yrimW', 'ydust', 'ystone', 'ycrack', 'dband_0', 'dband_1', 'dflame_0', 'dflame_1', 'dflame_2', 'dfire', 'gshock_0', 'whalo_fire', 'whalo_gold', 'zpyre_0', 'zpyre_1', 'zpyre_2'];
const PICS = ['zw-banner-sun', 'zw-banner-moon'];
const FOXES = { daji: 1, ximei: 1, wanggui: 1 };

export function createZhouwang(h) {
  const { D, cell, laneOf, alongLane, ringOf, veil, kick } = h;
  let warmCells = false, beginAt = -9, lastAt = -9, last = false, eyeAt = -9, fallAt = -9, towerAt = -9, guardOn = null, foxGone = [], thudDone = false;
  const soulQ = [], foxLanes = new Map(), throws = new Map(), souls = new Map(), clings = [], gones = [], rings = [], pillars = new Map();
  // the duel's own pictures (gen/duelpics.prep.mjs): the royal banners
  let PIC = null;
  fetch(new URL('../baked/duelpics/duelpics.json', import.meta.url).href).then((r) => r.json()).then(async (meta) => { const img = {};
    await Promise.all(PICS.map(async (n) => { if (meta[n]) img[n] = await createImageBitmap(await (await fetch(new URL(`../baked/duelpics/${n}.webp`, import.meta.url).href)).blob()); }));
    for (const n of Object.keys(img)) h.prewarm(img[n]); PIC = { meta, img }; }).catch(() => {});
  // a picture laid from (X, Y) (its left end) along rot, `len` px long; u0..u1 the part of it shown (it unfurls from its tail)
  function pic(c, n, X, Y, rot, len, hgt, a, u0 = 0, u1 = 1) { const bm = PIC && PIC.img[n]; if (!bm || a <= 0.004 || u1 <= u0) return !!bm; const M = PIC.meta[n], k = len / M.w, ky = hgt / M.h, cs = Math.cos(rot), sn = Math.sin(rot);
    c.setTransform(cs * k, sn * k, -sn * ky, cs * ky, X, Y); c.globalAlpha = Math.min(1, a); c.drawImage(bm, M.w * u0, 0, M.w * (u1 - u0), M.h, M.w * u0, -M.h / 2, M.w * (u1 - u0), M.h); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; return true; }

  function onEvent(e, now) { const t = e.type;
    if (t === 'duelBegin' && e.kind === 'zhouwang') { warmCells = true; beginAt = now; last = false; return; }
    if (h.kind() !== 'zhouwang') return;
    // the throw: who he hurls and from where (the warn carries them; the zone does not)
    if (t === 'warn' && e.kind === 'towerThrow') { throws.set(`${Math.round(e.x)},${Math.round(e.y)}`, { who: e.who || '', fromX: e.fromX, fromY: e.fromY, at: now }); return; }
    // her lane: which fox rides it (figures-key: draw her again on the lane, art's drawUnitAgain)
    if (t === 'warn' && e.kind === 'foxBlades') { foxLanes.set(`${Math.round(e.x)},${Math.round(e.y)}`, e.unit); return; }
    if (t === 'warn' && e.kind === 'wrongedSouls') { souls.set(`${Math.round(e.x)},${Math.round(e.y)}`, { dir: e.dir || 0, at: now, v: souls.size % 4 }); return; }
    if (t === 'warn' && e.kind === 'yangQi' && (e.order || 0) === 0) { eyeAt = now; return; }
    if (t === 'warn' && e.kind === 'holdThree') { guardOn = { at: now, until: now + (e.time || 0.6) + (e.life || 3) }; for (const d of [1.0, 1.9, 2.8]) rings.push({ k: 'ring', at: now + d }); return; }
    // (the rules' 'guard' event is the hero's form, not his) his guard's three rings are timed: three weapons ring off the blade
    // through the guard; then the cut at the nearest general: one gold stroke from him to the general (cut {id, target, x, y})
    if (t === 'cut') { const f = h.boss(); rings.push({ k: 'cut', fx: f ? f.x : e.x, fy: f ? f.y : e.y, x: e.x, y: e.y, at: now }); kick(6); return; }
    if (t === 'soulCling') { clings.push({ x: e.x, y: e.y, at: now, time: e.time || 1.2 }); kick(4); return; }
    if (t === 'soulGone') { gones.push({ x: e.x, y: e.y, at: now }); return; }
    if ((t === 'duelPhase' || t === 'arena') && e.last) { if (!last) lastAt = now; last = true; return; }
    if (t === 'duelFall') { fallAt = now; towerAt = -9; thudDone = false; guardOn = null; souls.clear();
      // his foxes ride off on their demon wind (the rules let them flee): a short wind stroke where each was
      const G = h.G(); foxGone = ((G && G.foes) || []).filter((f) => FOXES[f.kind] && f.state !== 'dead').map((f) => ({ x: f.x, y: f.y })); return; }
    if (t === 'towerFall') { towerAt = now; return; }
  }
  function reset() { foxLanes.clear(); warmCells = false; beginAt = lastAt = eyeAt = fallAt = towerAt = -9; last = false; guardOn = null; foxGone = []; throws.clear(); souls.clear(); clings.length = gones.length = rings.length = 0; pillars.clear(); }

  // keep a thing off the HUD and the page's sky strip (h.top: the strip's foot, below the boss bar; the build panel's halo top left):
  // 0 there, 1 in the clear
  // how much of a flame of this height (px) fits below the boss bar's band: shrink it rather than let it rise under the HUD
  function topRoom(c, Y, hpx) { const top = h.top(c); return hpx <= 0 ? 1 : clamp((Y - top) / hpx, 0.25, 1); }
  function hud(c, X, Y) { const W = c.canvas.width, H = c.canvas.height; return clamp((Y - h.top(c)) / (H * 0.06)) * (X < W * 0.24 ? clamp((Y - H * 0.4) / (H * 0.06)) : 1); }

  // ---------------------------------------------------------------- warnings
  // each phase's medium (a pattern that comes in more than one phase takes the phase's medium)
  const edgeOf = (lit, wide) => { const ph = h.phase(); if (ph === 2) return wide ? 'yrimW' : 'yedgeW'; if (ph === 1) return wide ? (lit ? 'yrimL' : 'yrim') : (lit ? 'yedgeL' : 'yedge'); return wide ? (lit ? 'zrimL' : 'zrim') : (lit ? 'zedgeL' : 'zedge'); };
  const rimOf = (lit) => edgeOf(lit, true);
  // a lane wider than 110 (the rows, 200) has its two borders as single-sided rims at a fixed weight; the lit one has light running
  // along it (a stretch of its own edge screened, sliding from him outward)
  function rims(c, V, l, n, a, u0 = 0, u1 = 1) { const C = cell(n); if (!C) return; const k = (90 / 144) * V.z, nx = -Math.sin(l.rot), ny = Math.cos(l.rot), hw = l.ws / 2;
    for (const s2 of [-1, 1]) D(c, n, l.X0 + nx * hw * s2, l.Y0 + ny * hw * s2, l.rot, l.Ls / C[7], -s2 * k, a, u0, u1); }
  // (the lead, round 1: 摘星楼's frames read as a fence) what waits is nearly gone, hardest in 摘星楼, so the one lit thing is clear
  const waitA = () => (h.phase() === 2 ? 0.1 : 0.22);
  function edgeLane(c, V, l, lit, a = 1, wide = false) { const n = edgeOf(lit, wide), u = (h.now() * 1.4) % 1;
    if (wide) rims(c, V, l, n, (lit ? 0.95 : waitA()) * a); else h.laneT(c, V, n, l, (lit ? 0.95 : waitA()) * a);
    if (!lit) return; c.globalCompositeOperation = 'screen'; if (wide) rims(c, V, l, n, 0.7, Math.max(0, u - 0.18), u); else alongLane(c, n, l, 0.7, 144, Math.max(0, u - 0.18), u); c.globalCompositeOperation = 'source-over'; }
  // a line on the ground from a world point along a direction (a cone's edge, a soul's drift)
  function lineOf(V, x, y, dir, len, w) { const X0 = V.sx(x), Y0 = V.sy(y), X1 = V.sx(x + Math.cos(dir) * len), Y1 = V.sy(y + Math.sin(dir) * len), s = Math.sin(dir), c0 = Math.cos(dir);
    return { X0, Y0, X1, Y1, rot: Math.atan2(Y1 - Y0, X1 - X0), Ls: Math.hypot(X1 - X0, Y1 - Y0), ws: w * V.z * Math.hypot(s, c0 * V.KY) }; }
  const coneHalf = (o) => ((o.angle || 60) * Math.PI) / 360;
  function warn(c, V, o, firstLeft) { const now = h.now(), lit = o.left <= (firstLeft.get(o.pat) ?? 0) + 0.3, pulse = lit ? 0.85 + 0.15 * Math.sin(now * TAU * (o.left < 0.4 ? 7 : 2.5)) : 1;
    // the souls are drawn over the figures (overDraw): the one cold thing, found at once
    if (o.kind === 'soul') { soulQ.push(o); return; }
    if (o.kind === 'pillar') { pillarDraw(c, V, o); return; }
    // the tower's fire rows are fire, not rails: waiting, a breath of fire band; lit, the fire filling the row from its start with a
    // thin lead-white leading edge across it at the fill's head, and low flames
    if (o.pat === 'towerFire' && o.shape === 'lane') { const l = laneOf(o, V); if (!lit) { alongLane(c, 'dband_0', { ...l, ws: l.ws * 0.5 }, 0.07); return; }
      const p = Math.max(0.04, clamp(o.p)), soon = clamp(1 - o.left / 1.2), lf = { ...l, Ls: l.Ls * p, ws: l.ws * 0.6 }; alongLane(c, 'dband_0', lf, (0.35 + 0.3 * soon) * pulse, 144, 0, p);
      const hx = l.X0 + (l.X1 - l.X0) * p, hy = l.Y0 + (l.Y1 - l.Y0) * p, C = cell('yedgeW'); if (C) D(c, 'yedgeW', hx - Math.cos(l.rot + Math.PI / 2) * l.ws * 0.4, hy - Math.sin(l.rot + Math.PI / 2) * l.ws * 0.4, l.rot + Math.PI / 2, (l.ws * 0.8) / C[7], 0.45 * V.z, 0.9);
      for (let j = 0; j < 3; j++) { const u = p * (j + 0.5) / 3, X = l.X0 + (l.X1 - l.X0) * u, Y = l.Y0 + (l.Y1 - l.Y0) * u; D(c, `dflame_${j % 3}`, X, Y, 0, (j % 2 ? -0.2 : 0.2) * V.z, 0.16 * V.z * (0.8 + 0.2 * Math.sin(now * 9 + j)), 0.7 * veil(V, X, Y - 40 * V.z)); } return; }
    if (o.shape === 'lane') { const l = laneOf(o, V), wide = (o.w || 80) > 110; edgeLane(c, V, l, lit, pulse, wide); if (!lit) return;
      // a faint preview of its own strike growing from its start: the fox's wind, the snow, the banner's silk, the fire
      const p = clamp(o.p), f = o.pat === 'foxBlades' ? 'zwind_0' : o.pat === 'snowBlades' ? 'zsnow' : o.pat === 'towerFire' ? 'dband_0' : null;
      if (f && f !== 'dband_0' && p > 0.02) alongLane(c, f, { ...l, Ls: l.Ls * p, ws: l.ws * 0.8 }, f === 'zsnow' ? 0.4 : 0.25, 144, 0, p); return; }
    if (o.shape === 'cone') { const half = coneHalf(o), R = o.r || 400, w = 60;
      for (const s2 of [-1, 1]) edgeLane(c, V, lineOf(V, o.x, o.y, (o.dir || 0) + s2 * half, R, w), lit, pulse);
      h.ringT(c, V, edgeOf(lit, false), o.x, o.y, R, w, (lit ? 0.9 : waitA()) * pulse, (o.dir || 0) + Math.PI, TAU - 2 * half, 30); return; }
    if (o.shape === 'ring') { const w = (o.r || 232) - (o.r0 || 0), rm = ((o.r || 232) + (o.r0 || 0)) / 2, gd = o.gap ? o.dir : null;
      h.ringT(c, V, edgeOf(lit, false), o.x, o.y, rm, Math.min(w, 90), (lit ? 0.92 : waitA()) * pulse, gd, o.gap || 0, 30);
      if (lit && o.pat === 'yangQi') { c.globalCompositeOperation = 'screen'; ringOf(c, V, 'zyang', o.x, o.y, rm, w * 0.7, 0.25 * (0.4 + 0.6 * o.p), gd, o.gap || 0, 30); c.globalCompositeOperation = 'source-over'; }
      if (lit && o.pat === 'ringOfRiders') ringOf(c, V, 'zdust', o.x, o.y, rm, w * 0.7, 0.2 * (0.4 + 0.6 * o.p), gd, o.gap || 0, 30); return; }
    // circles: the whip's pair, the pillar, the throw, the souls' rising at the edge
    const r = o.r || 70, X = V.sx(o.x), Y = V.sy(o.y);
    if (o.pat === 'wrongedSouls') { h.ringT(c, V, 'yrimW', o.x, o.y, r, 30, (lit ? 0.9 : 0.4) * pulse, null, 0, 16);
      // a short drift line: where it will go
      const s = souls.get(`${Math.round(o.x)},${Math.round(o.y)}`); if (s) { const l = lineOf(V, o.x, o.y, s.dir, 150 + 80 * o.p, 40); alongLane(c, 'yedgeW', l, 0.65 * (lit ? 1 : 0.6), 144, 0, 0.3 + 0.7 * o.p); }
      // the soul rising in it, faint
      D(c, 'zsoul', X, Y, 0, 0.55 * V.z, 0.55 * V.z * (0.4 + 0.6 * o.p), 0.35 * o.p * veil(V, X, Y)); return; }
    h.ringT(c, V, edgeOf(lit, false), o.x, o.y, r, 64, (lit ? 0.95 : waitA()) * pulse, null, 0, 22);
    if (lit && o.pat === 'pillar') { const k = (r * 1.25 * V.z) / 140; D(c, 'zpillar', X, Y, 0, k, k, 0.22 * o.p * veil(V, X, Y - 200 * k)); }
    // the throw: dust stirring under his hands where he seizes the man
    if (o.pat === 'towerThrow') { const th = throws.get(`${Math.round(o.x)},${Math.round(o.y)}`); if (th && th.fromX != null) { const Xf = V.sx(th.fromX), Yf = V.sy(th.fromY), k = 0.7 * V.z; D(c, 'ydust', Xf, Yf, now % 3, k, k * V.KY, 0.5 * (0.5 + 0.5 * Math.sin(now * 9)) * veil(V, Xf, Yf)); } } }

  // a wronged soul drifting across (its zone moves: drawn from g.zones each frame), pale and cold, its hurting ring faint at its
  // feet, a wisp trailing behind it; it faces the way it goes
  function soulDraw(c, V, o) { const now = h.now(), X = V.sx(o.x), Y = V.sy(o.y), r = o.r || 55, age = now - (o.born || now), up = clamp(age / 0.25);
    const dir = o.vx != null ? Math.atan2(o.vy, o.vx) : 0, flip = Math.cos(dir) < 0 ? -1 : 1, bob = Math.sin(now * 3 + o.x * 0.01) * 6 * V.z, k = 1.3 * V.z;
    ringOf(c, { ...V, hero: null }, 'yrimW', o.x, o.y, r, 26, 0.6 * up, null, 0, 14);
    for (let j = 3; j >= 1; j--) { const bx = X - Math.cos(dir) * j * 34 * V.z, by = Y - Math.sin(dir) * j * 34 * V.z * V.KY; D(c, 'zsoul', bx, by + bob - 20 * V.z, 0, flip * k * (1 - j * 0.12), k * (1 - j * 0.15), 0.16 * up / j * veil(V, bx, by)); }
    D(c, 'zsoul', X, Y + bob - 20 * V.z, -flip * 0.12, flip * k, k, up * (0.55 + 0.45 * veil(V, X, Y - 80 * V.z))); }

  // a palace pillar standing for its life (8 s, it blocks): brought down from above in its first 0.25 s with dust,
  // cracking and falling away in its last 0.5 s
  function pillarDraw(c, V, o) { const z = V.z, X = V.sx(o.x), Y = V.sy(o.y), r = o.r || 60, k = (r * 3.0 * z) / 140, life = o.left / Math.max(0.001, 1 - o.p) || 8, age = o.p < 1 ? o.p * life : 0, endA = clamp(o.left / 0.5);
    // (round 2: thinned near the hero it was all but gone) drawn under the figures, so it never hides the hero: no thinning
    const drop = 1 - ease(age / 0.25), near = 1;
    ringOf(c, V, 'zrim', o.x, o.y, r * 1.15, 26, 0.7 * endA, null, 0, 16);
    { const kk = k * topRoom(c, Y, 560 * k); D(c, 'zpillar', X, Y - drop * 420 * z, 0, kk, kk, endA * near * clamp(age / 0.08)); }
    if (age < 0.7) { const q = clamp((age - 0.2) / 0.5), kd = (0.8 + 0.7 * q) * z; if (age > 0.2) D(c, 'ydust', X, Y, 0, kd, kd * V.KY, 0.7 * (1 - q) * veil(V, X, Y)); }
    if (o.left < 0.5) { const q = 1 - o.left / 0.5; for (let j = 0; j < 2; j++) { const C = cell('ycrack'); if (C) D(c, 'ycrack', X, Y - (180 + j * 140) * k, 0.4 + j * 2.4, (120 * z) / C[7], 0.6 * z, 0.8 * (1 - q)); } D(c, 'zash', X, Y - 150 * k, 0, 0.6 * z * (1 + q), 0.6 * z * (1 + q), 0.6 * (1 - q)); } }

  // ---------------------------------------------------------------- strikes
  const LIFE = { twinBlades: 0.55, twinSwords: 0.6, embroideredBlade: 0.9, goldBlade: 0.6, unhorsingShout: 0.55, bambooWhip: 0.6, dragonBanners: 0.75, snowBlades: 0.7, pillar: 0.7, towerThrow: 0.8, foxBlades: 0.7, ringOfRiders: 0.7, wrongedSouls: 0.3, yangQi: 0.75, towerFire: 0.95 };
  const lifeOf = (o) => LIFE[o.pat] || 0.7;
  // (round 2: his blows land where the hero is, and the hero's clear patch took them out whole) a strike keeps half its paint over
  // the hero: it is seen landing on him and he still shows through
  const vv = (V, X, Y) => 0.45 + 0.55 * veil(V, X, Y), Vhalf = (V) => ({ ...V, hero: null });
  function land(c, V, o, t, layer) { const z = V.z, life = lifeOf(o), q = t / life, a = 1 - clamp((q - 0.55) / 0.45);
    if (o.shape === 'cone') { if (layer !== 'over') return; const half = coneHalf(o), R = o.r || 400, dir = o.dir || 0;
      // 胡喜媚's feather fan: the fan swept across the cone from its apex, the feathers' length the cone's reach
      if (o.pat === 'twinSwords') { const C = cell('zfan'); if (!C) return; const sw = ease(t / 0.2), X = V.sx(o.x), Y = V.sy(o.y) - 30 * z, k = (R * 1.2 * z) / 500, ang = (b) => Math.atan2(Math.sin(b) * V.KY, Math.cos(b));
        // (the lead: lost against a banner row) larger, and the sweep's motion does the work: a dry ink arc runs ahead along the cone's
        // reach as the fan turns, two fading copies trail behind it, then the fan itself
        ringOf(c, { ...V, hero: null }, 'zshout', o.x, o.y, R * 0.92, 70, 0.9 * a, dir + Math.PI, TAU - 2 * half * sw, 20);
        for (const [lag, al] of [[0.3, 0.25], [0.15, 0.45]]) { const b = dir - half + 2 * half * Math.max(0, sw - lag); D(c, 'zfan', X, Y, ang(b), k, k * 0.75, al * a); }
        const b = dir - half + 2 * half * sw; D(c, 'zfan', X, Y, ang(b), k, k * 0.75, a * vv(V, X + Math.cos(b) * R * 0.5 * z, Y + Math.sin(b) * R * 0.5 * z * V.KY)); return; }
      if (o.pat === 'unhorsingShout') { for (let j = 0; j < 4; j++) { const tj = t - j * 0.05; if (tj < 0) continue; const Rj = R * (0.25 + 0.22 * j) * (0.75 + 0.25 * ease(tj / 0.2)); ringOf(c, Vhalf(V), 'zshout', o.x, o.y, Rj, 70 - j * 10, 0.8 * a * (1 - j * 0.12), dir + Math.PI, TAU - 2 * half * 0.92, 24); } return; }
      // the gold-backed blade: one crescent of gold leaf swept across the cone at two-thirds out, its ink trail behind it
      const Rb = R * 0.66, P0 = [V.sx(o.x + Math.cos(dir - half * 0.95) * Rb), V.sy(o.y + Math.sin(dir - half * 0.95) * Rb)], P1 = [V.sx(o.x + Math.cos(dir + half * 0.95) * Rb), V.sy(o.y + Math.sin(dir + half * 0.95) * Rb)];
      const C = cell('zblade'); if (!C) return; const rot = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]), L = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), Xa = V.sx(o.x), Ya = V.sy(o.y), mx = (P0[0] + P1[0]) / 2, my = (P0[1] + P1[1]) / 2;
      // its bulge (the cell's -y) away from the apex
      const out = Math.sin(rot) * (mx - Xa) - Math.cos(rot) * (my - Ya) > 0 ? 1 : -1, u = ease(t / 0.12);
      D(c, 'zblade', P0[0], P0[1], rot, L / C[7], out * 1.2 * z, a * vv(V, mx, my), 0, u); return; }
    // the fox riding her lane on her wind (over the figures): her figure drawn again along the lane, ghosted, ahead of her wind's
    // head; her unit stays where it is (figures-key gives the pose 'ride'; until then her walk)
    // 王贵人's 琵琶: four strings struck along her charge (the lead, round 3: no zigzag, that is a bolt's shape): each a straight taut line
    // (zline), gold and lead white, revealed as she rides it, and on it its vibration as a standing wave (zspindle, a slim lens with its
    // nodes at the string's ends) swelling and dying, the four one after another; over the figures (her charge runs through the crowd)
    if (o.shape === 'lane' && layer === 'over' && o.pat === 'embroideredBlade') { const l = laneOf(o, V), CL = cell('zline'), CS = cell('zspindle'); if (!CL || !CS) return; const u = ease(t / 0.2), nx = -Math.sin(l.rot), ny = Math.cos(l.rot), a = 1 - clamp((t / lifeOf(o) - 0.6) / 0.4);
      for (let j = 0; j < 4; j++) { const k = (j - 1.5) * 0.22, X0 = l.X0 + nx * l.ws * k, Y0 = l.Y0 + ny * l.ws * k, tj = t - 0.06 - j * 0.07;
        D(c, 'zline', X0, Y0, l.rot, l.Ls / CL[7], 0.5 * z, 0.95 * a, 0, u);
        if (tj > 0) { const amp = Math.abs(Math.sin(tj * 38 + j)) * Math.exp(-tj / 0.22) * 0.55 * z; if (amp > 0.01) { c.globalCompositeOperation = 'screen'; D(c, 'zspindle', X0, Y0, l.rot, l.Ls / CS[7], amp, 0.85 * a, 0, u); c.globalCompositeOperation = 'source-over'; } } }
      return; }
    if (o.shape === 'lane' && layer === 'over') { if (o.pat !== 'foxBlades' || t > 0.5) return; const id = foxLanes.get(`${Math.round(o.x)},${Math.round(o.y)}`), G = h.G(), fu = id != null && G && G.foes ? G.foes.find((f) => f.id === id && f.state !== 'dead') : null, draw = h.figs();
      if (!fu || !draw) return; const u = ease(t / 0.32), L = o.len || 600, x = o.x + Math.cos(o.dir || 0) * L * u, y = o.y + Math.sin(o.dir || 0) * L * u;
      c.globalAlpha = 0.9 * (1 - clamp((t - 0.32) / 0.18)); try { draw(c, { ...fu, x, y, px: x, py: y, state: 'ride' }); } catch (e) { /* a figure that cannot be drawn again is left out */ } c.globalAlpha = 1; return; }
    if (o.shape === 'lane') { if (layer !== 'ground') return; const l = laneOf(o, V);
      if (o.pat === 'dragonBanners') { bannerAlong(c, V, l, t, a, o.order || 0); return; }

      // (round 1: six rows of full fire band flooded the arena red) a narrower fire band, faint, with flames standing along it and
      // beams lying in it
      if (o.pat === 'towerFire') { const lf = { ...l, ws: l.ws * 0.5 }; alongLane(c, 'dband_0', lf, 0.55 * a); for (let j = 0; j < 6; j++) { const u = (j + 0.5) / 6, Xf = l.X0 + (l.X1 - l.X0) * u, Yf = l.Y0 + (l.Y1 - l.Y0) * u, rise = ease(t / 0.25); D(c, `dflame_${j % 3}`, Xf, Yf, 0, (j % 2 ? -0.32 : 0.32) * z, 0.36 * z * rise, 0.85 * a * veil(V, Xf, Yf - 60 * z)); } for (let j = 0; j < 3; j++) { const C = cell('zbeam'); if (!C) break; const tj = t - j * 0.07, u0 = 0.06 + j * 0.31, drop = 1 - ease(tj / 0.18); if (tj < 0) continue;
          const Xb = l.X0 + (l.X1 - l.X0) * u0, Yb = l.Y0 + (l.Y1 - l.Y0) * u0 - drop * 240 * z, Lb = l.Ls * 0.2; D(c, 'zbeam', Xb, Yb, l.rot + (j - 1) * 0.12, Lb / C[7], 0.55 * z, a * veil(V, Xb + Lb / 2, Yb)); }
        c.globalCompositeOperation = 'screen'; for (let j = 0; j < 3; j++) { const u = 0.15 + j * 0.33, X = l.X0 + (l.X1 - l.X0) * u, Y = l.Y0 + (l.Y1 - l.Y0) * u - 60 * z * ease(t / 0.9); D(c, 'zember', X, Y, j, 0.7 * z, 0.7 * z, 0.8 * a * veil(V, X, Y)); } c.globalCompositeOperation = 'source-over'; return; }
      const n = o.pat === 'foxBlades' ? 'zwind_0' : o.pat === 'snowBlades' ? 'zsnow' : 'zdust', u = ease(t / (o.pat === 'foxBlades' ? 0.28 : 0.14)), hb = Math.max(0, u - 0.35);
      if (o.pat !== 'foxBlades') { if (hb > 0) alongLane(c, n, { ...l, Ls: l.Ls * hb }, 0.45 * a, 144, 0, hb); alongLane(c, n, { ...l, Ls: l.Ls * u }, a, 144, hb, u); }
      // (rounds 2-3: her dry wind came out as a faint smear, most of her lane running over 垓心's dark outside) her wind is the strike:
      // the wind laid at the lane's full length and shown up to its head, at full strength, three strokes across its width, and once more screened so it shows pale on
      // the dark and barely changes on the earth
      if (o.pat === 'foxBlades') { const nx = -Math.sin(l.rot), ny = Math.cos(l.rot);
        for (const [k, n2, w2] of [[-0.28, 'zwind_0', 0.9], [0, 'zwind_1', 1.1], [0.28, 'zwind_0', 0.9]]) alongLane(c, n2, { ...l, X0: l.X0 + nx * l.ws * k, Y0: l.Y0 + ny * l.ws * k, ws: l.ws * w2 }, a, 144, 0, u);
        c.globalCompositeOperation = 'screen'; alongLane(c, 'zwind_1', { ...l, ws: l.ws * 1.2 }, 0.6 * a, 144, 0, u); c.globalCompositeOperation = 'source-over'; }
      if (o.pat === 'snowBlades') { c.globalCompositeOperation = 'screen'; alongLane(c, 'zsnow', { ...l, Ls: l.Ls * u }, 0.4 * a, 144, hb, u); c.globalCompositeOperation = 'source-over'; } return; }
    if (o.shape === 'ring') { if (layer !== 'ground') return; const w = (o.r || 232) - (o.r0 || 0), rm = ((o.r || 232) + (o.r0 || 0)) / 2, gd = o.gap ? o.dir : null, grow = 1 + 0.12 * ease(t / 0.3);
      if (o.pat === 'yangQi') { c.globalCompositeOperation = 'screen'; ringOf(c, V, 'zyang', o.x, o.y, rm * grow, w, a, gd, o.gap || 0, 30); ringOf(c, V, 'zyang', o.x, o.y, rm * grow, w * 0.6, 0.5 * a, gd, o.gap || 0, 30); c.globalCompositeOperation = 'source-over'; return; }
      ringOf(c, V, 'zdust', o.x, o.y, rm * grow, w, a, gd, o.gap || 0, 30); ringOf(c, V, 'yedge', o.x, o.y, rm * grow, Math.min(w, 70), 0.5 * a, gd, o.gap || 0, 30); return; }
    // circles
    const X = V.sx(o.x), Y = V.sy(o.y), r = o.r || 70;
    if (o.pat === 'wrongedSouls') return;
    if (layer === 'ground') { const kr = ((r * 2.2 * z) / 300) * (0.6 + 0.6 * ease(t / 0.3)); D(c, 'gshock_0', X, Y, 0, kr, (kr * V.KY) / 0.55, 0.7 * (1 - clamp(t / 0.4)));
      const kd = ((r * 2.2 * z) / 400) * (1 + 0.4 * q); D(c, 'ydust', X, Y, 0, kd, kd * V.KY, 0.75 * a * vv(V, X, Y));
      if (o.pat === 'towerThrow' || o.pat === 'pillar') { const kc = (r * 1.9 * z) / 400; D(c, 'ystone', X, Y, (o.x | 0) % 3, kc, kc * V.KY, 0.85 * a * vv(V, X, Y)); }
      return; }
    // 妲己's sword: one cut across her circle, steel with a plum fox-fire trail, swept in 0.1 s
    if (o.pat === 'twinBlades') { const C = cell('zsword'); if (!C) return; const u = ease(t / 0.1), rot = -0.35 + ((o.x | 0) % 3) * 0.3, Lw = r * 2.4 * z, X0 = X - Math.cos(rot) * Lw * 0.5, Y0 = Y - Math.sin(rot) * Lw * 0.5 - 30 * z;
      D(c, 'zsword', X0, Y0, rot, Lw / C[7], 0.9 * z, a * vv(V, X, Y), 0, u); return; }
    // the jointed whip coming down across the circle, swinging from upright to lying in 0.1 s
    if (o.pat === 'bambooWhip') { const C = cell('zwhip'); if (!C) return; const sw = ease(t / 0.1), rot = -1.25 + 1.55 * sw, Lw = r * 2.6 * z, X0 = X - Math.cos(rot) * Lw * 0.5, Y0 = Y - Math.sin(rot) * Lw * 0.5 - 30 * z;
      D(c, 'zwhip', X0, Y0, rot, Lw / C[7], 0.9 * z, a * vv(V, X, Y)); } }

  // the royal banners sweeping along a row: the painted banner (sun and dragon, or moon and phoenix by row) running in from the row's
  // start, unfurling from its tail; the brushed banner cell until the pictures are loaded
  function bannerAlong(c, V, l, t, a, order) { const z = V.z, u = ease(t / 0.5) * 1.15, Lb = Math.min(l.Ls * 0.62, 1600 * z), head = l.Ls * u, tail = Math.max(0, head - Lb), n = PICS[order & 1];
    const X = l.X0 + Math.cos(l.rot) * tail, Y = l.Y0 + Math.sin(l.rot) * tail, show = (head - tail) / Lb, hgt = Math.min(l.ws * 0.55, 130 * z), A = a * veil(V, X + Math.cos(l.rot) * Lb / 2, Y);
    if (!pic(c, n, X - Math.cos(l.rot) * (Lb - (head - tail)), Y - Math.sin(l.rot) * (Lb - (head - tail)), l.rot, Lb, hgt, A, 1 - show, 1)) { const C = cell('zbanner'); if (C) D(c, 'zbanner', X, Y, l.rot, (head - tail) / C[7], hgt / 160, A, 1 - show, 1); } }

  // ---------------------------------------------------------------- his set pieces, the souls' ends (ground), the guard and the marks (over)
  function groundDraw(c, V) { const z = V.z, now = h.now();
    if (warmCells) { warmCells = false; for (const op of ['source-over', 'screen']) { c.globalCompositeOperation = op; for (const n of WARM_CELLS) D(c, n, 1, 1, 0, 0.02, 0.02, 0.005); } c.globalCompositeOperation = 'source-over';
      if (PIC) for (const n of PICS) pic(c, n, 1, 1, 0, 2, 2, 0.005); }
    // the throw landing is in land(); the guard he takes: his blade upright before him with gold glints, while it holds
    if (guardOn && now < guardOn.until) { const f = h.boss(); if (f) { const X = V.sx(f.x), Y = V.sy(f.y), g = h.grow(), C = cell('zblade'), a = clamp((now - guardOn.at) / 0.2) * clamp((guardOn.until - now) / 0.3);
        if (C) D(c, 'zblade', X + 40 * g * z, Y + 10 * z, -Math.PI / 2, (240 * g * z) / C[7], 0.5 * g * z, 0.85 * a); } }
    else if (guardOn && now > guardOn.until + 0.5) guardOn = null;
    // where a soul clings to him: a cold ring at his feet for its time
    for (let i = 0; i < clings.length; i++) { const m = clings[i], t = now - m.at; if (t > m.time + 0.3) { clings.splice(i--, 1); continue; } const f = h.boss(), x = f ? f.x : m.x, y = f ? f.y : m.y, a = clamp(t / 0.15) * (1 - clamp((t - m.time) / 0.3));
      ringOf(c, V, 'yrimW', x, y, 70 + 20 * Math.sin(t * 8), 30, 0.8 * a, null, 0, 16); } }

  function overDraw(c, V) { const z = V.z, now = h.now(), W = c.canvas.width, H = c.canvas.height, f = h.boss(), g = h.grow();
    for (const o of soulQ) soulDraw(c, V, o); soulQ.length = 0;
    // the souls' ends: clinging (pale wisps coiling up his figure, the soul drawn into him) and scattered (lead-white flecks blown off)
    // (figures-key: the clinging soul goes to his chest, chestAt) wisps coil up his figure; the soul is drawn into his chest
    const G0 = h.G(), ch = (G0 && G0.campaign && G0.campaign.duel && G0.campaign.duel.chestAt) || (f && f.chestAt) || null;
    for (const m of clings) { const t = now - m.at, x = f ? f.x : m.x, y = f ? f.y : m.y, X = V.sx(x), Y = V.sy(y), q = clamp(t / m.time), a = 1 - clamp((t - m.time) / 0.3), CX = ch ? V.sx(ch[0]) : X, CY = ch ? V.sy(ch[1]) : Y - 60 * g * z;
      for (let j = 0; j < 3; j++) { const Yj = Y - (40 + j * 55) * g * z, C = cell('zwind_1'), b = now * 4 + j * 2.1; if (C) D(c, 'zwind_1', X - 70 * g * z, Yj, Math.sin(b) * 0.25, (140 * g * z) / C[7], 0.35 * z, 0.5 * a); }
      { const SX = V.sx(m.x), SY = V.sy(m.y) - 60 * z; D(c, 'zsoul', SX + (CX - SX) * ease(q), SY + (CY - SY) * ease(q), 0, 0.9 * z * (1 - 0.6 * q), 0.9 * z * (1 - 0.6 * q), 0.85 * (1 - q)); } }
    for (let i = 0; i < gones.length; i++) { const m = gones[i], t = now - m.at; if (t > 0.7) { gones.splice(i--, 1); continue; } const X = V.sx(m.x), Y = V.sy(m.y) - 40 * z, q = t / 0.7, b = f ? Math.atan2(Y - V.sy(f.y), X - V.sx(f.x)) : 0;
      const k = (0.4 + 0.5 * ease(q)) * z; D(c, 'zsoul', X, Y, 0, 0.7 * z * (1 + q), 0.7 * z * (1 - 0.5 * q), 0.6 * (1 - q)); c.globalCompositeOperation = 'screen';
      const C = cell('zsnow'); if (C) D(c, 'zsnow', X + Math.cos(b) * 60 * q * z, Y + Math.sin(b) * 60 * q * z, b, (260 * k) / C[7], k, 0.9 * (1 - q)); c.globalCompositeOperation = 'source-over'; }
    // the guard's rings: a short spark of gold where a weapon rang off the blade
    for (let i = 0; i < rings.length; i++) { const m = rings[i], t = now - m.at; if (t < 0) continue; if (t > (m.k === 'cut' ? 0.5 : 0.35)) { rings.splice(i--, 1); continue; }
      if (m.k === 'cut') { const C = cell('zblade'); if (!C) continue; const X0 = V.sx(m.fx), Y0 = V.sy(m.fy) - 60 * g * z, X1 = V.sx(m.x), Y1 = V.sy(m.y) - 40 * z, u = ease(t / 0.1), rot = Math.atan2(Y1 - Y0, X1 - X0), L = Math.hypot(X1 - X0, Y1 - Y0);
        D(c, 'zblade', X0, Y0, rot, L / C[7], 0.7 * z, (1 - clamp((t - 0.2) / 0.3)) * veil(V, X1, Y1), 0, u); continue; }
      if (!f || !guardOn) continue; const X = V.sx(f.x) + 40 * g * z, Y = V.sy(f.y) - (60 + 50 * (i % 3)) * g * z, q = t / 0.35, k = (0.25 + 0.35 * q) * z;
      c.globalCompositeOperation = 'screen'; D(c, 'whalo_gold', X, Y, 0, k, k, 0.9 * (1 - q)); c.globalCompositeOperation = 'source-over'; D(c, 'gshock_0', X, Y, 0, k * 0.8, k * 0.8, 0.6 * (1 - q)); }
    // his eyes open (yangQi): a flare at his eyes and a ring of gold going out from it (eyeAt from his figure, else his head)
    { const t = now - eyeAt; if (t >= 0 && t < 0.6 && f) { const ea = f.eyeAt, X = ea ? V.sx(ea[0]) : V.sx(f.x), Y = ea ? V.sy(ea[1]) : V.sy(f.y) - 140 * g * z, q = t / 0.6, k = (0.2 + 0.7 * ease(q)) * z;
        c.globalCompositeOperation = 'screen'; D(c, 'whalo_gold', X, Y, q, k, k * 0.6, 0.95 * (1 - q)); c.globalCompositeOperation = 'source-over'; D(c, 'gshock_0', X, Y, 0, k * 0.8, k * 0.5, 0.6 * (1 - q)); } }
    // the last beat: embers across the whole view for its hold (rising, swaying; never over the hero, off the HUD), then while
    // he makes his last stand a low ember drift stays
    if (last && fallAt < 0) { const t = now - lastAt, strong = t < 3.5 ? clamp(t / 0.4) : 0, lowA = 0.3 * clamp((t - 3.0) / 0.8), A = Math.max(strong * 0.9, lowA); if (A > 0) { c.globalCompositeOperation = 'screen';
        for (let j = 0; j < 7; j++) { const X = W * ((j + 0.5) / 7 + 0.03 * Math.sin(now * 0.7 + j * 2)), sp = 60 + 9 * j, Y = H * 0.95 - ((now * sp + j * 211) % (H * 0.85)), a = A * hud(c, X, Y) * veil(V, X, Y);
          D(c, 'zember', X, Y, now * 0.3 + j, 0.9 * z, 0.9 * z, a); } c.globalCompositeOperation = 'source-over'; } }
    // scenes' tower (round 2: east of the ring just beyond the bound, at a.x + 1.08r, a.y - 0.25r) sinks into its foot over towerFall's 2.5 s:
    // ash and embers going up from that foot, and a surge of dust along the ground from it, off the HUD
    if (towerAt > 0) { const t = now - towerAt, A = h.arena(); if (A && t < 3) { const X = V.sx(A.x + 1.08 * A.r), Y = V.sy(A.y - 0.25 * A.r), q = t / 3, a = clamp(t / 0.3) * (1 - clamp((t - 2.2) / 0.8));
        for (let j = 0; j < 3; j++) { const Yj = Y - (60 + j * 110 + 200 * q) * z, k = (1.3 + 0.6 * q + j * 0.3) * z; D(c, 'ydust', X + (j - 1) * 60 * z, Yj, j, k, k, 0.75 * a * hud(c, X, Yj)); }
        D(c, 'zash', X, Y, 0, 1.4 * z * (1 + q), 1.4 * z * (1 + q) * 0.6, 0.8 * a * hud(c, X, Y));
        c.globalCompositeOperation = 'screen'; D(c, 'zember', X, Y - 160 * z - 160 * q * z, q, 1.4 * z, 1.4 * z, 0.9 * a * hud(c, X, Y - 200 * z)); c.globalCompositeOperation = 'source-over'; } }
    // his foxes ride off at his fall: a short stroke of their wind where each was
    if (fallAt > 0) { const t = now - fallAt; if (t < 0.8) for (const p of foxGone) { const X = V.sx(p.x), Y = V.sy(p.y) - 40 * z, C = cell('zwind_0'), q = t / 0.8; if (C) D(c, 'zwind_0', X - 40 * z, Y, -0.2, ((160 + 360 * ease(q)) * z) / C[7], 0.6 * z, 0.8 * (1 - q) * veil(V, X, Y)); } } }

  // ---------------------------------------------------------------- the beats
  // the entrance (held 4 s): the 日月龙凤旗 unfurl round the arena, painted banners running along the bound from both sides of
  // the far half (off the hero, off the HUD), then settling into the bound; each phase beat a ring of its medium out from him;
  // phase 2's beat the fire taking the bound
  function beat(c, V, t, bx, by, r, isBegin) { if (t < 0) return; const ph = h.phase(), z = V.z;
    if (isBegin) { if (t > 4) return;
      for (let j = 0; j < 6; j++) { const tj = t - 0.25 - j * 0.18, q = ease(tj / 1.1), out = 1 - clamp((tj - 2.6) / 0.7); if (tj < 0 || out <= 0) continue;
        // round the bound: three banners on each side, running from the far side toward the near
        const s2 = j % 2 ? 1 : -1, b0 = -Math.PI / 2 + s2 * (0.25 + 0.42 * Math.floor(j / 2)), b1 = b0 + s2 * 0.75 * q, R = r * 0.9, X0 = V.sx(bx + Math.cos(b0) * R), Y0 = V.sy(by + Math.sin(b0) * R), X1 = V.sx(bx + Math.cos(b1) * R), Y1 = V.sy(by + Math.sin(b1) * R);
        const L = Math.hypot(X1 - X0, Y1 - Y0); if (L < 4) continue; const rot = Math.atan2(Y1 - Y0, X1 - X0), mx = (X0 + X1) / 2, my = (Y0 + Y1) / 2, a = 0.95 * out * clamp(tj / 0.2) * veil(V, mx, my) * hud(c, mx, my);
        if (!pic(c, PICS[j & 1], X0, Y0, rot, L, 120 * z, a, 1 - q, 1)) { const C = cell('zbanner'); if (C) D(c, 'zbanner', X0, Y0, rot, L / C[7], 0.75 * z, a); } }
      return; }
    if (t > 1.4) return; const q = ease(t / 1.1), n = ph === 2 ? 'dband_0' : ph === 1 ? 'zdust' : 'zedgeL';
    ringOf(c, V, n, bx, by, 80 + (r - 80) * q, ph === 1 ? 90 : 46, 0.9 * (1 - q), null, 0, 36);
    if (ph === 2) ringOf(c, V, 'dband_1', bx, by, 60 + (r - 60) * q * 0.8, 60, 0.7 * (1 - q), null, 0, 30); }
  // the bound in his phase's medium; in 摘星楼 a low fire living along it, higher in his last stand
  const boundCell = (ph) => (ph === 2 ? 'dband_0' : ph === 1 ? 'yrim' : 'zrim');
  function boundFire(c, V, ax, ay, r, a0) { if (h.phase() < 2) return; const z = V.z, now = h.now(), n = last ? 22 : 14;
    for (let k = 0; k < n; k++) { const b = (k / n) * TAU + 0.11, X = V.sx(ax + Math.cos(b) * r), Y = V.sy(ay + Math.sin(b) * r), fl = 0.75 + 0.25 * Math.sin(now * 6 + k * 1.7), s = last ? 0.34 : 0.24;
      D(c, 'dfire', X, Y, 0, s * z, s * z * fl, (last ? 0.6 : 0.45) * a0 * veil(V, X, Y - 40 * z) * hud(c, X, Y - 60 * z)); } }

  // ---------------------------------------------------------------- his end: seated in the fire, then the tower falls (how 'tower', 6 s)
  // (the lead, 11-29: the user's own picture, the frame the fight is judged by; figures-key's a2: kneeling on a gilded dais, turned
  // three-quarters, the 碧圭 beside his face, about 195 game px tall at 1.5x, anchors crown/face/gui/chest)
  // 0 to 3.6 s, the held beat: the field gives way (a dim warm wash over everything below the sky strip, eased in over 0.6 s with the
  // camera), one body of fire stands behind and round him fitted to his height (zpyre, a dark heart where his head is), embers go up at
  // his sides, and he is drawn again over all of it at full strength (art's drawUnitAgain on the fallen figure); nothing of mine lies
  // in front of him. From 3.6 s figures-key covers him and the beams come down (towerFall
  // at 3.5 s, landing 3.8 to 4.0 s), ash and embers burst, then smoke to 6 s.
  const HOLD_END = 3.6, A2 = { crown: [-12, -195], face: [-6, -168], gui: [12, -155], chest: [-13, -117] }, A2H = 195, A2W = 69;
  const holdOn = () => fallAt > 0 && h.now() - fallAt < HOLD_END + 0.4;
  // the fallen figure for the redraw: art's drawer's duelFallen (figures-key), else the rules' unit while they still hold him
  function fallen() { const draw = h.figs(), u = draw && typeof draw.duelFallen === 'function' ? draw.duelFallen() : null; return u || h.boss() || null; }
  function fall(c, V, layer, t, x, y) { if (t < 0 || t > 6.4) return; const z = V.z, now = h.now(), g = h.grow() / 1.5, X = V.sx(x), Y = V.sy(y), tf = towerAt > fallAt ? now - towerAt : t - 3.5, down = tf > 0;
    const out = 1 - clamp((t - 5.6) / 0.8), Hf = A2H * g * z, Wf = A2W * g * z, held = t < HOLD_END, gin = ease(t / 0.6), gout = 1 - clamp((t - HOLD_END) / 0.6);
    // facing: his chest anchor lies behind his ground point's x on the side he faces away from (figures-key: chest dx -13 facing right)
    const G0 = h.G(), ch = (G0 && G0.campaign && G0.campaign.duel && G0.campaign.duel.chestAt) || null, face = ch && ch[0] > x ? -1 : 1, AP = (k) => [X + A2[k][0] * face * g * z, Y + A2[k][1] * g * z];
    if (layer === 'ground') {
      // the warm light on the ground round him; after the fall the burial's scorch
      const kl = (700 * z) / (cell('whalo_fire') ? cell('whalo_fire')[7] : 400); D(c, 'whalo_fire', X, Y, t * 0.1, kl, kl * V.KY, 0.45 * clamp(t / 0.8) * out);
      if (down) { const q = clamp(tf / 2.5), kd = (1.3 + 1.3 * q) * z * g; D(c, 'zash', X, Y - 40 * z, 0, kd, kd * 0.8, 0.85 * (1 - clamp((tf - 0.3) / 2.2)) * out);
        if (tf < 0.5) { const kr = (0.9 + 2.2 * ease(tf / 0.5)) * z * g; D(c, 'gshock_0', X, Y, 0, kr, (kr * V.KY) / 0.55, 0.9 * (1 - tf / 0.5)); } }
      return; }
    const W = c.canvas.width, H = c.canvas.height;
    if (held || gout > 0) {
      // the field gives way: a dim warm wash over the whole view (the squads, the foxes leaving above the ring, the rim pieces), so the eye
      // has one place
      const wa = 0.55 * gin * gout; if (wa > 0.01) { const tp = h.top(c); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgb(24,12,10)';
        // (the fall is clipped at the strip's foot; the wash alone reaches above it, the strip a little less)
        if (c.scissor) c.scissor(null); c.globalAlpha = wa * 0.7; c.fillRect(0, 0, W, tp); if (c.scissor) c.scissor([0, tp, W, H]); c.globalAlpha = wa; c.fillRect(0, tp, W, H - tp); c.restore(); c.globalAlpha = 1; }
      // the fire he sits inside (round 3, the lead: "one body of fire, not a fence of flames"): one painted body (zpyre), its foot
      // behind the dais, its tongues leaning in over him, the middle ones well above his crown, smoke and sparks off the top; three
      // paintings cross-faded so it moves, a slow breath in its height. Drawn before him, so none of it crosses him
      const fa = gout * out; if (cell('zpyre_0')) { const kp = (1.75 * Hf) / 730, Yp = Y - 30 * g * z, rise = ease(t / 0.7), fl = now * 2.2, i0 = Math.floor(fl) % 3, fr = fl - Math.floor(fl);
        const kyp = kp * (0.3 + 0.7 * rise) * (1 + 0.035 * Math.sin(now * 3.1)) * topRoom(c, Yp, 760 * kp), sw = 0.012 * Math.sin(now * 1.7), a = 0.97 * clamp(t / 0.25) * fa;
        // (round 3 at 1.49x: the painting's thin places let the lit ground through, the fire washed pink and its dark heart lost) its own
        // shape laid first in dark ox-blood, then the painting on it
        const two = (k) => { D(c, `zpyre_${i0}`, X, Yp, sw, kp, kyp, k * a * Math.min(1, 2 * (1 - fr))); D(c, `zpyre_${(i0 + 1) % 3}`, X, Yp, sw, kp, kyp, k * a * Math.min(1, 2 * fr)); };
        const body = (k) => { if ('silhouette' in c) { c.save(); c.silhouette = [44, 12, 9]; two(k); c.silhouette = null; c.restore(); } two(k); };
        // (round 4: the smoke cut flat at the sky strip's foot hung like grey rain) faded out over a band above the strip, in six steps
        const tp = h.top(c), bd = 0.07 * H; if (c.scissor) { c.scissor([0, tp + bd, W, H]); body(1); for (let s = 0; s < 6; s++) { c.scissor([0, Math.round(tp + (bd * s) / 6), W, Math.round(tp + (bd * (s + 1)) / 6)]); body((s + 0.5) / 6); } c.scissor([0, tp, W, H]); } else body(1); }
      // embers going up at his sides (screen), off his figure (he is drawn over them)
      c.globalCompositeOperation = 'screen'; for (let j = 0; j < 4; j++) { const s2 = j % 2 ? 1 : -1, Xe = X + s2 * (Wf + (30 + 45 * (j >> 1)) * z), Ye = Y - 60 * z - ((now * (55 + 15 * j) + j * 90) % 360) * z;
        D(c, 'zember', Xe, Ye, now * 0.2 + j, 0.7 * z, 0.7 * z, 0.8 * gin * fa * hud(c, Xe, Ye)); } c.globalCompositeOperation = 'source-over';
      // him, over all of it, at full strength
      const U = held ? fallen() : null, draw = h.figs();
      if (U && draw) { const mul0 = c.alphaMul; if (typeof mul0 === 'number') c.alphaMul = 1;
        // (round 2: a flat silhouette rim read as a cut-out's border; round 3: the soft glow behind his chest read as a disc at 1.49x:
        // gone, the fire's own dark heart is behind him)
        try { c.globalAlpha = 1; draw(c, U); } catch (e) { /* a figure that cannot be drawn again is left to the figures' own pass */ } c.globalAlpha = 1; if (typeof mul0 === 'number') c.alphaMul = mul0;
        // (round 3: the gold glints on the 碧圭 and the crown read as two rings round his head at 1.49x: gone)
        } }
    if (!down) return;
    if (!thudDone && tf > 0.3) { thudDone = true; kick(18); h.hold(0.06); }
    // the beams come down on him once he has been seen: four, staggered, crossing as they fall, burning; then they lie burning and fade
    const C = cell('zbeam'); if (C) for (let j = 0; j < 4; j++) { const tj = tf - 0.1 - j * 0.06; if (tj < 0) continue; const fallq = ease(tj / 0.28), lie = (j - 1.5) * 0.35 + (j % 2 ? 0.45 : -0.45), L = (Wf * 2.6) * (1 + 0.15 * (j % 3)),
        cx = X + (j - 1.5) * Wf * 0.35, cy = Y - Hf * 0.45 + (j % 2) * 16 * z - (1 - fallq) * (Y + 200 * z), a = clamp(tj / 0.05) * (1 - clamp((tf - 1.6) / 1.2)) * out;
      D(c, 'zbeam', cx - Math.cos(lie) * L / 2, cy - Math.sin(lie) * L / 2, lie, L / C[7], 0.5 * z * g * 1.5, a); }
    c.globalCompositeOperation = 'screen'; { const q = clamp((tf - 0.3) / 1.4), k = (1.2 + 1.6 * ease(q)) * z * g; if (tf > 0.3) D(c, 'zember', X, Y - Hf * 0.5 - 120 * q * z, q, k, k, 0.95 * (1 - q) * out); } c.globalCompositeOperation = 'source-over';
    // the smoke going up after (pale ink over the fire)
    if (tf > 0.7) { const q = clamp((tf - 0.7) / 1.8); for (let j = 0; j < 3; j++) { const k = (1.4 + 0.9 * q + j * 0.2) * z * g; D(c, 'ydust', X + (j - 1) * 80 * z, Y - (Hf * 0.8 + j * 60 * z + 240 * q * z), j, k, k, 0.7 * Math.sin(Math.PI * q) * out * hud(c, X, Y - Hf)); } } }

  // after a won run (the page, 11-29: the view is kept behind the end sheet while game.phase is 'won'): the ruin the tower left, held
  // and slowly burning down: the scorch and the warm floor light, the four beams lying where they fell with low fire along them, a few
  // flames on the pile, smoke going up, embers, and the dim warm wash. Nothing falls again. a0 fades it in; age (s) burns it down
  // over half a minute to a steady low fire
  function ruin(c, V, layer, age, x, y, a0) { if (a0 <= 0.004) return; const z = V.z, now = h.now(), g = h.grow() / 1.5, X = V.sx(x), Y = V.sy(y), Hf = A2H * g * z, Wf = A2W * g * z, burn = 1 - 0.5 * clamp(age / 30);
    if (layer === 'ground') { const Cw = cell('whalo_fire'), kl = (700 * z) / (Cw ? Cw[7] : 400); D(c, 'whalo_fire', X, Y, now * 0.05, kl, kl * V.KY, 0.38 * burn * (0.9 + 0.1 * Math.sin(now * 2.3)) * a0);
      const kd = 2.6 * z * g; D(c, 'zash', X, Y - 40 * z, 0, kd, kd * 0.8, 0.6 * a0); return; }
    const W = c.canvas.width, H = c.canvas.height, tp = h.top(c), wa = 0.32 * a0; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgb(24,12,10)';
    if (c.scissor) c.scissor(null); c.globalAlpha = wa * 0.7; c.fillRect(0, 0, W, tp); if (c.scissor) c.scissor([0, tp, W, H]); c.globalAlpha = wa; c.fillRect(0, tp, W, H - tp); c.restore(); c.globalAlpha = 1;
    // a column of smoke going up off the pile (the lead: "a column of smoke"), slow, a loop of five plumes from the pile to the strip,
    // each faded by its own height under the strip
    for (let j = 0; j < 5; j++) { const q = ((now / 9 + j / 5) % 1), k = (1.2 + 1.4 * q) * z * g, Xs = X + Math.sin(j * 2.1) * 30 * z + 50 * q * z, Ys = Y - Hf * 0.55 - (Y - h.top(c) - Hf * 0.55) * q;
      D(c, 'ydust', Xs, Ys, j + q, k, k, 0.62 * Math.sin(Math.PI * Math.min(1, q * 1.3)) * a0 * hud(c, Xs, Ys)); }
    // (round 1: five small flames on the pile read as a picket) the same one body of fire as his end, low over the pile and burning down
    if (cell('zpyre_0')) { const kp = (1.0 * Hf * burn) / 730, Yp = Y - Hf * 0.2, fl = now * 2, i0 = Math.floor(fl) % 3, fr = fl - Math.floor(fl), kyp = kp * (1 + 0.04 * Math.sin(now * 3.1)), sw = 0.012 * Math.sin(now * 1.7), a = 0.9 * a0;
      const two = () => { D(c, `zpyre_${i0}`, X, Yp, sw, kp * 1.3, kyp, a * Math.min(1, 2 * (1 - fr))); D(c, `zpyre_${(i0 + 1) % 3}`, X, Yp, sw, kp * 1.3, kyp, a * Math.min(1, 2 * fr)); };
      if ('silhouette' in c) { c.save(); c.silhouette = [44, 12, 9]; two(); c.silhouette = null; c.restore(); } two(); }
    // the beams as they came to lie (the fall's last pose), over the fire
    const C = cell('zbeam'); if (C) for (let j = 0; j < 4; j++) { const lie = (j - 1.5) * 0.35 + (j % 2 ? 0.45 : -0.45), L = (Wf * 2.6) * (1 + 0.15 * (j % 3)), cx = X + (j - 1.5) * Wf * 0.35, cy = Y - Hf * 0.45 + (j % 2) * 16 * z;
      D(c, 'zbeam', cx - Math.cos(lie) * L / 2, cy - Math.sin(lie) * L / 2, lie, L / C[7], 0.5 * z * g * 1.5, 0.85 * a0); }
    c.globalCompositeOperation = 'screen'; for (let j = 0; j < 4; j++) { const s2 = j % 2 ? 1 : -1, Xe = X + s2 * (30 + 70 * (j >> 1)) * z, Ye = Y - Hf * 0.4 - ((now * (40 + 12 * j) + j * 90) % 320) * z;
      D(c, 'zember', Xe, Ye, now * 0.2 + j, 0.6 * z, 0.6 * z, 0.7 * burn * a0 * hud(c, Xe, Ye)); } c.globalCompositeOperation = 'source-over'; }

  // the begin, the phase beats, the fall: the field gives way; and his last beat's first second
  const duckOn = () => { const now = h.now(); return (fallAt > 0 && now - fallAt < 6.2) || (last && now - lastAt < 3.5) || now - beginAt < 4.2; };
  // his held beat: the player's side down to a dim trace while he is seen
  const deepDuck = () => holdOn();
  const fallLong = () => 6.4;
  return { onEvent, reset, warn, land, lifeOf, groundDraw, overDraw, beat, boundCell, boundFire, fall, duckOn, deepDuck, fallLong, ruin };
}
