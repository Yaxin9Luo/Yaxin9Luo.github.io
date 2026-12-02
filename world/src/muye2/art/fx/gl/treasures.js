// The treasures as wonders from the book, in brushwork (the lead and the user, 2026-11-25: effects are painting in motion,
// strokes a painter's hand made; no pasted pictures, no glow). Strokes come from the brush sheet (wonders.js), the wash from
// the wet-paper simulation (ink.js); everything is drawn through glctx with ordinary source-over.
//   九龙神火罩 (fireCover)  nine fire dragons written in a few strokes of cinnabar and ink (wdrg_*, wdrg_head_*): each is
//       laid in strips along its flight path, so the stroke bends with the flight; it is drawn on head first as it comes
//       down out of the sky; they coil round the burning ground in three tiers (the middle tier turning the other way), the
//       back half behind the figures and the front over them, half lost in pale 祥云 (陈容's 九龙图: never whole); on the
//       ground a broken ring of cinnabar wash (whalo_fire) and a cinnabar wash bleeding into the paper; when the cover
//       lifts they climb away, tail first gone, and break into wash. Evolved: bigger, faster.
//   乾坤圈 (ring)  one circular stroke of gold-ochre (wring_*) turning as it flies, a dry-brush wake behind it (wring_trail_*);
//       evolved, a broken wash halo of gold behind it (whalo_gold)
//   打神鞭 (whip)  a lash (wlash_*): one calligraphic stroke cracking out from beside him to each target and curling, then
//       drawn back; a small brushed talisman (wfu_*) left on each one struck. Evolved, the lash leaps from target to target.
// The stroke effects stand aside (fx/index.js asks has(kind)) once the brush sheet has loaded.
import { createWonders } from './wonders.js';
import { createFinale } from './finale.js';
import { createDuel } from './duel.js';
const TAU = Math.PI * 2;
// the top of the hero's figure above his feet, in world units: what is attached to him (the bell, the crown) hangs just over
// it, never on him. With the 华盖 gone, figures-key's measure (2026-11-26, zoom 1, above his ground point): helmet top 107-111,
// top of the whole figure 136 (the finial of the banner pole at his back). The crown and the bell clear the finial, not just the helmet.
const HERO_TOP = 136;
// a wash bleeding out round a point, in cells of the 256 x 160 sheet: wet ring, pigment at four points, one drop flung
const RING_SCRIPT = [[0.02, 128, 84, 104, 58, 0.5, 0, 0.6, 0.5], [0.12, 60, 84, 14, 9, 1, 1.6, 0.55], [0.18, 196, 84, 13, 8, 1, 1.5, 0.55], [0.24, 128, 40, 12, 7, 1, 1.4, 0.55], [0.3, 128, 128, 15, 9, 1, 1.6, 0.55], [0.5, 220, 40, 2.2, 1.8, 0.6, 1.5, 0.3]];
// water: a soft wet ring with azurite let down thin (the pigment is strong; at full ink it lands as blots)
const WATER_SCRIPT = [[0.02, 128, 84, 112, 62, 0.6, 0, 0.5, 0.5]].concat([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * Math.PI * 2; return [0.1 + i * 0.03, 128 + Math.cos(a) * 92, 84 + Math.sin(a) * 50, 26, 12, 0.85, 0.32, 0.6]; }));   // a ring of thin wash along the wetted ring, never a pool
const BREAK_SCRIPT = [[0.02, 128, 80, 96, 40, 0.55, 0, 0.8], [0.1, 90, 82, 22, 9, 1, 1.3, 0.6], [0.16, 150, 76, 18, 8, 1, 1.1, 0.6], [0.24, 200, 70, 10, 5, 0.9, 1, 0.5], [0.3, 50, 90, 8, 4, 0.9, 0.9, 0.5]];
export function createTreasures(ctx, ink, W = createWonders(), onKick = () => {}, GW = null, onHold = () => {}, warm = (im) => ctx.prewarm && ctx.prewarm(im)) {      // warm: an upload ahead of need (index.js spreads them one a frame); GW: the gods' brush sheet (shock rings, splashes, clods), for the spoils
  // The fight stays readable (the lead, after the user's second play, 2026-11-25): an ordinary cast's paint over the figures is
  // counted each frame, and once the frame's ordinary paint passes a few percent of the screen every later stroke is drawn
  // fainter (grow by number, reach and speed; never by thickness and opacity). The great moments are left out of the count.
  const Wsrc = W, COVER = 0.05; let budgetOn = false, cov = 0, covMax = 1;
  W = Object.create(Wsrc);
  W.draw = (c, name, X, Y, rot, kx, ky, a, u0 = 0, u1 = 1) => { if (budgetOn && a > 0) { const C = Wsrc.cell(name);
      if (C) { cov += Math.abs(C[7] * kx * C[8] * ky) * (u1 - u0) * 0.35 * Math.min(1, a); if (cov > covMax) a *= Math.max(0.15, covMax / cov); } }
    return Wsrc.draw(c, name, X, Y, rot, kx, ky, a, u0, u1); };
  const covers = new Map(), columns = [], silks = [], lanes = new Map(); let clock = 0, frame = 0, G0 = null, waterAt = -9;
  const PAINTED = { fireCover: 1, ring: 1, whip: 1, sash: 1, fireSpear: 1, pearls: 1, banner: 1, knife: 1, bell: 1, fan: 1, mirror: 1, rope: 1, lotus: 1, tower: 1, zhaoyao: 1, seal: 1 };
  const has = (kind) => W.ready && !!(PAINTED[kind] || BOSS_SIG[kind]);
  function onEvent(e) {
    finale.onEvent(e, G0); duel.onEvent(e, G0);
    if (e.type === 'hit' && e.id === 'bloodBlade') { bladeHits.push({ x: e.x, y: e.y, at: clock }); if (bladeHits.length > 40) bladeHits.shift(); }
    if (e.type === 'hit' && e.take && (e.id === 'boneBanner' || e.id === 'fiveLights')) { takes.push({ id: e.id, x: e.x, y: e.y, at: clock }); if (takes.length > 24) takes.shift(); }
    if (e.type === 'weary') { wearyAt.set(e.id, clock); return; }
    if (e.type === 'cured') { cures.push({ x: e.x, y: e.y, at: clock }); if (cures.length > 4) cures.shift(); return; }
    if (e.type === 'hit' && e.id === 'ring' && !e.dot) { if (RR.ready && ringMarks.length < 8) ringMarks.push({ x: e.x, y: e.y, at: clock, v: frame % 2 }); if (ringHits.length >= 6) return; ringHits.push({ x: e.x, y: e.y, at: clock, v: frame % 2, dx: e.x - (e.fromX ?? e.x - 1), dy: e.y - (e.fromY ?? e.y) }); return; }
    if (e.type === 'catch' && e.id === 'ring') { if (ringCatches.length < 4) ringCatches.push({ at: clock }); return; }
    if (e.type === 'cast' && e.id === 'whip') { const ts = e.targets || [{ x: e.x, y: e.y }], ev = !!e.evolved, h = G0 && G0.hero;
      // 打神鞭: a lash cracks out from beside him to each target (evolved, 封神: the lash leaps on from target to target);
      // it never starts over him, and nothing of it stays over him
      ts.forEach((p, i) => { let ax, ay; if (i && ev) { ax = ts[i - 1].x; ay = ts[i - 1].y; } else if (h) { const d = Math.hypot(p.x - h.x, p.y - h.y) || 1; ax = h.x + (p.x - h.x) / d * 75; ay = h.y + (p.y - h.y) / d * 75; } else { ax = p.x - 200; ay = p.y; }
        columns.push({ ax, ay, x: p.x, y: p.y, at: clock + i * (ev ? 0.06 : 0.035), ev, side: i % 2 ? 1 : -1, v: i % 3 }); }); }
    if (e.type === 'cast' && e.id === 'sash') { const h = G0 && G0.hero, ev = !!e.evolved || (e.angle || 0) >= 359; turn = -turn;
      silks.push({ at: clock, x: e.x, y: e.y, dx: h ? e.x - h.x : 0, dy: h ? e.y - h.y : 0, follow: !e.fixed, R: e.radius || 165, ang: ev ? TAU : ((e.angle || 120) * Math.PI) / 180, dir: e.dir || 0, ev, turn, lv: e.level || 1, life: ev ? 1.2 : 0.8, v: silks.length % 2 });
      /* no wet wash under the silk: at the page's scale its drops read as a ring of pools (the lead, twice); the water bands carry the water */ }
    if (e.type === 'cast' && e.id === 'fireSpear') { const L = e.length || 230, ev = !!e.evolved, d = e.dir || 0, k = 0.5 + 0.2 * Math.min(1.5, (e.width || 34) / 34 - 1) + (ev ? 0.15 : 0);
      // the rules (sim/shapes.js doLine) cast the evolved forks as lines of their own from the main line's tip (e.fork). With the brush
      // sheet: the main thrust is the full stroke from his hand (one at a time), and each fork leaves the tip as a smaller thrust a beat
      // after the main stroke arrives (2026-12-01, the treasures-done list: two more were drawn from his hand for every cast, forks
      // included, so a fan of six burst at the tip)
      if (SF.ready && e.fork) { const main = thrusts.find((q) => q.paint && !q.fork && clock - q.at < 0.05 && Math.hypot(q.x + Math.cos(q.d) * q.L - e.x, q.y + Math.sin(q.d) * q.L - e.y) < 30);
        thrusts.push({ at: clock + (main ? 0.1 : 0), x: e.x, y: e.y, d, L, k: k * 0.45, v: thrusts.length % 2, paint: !!main, fork: true, w: (e.width || 34) * 0.33 }); }
      else thrusts.push({ at: clock, x: e.x, y: e.y, d, L, k, v: thrusts.length % 2, paint: !e.fork && !thrusts.some((q) => q.paint && !q.fork && clock - q.at < 0.45), w: e.width || 34 });   /* (the unions round: several painted jets at once walled off the fight) one painted thrust at a time; the rest stay brush strokes */
      if (!SF.ready && (ev || e.fork)) { const fa = e.forkAngle || 0.45, fl = (e.forkLength || 0.65) * L; for (const s of [-1, 1]) thrusts.push({ at: clock + 0.03, x: e.x, y: e.y, d: d + s * fa, L: fl, k: k * 0.8, v: (thrusts.length + 1) % 2 }); }   /* without the pictures, the old brush forks */
      if (ink && ev && !SF.ready && clock - fireAt > 1.2) { fireAt = clock; ink.bloom({ x: e.x + Math.cos(d) * L * 0.5, y: e.y + Math.sin(d) * L * 0.5, w: L * 1.4, splats: BREAK_SCRIPT, pigment: 'fire', life: 3.5, dry: [0.8, 1.5], sink: 2.2, hero: true }); } }
    // the hero's weapons (content/weapons.js): each blow one stroke, leaving from the weapon (until the figures give its tip on the
    // blow frame, 40 units ahead of him along the blow); the stroke effects draw nothing for them
    // the first stretch's bosses: each pattern's blow with a signature in brush, over the stroke module's warning and land
    if (e.type === 'spoilStrike') { spoilEvent(e); return; }
    if (e.type === 'held') heldHow = e.how || 'seize';
    if (e.type === 'land' && e.side === 'shang' && BOSS_SIG[e.id]) sigs.push({ id: e.id, at: clock, x: e.x, y: e.y, d: e.dir || 0, R: e.radius || 100, r0: e.inner || 0, L: e.length || 500, w: e.width || 70, ang: ((e.angle || 36) * Math.PI) / 180, gap: e.gap || 0, v: sigs.length % 2 });
    // the generals: 显圣 (a true form) and 雷震子's dive
    // (显圣 and the true-form feats are gods.js's)
    if (e.type === 'generalSkill' && e.id === 'thunderDive' && !e.trueForm) dives.push({ at: clock, x: e.x, y: e.y, d: e.dir || 0, L: 380 });
    // rank 5, the blessed host (神兵): its skill as the work of immortals, laid over the stroke version
    if (e.type === 'squadSkill' && e.blessed) hosts.push({ id: e.id, at: clock, x: e.x, y: e.y, d: e.dir || 0, el: e.element, targets: e.targets, v: hosts.length % 3 });
    // the eight new treasures (SPEC-CAMPAIGN 2.3)
    // 玲珑宝塔: each cast's own drops (towerDraw keeps one cast's pagodas together; the spacing parts only pagodas of different casts)
    if (e.type === 'cast' && !e.weapon && e.id === 'tower' && e.shape === 'drop') { towerCasts.push({ at: clock, pts: (e.targets || [{ x: e.x, y: e.y }]).map((p) => [p.x, p.y]) }); if (towerCasts.length > 16) towerCasts.shift(); }
    // 杏黄旗: each time the ward takes a hit or is raised (bannerDraw unfurls the banner and bursts the ward)
    if (e.type === 'cast' && e.id === 'banner') { bannerPops.push({ at: clock, ev: !!e.evolved }); if (bannerPops.length > 8) bannerPops.shift(); }
    // 遁龙桩: where each post came down (lotusDraw stands one post per drop)
    if (e.type === 'cast' && !e.weapon && e.id === 'lotus' && e.shape === 'drop') for (const p of e.targets || [{ x: e.x, y: e.y }]) lotusDrops.push({ x: p.x, y: p.y, at: clock });
    // 九龙神火罩: the hood dropped over each target (hoodsDraw)
    if (e.type === 'cast' && !e.weapon && e.id === 'fireCover' && e.shape === 'drop') for (const [i, p] of (e.targets || [{ x: e.x, y: e.y }]).entries()) { const r = e.radius || 78; if (hoods.filter((q) => clock - q.at < 1).length >= HOODS || hoods.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < (q.r + r) * 1.2)) continue; hoods.push({ at: clock + i * 0.03, x: p.x, y: p.y, delay: e.delay || 0.5, r, ev: !!e.evolved, v: i }); }
    if (e.type === 'cast' && !e.weapon && NEW8[e.id]) { const ev = !!e.evolved, d = e.dir || 0;
      if (e.shape === 'drop') for (const [i, p] of (e.targets || [{ x: e.x, y: e.y }]).entries()) news.push({ id: e.id, at: clock + i * 0.04, x: p.x, y: p.y, delay: e.delay || 0.3, r: e.radius || 60, ev, v: i % 2, lv: e.level || 1, n: i, uni: e.id === 'knife' && !!(G0 && G0.build && G0.build.treasures.some((t) => t.id === 'zhanyao')) });
      else news.push({ id: e.id, at: clock, x: e.x, y: e.y, d, R: e.radius || 160, ang: ((e.angle || 120) * Math.PI) / 180, L: e.length || 400, w: e.width || 40, life: e.life || 0.8, sweep: e.sweep || 0, ev, v: news.length % 2 }); }
    if (e.type === 'cast' && e.weapon) { const id = e.id, ev = !!e.evolved; wturn = -wturn;
      const tip = undefined;      // the weapon's tip, read on the blow's first drawn frame (after drawWorld has posed the hero: blowAt is 0)
      if (e.shape === 'line') blows.push({ tip, kind: 'line', at: clock, x: e.x, y: e.y, d: e.dir || 0, L: e.length || 240, k: (e.width || 34) / 34, ev, v: blows.length % 2 });
      else if (e.shape === 'arc') blows.push({ tip, kind: id === 'glaive' || id === 'mountainSplitter' ? 'cleave' : id === 'steelWhip' || id === 'ninefold' ? 'lash' : 'sweep', at: clock, x: e.x, y: e.y, d: e.dir || 0, R: e.radius || 130, ang: ((e.angle || 180) * Math.PI) / 180, ev, turn: wturn, v: blows.length % 2 }); }
  }
  let tipFn = null, turn = 1, fireAt = -9, wturn = 1; const thrusts = [], blows = [];
  // (the tower and the mirror are drawn from the rules' own zones now: towerDraw and mirrorDraw below)
  const NEW8 = { knife: 1, bell: 1, fan: 1, lotus: 1, zhaoyao: 1, seal: 1 }, news = [], prints = [];
  function newsDraw(c, V, G) {
    for (let i = 0; i < news.length; i++) { const o = news[i], t = clock - o.at; if (t < 0) continue;
      const end = o.id === 'seal' ? o.delay + (SL ? 0.55 : 0.22) : o.id === 'tower' ? o.delay + 0.5 : o.id === 'lotus' ? o.delay + 0.45 : o.id === 'knife' ? o.delay + 0.35 : o.id === 'mirror' ? o.life + 0.2 : o.id === 'zhaoyao' ? 0.9 : o.id === 'fan' ? 1.0 : 0.45;   // over the figures under 0.4 s after the blow if (t > end) { news.splice(i--, 1); continue; }
      const X = V.sx(o.x), Y = V.sy(o.y), z = V.z, fade = Math.min(1, (end - t) / 0.25);
      if (o.id === 'seal' && SL) { const M = SL.m['seal-seal'], s0 = t - o.delay, wid = (o.ev ? Math.min(1.2 * o.r, 110) : 1.05 * o.r) * z, k = Math.min(wid / M.w, (Y - c.canvas.height * 0.12) / M.h);   /* (2026-12-01, the treasures-done list: evolved, 1.2 x r was about 200 units tall, towering over him) the evolved seal no wider than 110 units, about one figure tall; its print (sealPrint) still covers the rule's area */
        // 番天印 painted (the treasures audit: a grey crate; in the union a tiny dark arch): the bronze seal with its qilin knob falls in the last
        // 0.16 s, stamps with a squash, stands 0.25 s while the figures in front of it are drawn again over it, lifts and is gone by 0.55 s;
        // its cinnabar print stays on the ground (sealsGround). The hero is always drawn over it.
        if (s0 < -0.16) continue; let yo = 0, sq = 1, a = 1;
        if (s0 < 0) { const u = 1 + s0 / 0.16; yo = (1 - u * u) * 620 * z; }
        else { if (!o.hit) { o.hit = 1; prints.push({ x: o.x, y: o.y, r: o.r, at: clock, v: o.v, ev: o.ev }); onKick(3 + 0.6 * Math.min(6, o.lv)); }
          if (s0 < 0.08) sq = 0.88 + 0.12 * (s0 / 0.08); const l = Math.max(0, (s0 - 0.3) / 0.25); yo = l * l * 520 * z; a = 1 - l * l; }
        if (a <= 0.004) continue; c.setTransform(k, 0, 0, k * sq, X, Y - yo); c.globalAlpha = a; c.drawImage(SL.img['seal-seal'], -M.cx, -M.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
        if (figs && yo < 30 * z) frontOf(c, o, (M.w * k) / z, (M.h * k) / z); continue; }
      if (o.id === 'seal') { const k = (o.ev ? 0.46 : 0.4) * z, s0 = t - o.delay;      // a figure and a half wide whatever its reach: the print on the ground shows the reach      // 番天印 in brush: it drops in a blink, strikes, is gone; the print stays on the ground
        if (s0 < -0.1) continue; if (s0 < 0) { const u = 1 + s0 / 0.1; W.draw(c, 'wseal', X, Y - (1 - u * u) * 340 * z, 0, k, k, 0.9 * veil(V, X, Y - 60 * z)); continue; }
        if (!o.hit) { o.hit = 1; prints.push({ x: o.x, y: o.y, r: o.r, at: clock, v: o.v, ev: o.ev }); onKick(3 + 0.6 * Math.min(6, o.lv)); }
        W.draw(c, 'wseal', X, Y, 0, k, k * (s0 < 0.04 ? 0.92 : 1), Math.max(0, 1 - s0 / 0.12) * veil(V, X, Y - 60 * z)); continue; }
      if (o.id === 'knife') { const d = o.delay, h = G0 && G0.hero;                                     // 斩仙飞刀 (round 2: the old one a bare stick; the new light at 66 units long read as a sliver: 105, 120 evolved)
        // 陆压's gourd at the hero's shoulder on the target's side (never over his head); from its mouth the white light with eyes and wings
        // rises, flies an arc to hang over the target's head, turns point-down (「請寶貝轉身」), and drops through his neck at the rule's moment
        if (!KN) continue; const side = h && o.x < h.x ? -1 : 1, GX = h ? V.sx(h.x + side * 58) : X, GY = h ? V.sy(h.y) - 112 * z : Y - 300 * z, Gm = KN.m['knife-gourd'], gk = (44 * z) / Gm.h;
        if (o.n === 0) { const ga = Math.min(1, t / 0.08) * Math.max(0, 1 - Math.max(0, t - d - 0.1) / 0.2); kpic(c, 'knife-gourd', GX, GY + Gm.h * gk, side * 0.35 * Math.min(1, t / 0.12), gk, gk, ga, Gm.cx, Gm.h); }
        const Fm = KN.m['knife-fly'], fk = ((o.uni ? 170 : o.ev ? 120 : 105) * z) / Fm.w,   /* (2026-12-01, the treasures-done list) in 照妖斩仙 the lights are larger, 170 units, so they hold their own against the mirror's fan */ HX = X + (o.n % 2 ? 1 : -1) * Math.min(o.n, 2) * 8 * z, HY = Y - 175 * z, NY = Y - 66 * z, u = t / d;
        if (u < 0.5) { const q = u / 0.5, e2 = q * q * (3 - 2 * q), mx = (GX + HX) / 2, my = Math.min(GY, HY) - 120 * z, bx = (1 - e2) * (1 - e2) * GX + 2 * (1 - e2) * e2 * mx + e2 * e2 * HX, by = (1 - e2) * (1 - e2) * GY + 2 * (1 - e2) * e2 * my + e2 * e2 * HY;
          const tx = 2 * (1 - e2) * (mx - GX) + 2 * e2 * (HX - mx), ty = 2 * (1 - e2) * (my - GY) + 2 * e2 * (HY - my); kpic(c, 'knife-fly', bx, by, Math.atan2(ty, tx), fk * (0.5 + 0.5 * Math.min(1, q * 2)), fk * (0.5 + 0.5 * Math.min(1, q * 2)), Math.min(1, q * 4) * (o.uni ? Math.max(0.4, veil(V, bx, by)) : 1)); }
        else if (u < 0.82) { const q = (u - 0.5) / 0.32, e2 = q * q * (3 - 2 * q), rot0 = Math.atan2(HY - (Math.min(GY, HY) - 120 * z), HX - (GX + HX) / 2); kpic(c, 'knife-fly', HX, HY + Math.sin(t * 18) * 3 * z, rot0 + (Math.PI / 2 - rot0) * e2, fk, fk, o.uni ? Math.max(0.4, veil(V, HX, HY)) : 1); }   /* the union's larger light thins over him like the other effects */
        else if (u < 1) { const q = (u - 0.82) / 0.18; kpic(c, 'knife-fly', HX, HY + (NY - HY) * q * q, Math.PI / 2, fk, fk, o.uni ? Math.max(0.4, veil(V, HX, HY + (NY - HY) * q * q)) : 1); }
        else W.draw(c, `wcut_${o.v}`, X, NY + 30 * z, 0, (o.ev ? 1.2 : 0.9) * z, (o.ev ? 1.2 : 0.9) * z, fade * Math.min(1, (t - d) / 0.03));
        continue; }
      if (o.id === 'lotus' && LP) { const s0 = t - o.delay; if (s0 < -0.16 || s0 >= 0) continue;   // 遁龙桩 painted: the post falls in the last 0.16 s; then lotusDraw holds it from the rules' bind zone
        const M = LP.m['lotus-post'], kp = ((o.ev ? 120 : 108) * z) / M.h, u = 1 + s0 / 0.16; c.setTransform(kp, 0, 0, kp, V.sx(o.x + 16), V.sy(o.y - 8) - (1 - u * u) * 560 * z); c.globalAlpha = 1; c.drawImage(LP.img['lotus-post'], -M.cx, -M.cy); c.setTransform(1, 0, 0, 1, 0, 0); continue; }
      if (o.id === 'lotus') { const u = Math.min(1, t / o.delay), k = (o.r / 60) * 0.7 * z;              // 遁龙桩: the post comes down, three gold rings close round it
        W.draw(c, 'wpost', X, Y - (1 - u * u) * 500 * z, 0, k, k, fade); if (u >= 1) { const q = Math.min(1, (t - o.delay) / 0.15); for (let r = 0; r < 3; r++) { const kr = (o.r / 62) * (1.8 - 1.0 * q) * z * (1 - r * 0.08); W.draw(c, `wringt_${r % 2}`, X, Y - (20 + r * 55) * k, 0, kr, kr * 0.35, fade * Math.max(0, 1 - Math.max(0, t - o.delay - 0.25) / 0.15)); } } continue; }
      if (o.id === 'mirror') { const dd = o.d + o.sweep * t, mx = V.sx(o.x + Math.cos(dd) * 90), my = V.sy(o.y + Math.sin(dd) * 90) - 50 * z, a = Math.min(1, t / 0.06) * Math.max(0, 1 - Math.max(0, t - 0.2) / 0.15);   // 阴阳镜: the mirror held out beside him for a moment (its light runs along the ground: lightsGround)
        if (a > 0) W.draw(c, 'wmirror', mx, my, 0, 0.7 * z, 0.7 * z, a * veil(V, mx, my)); continue; }
      const T = Math.min(1, t / 0.18), a = Math.min(1, t / 0.04) * fade, span = Math.min(Math.PI * 2, o.ang), a0 = o.d - span / 2;
      if (o.id === 'bell' && BL) { const h = G0 && G0.hero, hh = h || o, sd = h && h.facing < 0 ? -1 : 1, Bm = BL.m['bell-bell'], kb = ((o.ev ? 58 : 50) * z) / (Bm.h * 0.86), ab = Math.min(1, t / 0.05) * Math.max(0, 1 - Math.max(0, t - 0.6) / 0.2);
        // 落魂钟 painted (the treasures audit: the bell was a small cell over his head, unseen; the house rule, nothing over his head): the
        // bronze bell hangs at his side on the side he faces, 90 units out, and swings as it peals; its toll rolls out in dry rings, broader
        // than before; each foe it stuns lets his soul rise over his head until he comes to (soulsDraw)
        if (!o.scanned && t >= 0.03) { o.scanned = 1; soulScan(o); }
        if (ab > 0.004) { const rot = Math.sin(t * 17) * 0.28 * Math.max(0, 1 - t / 0.75), cs = Math.cos(rot), sn = Math.sin(rot); c.setTransform(cs * kb, sn * kb, -sn * kb, cs * kb, V.sx(hh.x + sd * 90), V.sy(hh.y) - 100 * z); c.globalAlpha = ab; c.drawImage(BL.img['bell-bell'], -Bm.cx, -Bm.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
        for (let r = 0; r < (o.ev ? 4 : 3); r++) { const tr = t - r * 0.09; if (tr < 0) continue; const R = o.R * (0.3 + 0.75 * Math.min(1, tr / 0.4)); ribbon(c, `wtoll_${(r + o.v) % 2}`, (s) => [V.sx(o.x + Math.cos(a0 + span * s) * R), V.sy(o.y + Math.sin(a0 + span * s) * R) - 20 * z], 1.9 * z, a * (1 - Math.min(1, tr / 0.7)), 0, 1, Math.max(6, Math.round(span * 5)), V); } continue; }
      if (o.id === 'bell') { const crowned = G0 && G0.build && (G0.build.spoils || []).some((q) => q.id === 'goldenCrown'); W.draw(c, 'wbell', X, Y - (HERO_TOP + (crowned ? 95 : 28)) * z, Math.sin(t * 20) * 0.12 * (1 - T), 0.5 * z, 0.5 * z, a);   // 落魂钟: rung just over his head (over the crown when he wears 金霞冠; never over his figure), its toll rolls out in dry rings
        for (let r = 0; r < (o.ev ? 4 : 3); r++) { const tr = t - r * 0.09; if (tr < 0) continue; const R = o.R * (0.3 + 0.75 * Math.min(1, tr / 0.4)); ribbon(c, `wtoll_${(r + o.v) % 2}`, (s) => [V.sx(o.x + Math.cos(a0 + span * s) * R), V.sy(o.y + Math.sin(a0 + span * s) * R) - 20 * z], 0.6 * z, a * (1 - Math.min(1, tr / 0.6)), 0, 1, Math.max(6, Math.round(span * 5)), V); } continue; }
      if (o.id === 'fan') { if (!FN) continue; const h = G0 && G0.hero, hx = h ? h.x : o.x, hy = h ? h.y : o.y;         // 五火七禽扇 (round 2: the old one red scribbles and stick birds)
        // the fan of seven birds' feathers at his shoulder on the cone's side, swept once
        const sd = Math.cos(o.d) < 0 ? -1 : 1, Fm = FN.m['fan-fan'], fk = (56 * z) / Fm.h, fa = Math.min(1, t / 0.06) * Math.max(0, 1 - Math.max(0, t - 0.3) / 0.2);
        fpic(c, 'fan-fan', V.sx(hx + sd * 50), V.sy(hy) - 40 * z, (-0.8 + 1.5 * Math.min(1, t / 0.22)) * sd, fk * sd, fk, fa);
        // the fire: a band of five-coloured flame standing up along the cone's arc, rolling out to its reach, then dying down (veiled
        // round the hero: early, with the cone turned away from the view, the front crossed behind him and was drawn over him)
        const Bm = FN.m['fan-band'], q = Math.min(1, t / 0.38), rr = o.R * (0.22 + 0.78 * (1 - (1 - q) * (1 - q))), hgt = (o.ev ? 62 : 48) * z * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t / 0.55))), ba = Math.min(1, t / 0.05) * Math.max(0, 1 - Math.max(0, t - 0.45) / 0.35);
        const n = Math.max(7, Math.round((span * rr) / 20)), slots = []; for (let k = 0; k < n; k++) { const ang = a0 + span * (k + 0.5) / n; slots.push([V.sx(o.x + Math.cos(ang) * rr), V.sy(o.y + Math.sin(ang) * rr), k]); }
        slots.sort((p, q2) => p[1] - q2[1]); const sw = Bm.w / 10, wd = ((span * rr) / n) * z * 1.8;   /* (round 2: wide slices stepped down the arc's diagonals) */
        for (const [px, py, k] of slots) { const sx0 = ((k * 37 + o.v * 3) % 10) * sw; c.setTransform(wd / sw, 0, 0, hgt / Bm.h, px, py); c.globalAlpha = ba * veil(V, px, py - hgt * 0.5); c.drawImage(FN.img['fan-band'], sx0, 0, sw, Bm.h, -sw / 2, -Bm.h, sw, Bm.h); }
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
        // seven birds of fire fly out of it along the cone (round 1: from close in they covered the hero: from half the reach out, veiled)
        for (let b = 0; b < 7; b++) { const ang = a0 + span * (b + 0.5) / 7, pr = Math.min(1, Math.max(0, (t - b * 0.025) / 0.75)); if (pr <= 0) continue; const r = o.R * (0.45 + 0.8 * pr), bx = V.sx(o.x + Math.cos(ang) * r), by = V.sy(o.y + Math.sin(ang) * r) - (46 + 54 * pr) * z;
          const Bd = FN.m[`fan-bird-${b % 2}`], bk = ((o.ev ? 66 : 54) * z) / Bd.w, fl = Math.cos(ang) < 0 ? -1 : 1, ba2 = Math.min(1, pr * 6) * Math.max(0, 1 - Math.max(0, pr - 0.72) / 0.28) * veil(V, bx, by);
          fpic(c, `fan-bird-${b % 2}`, bx, by, Math.sin(t * 7 + b) * 0.08, bk * fl, bk * (1 + 0.12 * Math.sin(t * 26 + b)), ba2); }
        continue; }
      if (o.id === 'zhaoyao') { const mx = V.sx(o.x + Math.cos(o.d) * 90), my = V.sy(o.y + Math.sin(o.d) * 90) - 50 * z, am = a * Math.max(0, 1 - Math.max(0, t - 0.2) / 0.15);   // 照妖鉴: the mirror turned on them beside him for a moment; its light a fan along the ground (lightsGround)
        if (am > 0 && !ZY) W.draw(c, 'wmirror', mx, my, 0, 0.65 * z, 0.65 * z, am * veil(V, mx, my));
        // the painted mirror held toward them beside him while the light holds (0.6 s), its face 46 units across (not veiled: the
        // 阴阳镜's lesson, the veil hid the held mirror; it stands beside him, never over his head)
        // (round 2, proven on the production build: cast northward, the mirror along the cast stood over his head) it is held at his side
        // toward the cast, where he is now (he rides on), 95 units out, clear of his horse, its face at shoulder height
        if (ZY && t < 0.75) { const M = ZY.m['zhaoyao-mirror'], km = ((o.ev ? 54 : 46) * z) / M.w, al = Math.min(1, t / 0.08) * Math.max(0, 1 - Math.max(0, t - 0.55) / 0.2), fl = Math.cos(o.d) < 0 ? -1 : 1, hh = (G0 && G0.hero) || o, hx = V.sx(hh.x + fl * 95), hy = V.sy(hh.y) - 50 * z;
          c.setTransform(km * fl, 0, 0, km, hx, hy); c.globalAlpha = al; c.drawImage(ZY.img['zhaoyao-mirror'], -M.cx, -M.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; } } } }
  // 斩仙飞刀's pictures (gen/knifepics.prep.mjs -> baked/knife/: 陆压's gourd and the white light with eyes and wings, generated in the
  // figures' hand); drawn in newsDraw's knife branch
  let KN = null; const KNIFE_JSON = new URL('../baked/knife/knife.json', import.meta.url).href, KNIFE_JSON_PICS = { 'knife-gourd': new URL('../baked/knife/knife-gourd.webp', import.meta.url).href, 'knife-fly': new URL('../baked/knife/knife-fly.webp', import.meta.url).href, 'knife-down': new URL('../baked/knife/knife-down.webp', import.meta.url).href };
  fetch(KNIFE_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!KNIFE_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(KNIFE_JSON_PICS[n])).blob()); warm(img[n]); } KN = { m, img }; }).catch((e) => console.warn('treasures: the knife did not load', e));
  function kpic(c, n, X, Y, rot, kx, ky, a, ax = null, ay = null) { const M = KN.m[n], cs = Math.cos(rot), sn = Math.sin(rot); if (a <= 0.004) return;
    // (the lead: pale on pale ground) the light gets a weightier ink outline: itself in ink, a touch larger, under it
    if (n === 'knife-fly' && 'silhouette' in c) { const g = 1.07; c.silhouette = [27, 21, 18]; c.setTransform(cs * kx * g, sn * kx * g, -sn * ky * g, cs * ky * g, X, Y); c.globalAlpha = Math.min(1, a) * 0.8; c.drawImage(KN.img[n], -(ax ?? M.cx), -(ay ?? M.cy)); c.silhouette = null; }
    c.setTransform(cs * kx, sn * kx, -sn * ky, cs * ky, X, Y); c.globalAlpha = Math.min(1, a); c.drawImage(KN.img[n], -(ax ?? M.cx), -(ay ?? M.cy)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  // 五火七禽扇's pictures (gen/fanpics.prep.mjs -> baked/fan/: the fan of seven birds' feathers, two birds of fire, a band of
  // five-coloured fire, generated in the figures' hand); drawn in newsDraw's fan branch, and fanGround for the burning lane
  let FN = null; const FAN_JSON = new URL('../baked/fan/fan.json', import.meta.url).href, FAN_JSON_PICS = { 'fan-fan': new URL('../baked/fan/fan-fan.webp', import.meta.url).href, 'fan-bird-0': new URL('../baked/fan/fan-bird-0.webp', import.meta.url).href, 'fan-bird-1': new URL('../baked/fan/fan-bird-1.webp', import.meta.url).href, 'fan-band': new URL('../baked/fan/fan-band.webp', import.meta.url).href };
  fetch(FAN_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!FAN_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(FAN_JSON_PICS[n])).blob()); warm(img[n]); } FN = { m, img }; }).catch((e) => console.warn('treasures: the fan did not load', e));
  function fpic(c, n, X, Y, rot, kx, ky, a) { const M = FN.m[n], cs = Math.cos(rot), sn = Math.sin(rot); if (a <= 0.004) return;
    c.setTransform(cs * kx, sn * kx, -sn * ky, cs * ky, X, Y); c.globalAlpha = Math.min(1, a); c.drawImage(FN.img[n], -M.cx, -M.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  // the ground the fan left burning (the rules' lane 'burn' zone, src fan): low flames of the same band along it, dying over its life
  function fanGround(c, V) { const zs = G0 && G0.zones; if (!zs || !FN) return; const Bm = FN.m['fan-band'], sw = Bm.w / 6;
    for (const z of zs) { if (z.dead || z.kind !== 'burn' || z.src !== 'fan' || z.shape !== 'lane') continue; const L = z.len || 200, cs = Math.cos(z.dir), sn = Math.sin(z.dir), a = 0.8 * Math.min(1, (z.t || 0) / 0.3) * Math.max(0, 1 - (z.t || 0) / (z.life || 2)), n = Math.max(3, Math.round(L / 40)), off = (z.w || 60) * 0.28;
      for (let row = -1; row <= 1; row++) for (let k = 0; k < n; k++) { const s = (k + 0.5) / n, x = z.x + cs * L * s - sn * off * row, y = z.y + sn * L * s + cs * off * row, X = V.sx(x), Y = V.sy(y), sx0 = ((k * 5 + row + 1 + z.id) % 6) * sw, hg = (14 + 6 * Math.sin((z.t || 0) * 9 + k)) * V.z;
        c.setTransform(((L / n) * V.z * 1.3) / sw, 0, 0, hg / Bm.h, X, Y); c.globalAlpha = a * (row ? 0.75 : 1); c.drawImage(FN.img['fan-band'], sx0, 0, sw, Bm.h, -sw / 2, -Bm.h, sw, Bm.h); } }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  // ---------------------------------------------------------------- 阴阳镜 (the treasures audit: a few thin lines, the evolved second ray
  // missing, drawn from where it was cast though the rule's beam follows him). Painted (baked/mirror/: the bronze mirror with its white
  // and red faces as a taiji; the white ray, death; the red ray, life; gen/mirrorpics.prep.mjs), drawn from the rules' own beam zones (src
  // mirror), so each ray follows him and sweeps as the rule's does: the ray lies on the ground from his feet along the zone, narrow at the
  // mirror and widening to its full width; the second of an evolved pair is the red face's. The mirror is held at his side toward the
  // first ray, over the figures, while it shines.
  let MR = null; const MIRROR_JSON = new URL('../baked/mirror/mirror.json', import.meta.url).href, MIRROR_JSON_PICS = { 'mirror-mirror': new URL('../baked/mirror/mirror-mirror.webp', import.meta.url).href, 'mirror-white': new URL('../baked/mirror/mirror-white.webp', import.meta.url).href, 'mirror-red': new URL('../baked/mirror/mirror-red.webp', import.meta.url).href };
  fetch(MIRROR_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!MIRROR_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(MIRROR_JSON_PICS[n])).blob()); warm(img[n]); } MR = { m, img }; }).catch((e) => console.warn('treasures: the mirror did not load', e));
  function mirrorDraw(c, V, layer) { const zs = G0 && G0.zones; if (!zs || !MR) return; const beams = [];
    for (const z of zs) if (!z.dead && z.kind === 'beam' && z.src === 'mirror') beams.push(z);
    for (const z of beams) { const t = z.t || 0, life = z.life || 2, a = Math.min(1, t / 0.1) * Math.min(1, (life - t) / 0.3), red = beams.some((q) => q !== z && Math.abs((q.t || 0) - t) < 0.02 && q.id < z.id);
      const cs = Math.cos(z.dir), sn = Math.sin(z.dir), L = z.len || 240, Wd = z.w || 34;
      // (round 1: on the ground under the figures the crowd it burns hid it; round 2, the lead: the base ray nearly invisible, pale on pale
      // ground, starting a way off) it leaves the mirror's face at chest height and runs out along the zone; under it the same band in ink a
      // little wider (a firm edge), over it the band opaque, and a gold line of the same band, thin, along its middle its whole length
      if (layer === 'over') { const n = 10, nm = red ? 'mirror-red' : 'mirror-white', M = MR.m[nm], pw = Math.hypot(-sn, cs * V.KY), LIFT = 58, S0 = 58 / L;
        const band = (rgb, wk, al) => { if ('silhouette' in c) c.silhouette = rgb; for (let i = 0; i < n; i++) { const s0 = S0 + (1 - S0) * (i / n), s1 = S0 + (1 - S0) * ((i + 1) / n), X0 = V.sx(z.x + cs * L * s0), Y0 = V.sy(z.y + sn * L * s0) - LIFT * V.z, X1 = V.sx(z.x + cs * L * s1), Y1 = V.sy(z.y + sn * L * s1) - LIFT * V.z, sl = Math.hypot(X1 - X0, Y1 - Y0) || 1, rot = Math.atan2(Y1 - Y0, X1 - X0);
            const kx = (sl * 1.03) / (M.w / n), ky = (Wd * V.z * pw * wk * (0.4 + 0.6 * (i + 0.5) / n)) / M.h, cr = Math.cos(rot), sr = Math.sin(rot);
            c.setTransform(cr * kx, sr * kx, -sr * ky, cr * ky, X0, Y0); c.globalAlpha = al * a * Math.max(0.45, veil(V, (X0 + X1) / 2, (Y0 + Y1) / 2)); c.drawImage(MR.img[nm], M.w * (i / n), 0, M.w / n + 1, M.h, 0, -M.cy, M.w / n + 1, M.h); }
          if ('silhouette' in c) c.silhouette = null; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; };
        band([27, 21, 18], 1.28, 0.85); band(null, 1, 1); band(red ? [236, 190, 120] : [200, 158, 70], 0.14, 0.95); }
      if (layer !== 'over') continue;
      if (red) continue; const Mm = MR.m['mirror-mirror'], k = (40 * V.z) / Mm.h, X = V.sx(z.x + cs * 58), Y = V.sy(z.y + sn * 58) - 58 * V.z;
      // (round 1: veiled like a blow, the mirror vanished at his side: it is his, held out a little way, unveiled)
      c.setTransform(k * (cs < 0 ? -1 : 1), 0, 0, k, X, Y); c.globalAlpha = a; c.drawImage(MR.img['mirror-mirror'], -Mm.cx, -Mm.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  }
  // ---------------------------------------------------------------- 玲珑宝塔 (round 2; the user: the old one "画得粗糙难看", drawn crudely,
  // ugly). The pagoda (round 2 a generated picture, baked/tower/; gone since the user, 2026-12-02, chose brush again) is drawn from the
  // rules' own zones so it stands as long as it crushes:
  //   the fall zone ('fall', src tower, its life the drop's delay): a dry ink ring marks the ground it will crush; in the last 0.26 s the
  //     pagoda drops, fast, from high above
  //   the crush zone ('tower', 2.5 s, 3 s from L4): it lands with a squash, ink cracks run out from its plinth and dust is thrown; it stands
  //     over the held foes for the zone's whole life; in the last 0.35 s it lifts away
  // Its plinth is 0.9 of the crushed circle's width, so the ring shows who is held. Depth (round 1: a band redrawn above head height put
  // soldiers standing behind it in front of its lower storeys): it is drawn over the figures, then the units standing in front of its
  // plinth (south of it, overlapping it on screen) are drawn again over it with the figures' own drawUnitAgain, so the held foes stand at
  // its foot and everything behind it is hidden by it.
  // (2026-12-02; the user: the treasures are ink-and-brush painting again, painted better) the pagoda in brush (gen/tower2.cells.mjs, its
  // own sheet; design in the shared notes, treasures-audit/tower-brush-design.md): 白描 and wash, seven loaded ink eaves; its ring a dry ink
  // circle, a pale shadow gathering as it falls, 泼墨 thrown and 焦墨 cracks where it lands, which stay and dry after it lifts, ink-wash
  // dust at its foot. Everything the rules need below is unchanged; only what is drawn.
  const TW2 = createWonders('tower2'); TW2.loaded.then(() => TW2.image && warm(TW2.image)); const TW2M = { h: 300, foot: 124 }, towerMarks = [];
  let figs = null;
  const T_DROP = 0.26, T_LIFT = 0.35, T_HEAD = 100, landed = new Set(), pagSpots = new Map(), PAGODAS = 3, towerCasts = [];
  function pagoda(c, X, Y, k, ky, a, cut, ev) { if (a <= 0.004) return; if (cut != null) c.scissor([0, 0, c.canvas.width, Math.max(0, cut)]);
    TW2.draw(c, `tw2pagoda_${ev ? 1 : 0}`, X, Y, 0, k, k * ky, Math.min(1, a));
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (cut != null) c.scissor(null); }
  function towerRing(c, V, z, a) { if (a <= 0.01) return; const R = z.r || 70;
    const k = (R / 100) * V.z; TW2.draw(c, `tw2ring_${z.id % 2}`, V.sx(z.x), V.sy(z.y), 0, k, k * V.KY, a); }
  // where a pagoda landed: the 泼墨 thrown round its plinth and the 焦墨 cracks from under it, on the ground; they stay while it stands, and
  // after it lifts the splash pales and the cracks fade last, by 1.2 s
  function towerMarksDraw(c, V) { for (let i = 0; i < towerMarks.length; i++) { const o = towerMarks[i], t = clock - o.at, after = clock - o.end; if (after > 1.2) { towerMarks.splice(i--, 1); continue; }
      const X = V.sx(o.x), Y = V.sy(o.y), k = (o.R / 80) * V.z * (0.8 + 0.2 * Math.min(1, t / 0.12)), vl = Math.max(0.5, veil(V, X, Y));
      const aS = Math.min(1, t / 0.08) * (after <= 0 ? 0.9 : 0.9 * Math.max(0, 1 - after / 0.9)), aC = Math.min(1, t / 0.12) * (after <= 0.3 ? 0.85 : 0.85 * Math.max(0, 1 - (after - 0.3) / 0.9));
      if (o.shown) TW2.draw(c, `tw2land_${o.v}`, X, Y, 0, k, k * V.KY, aS * vl);   /* the 泼墨 only where a pagoda lands (a drop the spacing holds back keeps its ring, cracks and dust: 塔桩镇伏's many drops threw a screen of ink) */
      if (t < 1.2) { const p = t / 1.2, kr = (o.R / 70) * V.z * (0.75 + 0.55 * p), ar = 0.85 * (1 - p) * (1 - p) * vl; for (const sx of [-1, 1]) TW2.draw(c, `tw2roll_${(o.v + (sx > 0 ? 1 : 0)) % 2}`, X + sx * o.R * V.z * (0.55 + 1.1 * p), Y + 6 * V.z, 0, sx * kr, kr, ar); }   /* dust rolling out low along the ground */ const kc = k * 0.7; TW2.draw(c, `tw2crack_${o.v}`, X, Y, 0, kc, kc * V.KY, aC * vl * 0.85); }   /* the cracks smaller than the splash: at its size they scribbled over the troops */
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  function towerDraw(c, V, layer) { const zs = G0 && G0.zones; if (!zs || !TW2.ready) return; if (layer === 'ground') towerMarksDraw(c, V); const list = [];
    for (const z of zs) if (!z.dead && z.src === 'tower' && (z.kind === 'fall' || z.kind === 'tower')) list.push(z);
    if (!list.length) { if (landed.size > 64) landed.clear(); return; } list.sort((p, q) => p.y - q.y);
    // (round 1: two of the evolved three on almost the same spot read as one twin pagoda) towers closer than their width are drawn pushed
    // apart along x, by at most half a radius each; their rings stay where the rules put them
    const off = list.map(() => 0); for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const p = list[i], q = list[j], R = Math.max(p.r || 70, q.r || 70), dx = q.x - p.x;
      if (Math.abs(dx) < R * 1.3 && Math.abs(q.y - p.y) < R * 0.8) { const s = Math.min(R * 0.5, (R * 1.3 - Math.abs(dx)) / 2) * (dx >= 0 ? 1 : -1); off[i] -= s; off[j] += s; } }
    // (the lead: in 塔桩镇伏 five pagodas stood at once, near a wall over the crowd) at most PAGODAS stand at any moment, and none closer to
    // another than a pagoda's width; a zone beyond that keeps its ink ring, its landing cracks and its dust, without the pagoda. Decided
    // once per spot, when its fall begins (the fall zone and the crush zone after it share the spot), and kept for as long as it is there
    // (proven on the production build: the crush zone lands a few units off its fall zone's spot, so an exact key made it a second spot that
    // the spacing then hid, and the pagoda vanished as it landed) a spot is matched by nearness, within 12 units, among those seen this second
    const spotOf = (z) => { for (const [kz, q] of pagSpots) if (Math.abs(q.x - z.x) < 12 && Math.abs(q.y - z.y) < 12) return kz; return null; }, keyOf = (z) => spotOf(z);
    for (const z of list) { const kz = spotOf(z); let d = kz && pagSpots.get(kz); if (d) { d.seen = clock; d.x = z.x; d.y = z.y; continue; } const R = z.r || 70;
      // (the lead: the tower's own three are the treasure's, 三十三天黄金宝塔 shows three) one cast's pagodas are never parted by the spacing:
      // two of its own landing close are drawn pushed apart as twins (below); the spacing holds back only a pagoda near one of another cast,
      // the union's extra drops
      const gi = towerCasts.findIndex((q) => clock - q.at < 2 && q.pts.some(([x, y]) => Math.abs(x - z.x) < 20 && Math.abs(y - z.y) < 20)), grp = gi >= 0 ? towerCasts[gi] : null;
      const up = [...pagSpots.values()].filter((q) => q.show && clock - q.seen < 0.1);
      const show = up.length < PAGODAS && !up.some((q) => (!grp || q.grp !== grp) && Math.abs(q.x - z.x) < 1.8 * Math.max(R, q.r) && Math.abs(q.y - z.y) < Math.max(R, q.r));
      pagSpots.set(`${z.id}:${Math.round(z.x)},${Math.round(z.y)}`, { show, seen: clock, x: z.x, y: z.y, r: R, grp }); }
    for (const [kz, d] of pagSpots) if (clock - d.seen > 1) pagSpots.delete(kz);
    // (the lead, after the production proof: the hood's rule on a figure two and a half tall hid nearly every pagoda round a swarmed hero) no
    // pagoda only where he would stand inside its footprint: his feet within its plinth's circle (0.9 of the crush radius) and his own 20
    // units. Tested on every frame of its fall (he rides on), fixed once it has landed; that spot keeps its ring, cracks and dust. Anywhere
    // else it stands and he is drawn over it, as before
    const hh = G0 && G0.hero; if (hh) for (const z of list) { const d = pagSpots.get(keyOf(z)); if (!d || !d.show || z.kind !== 'fall') continue; if (Math.hypot(hh.x - z.x, hh.y - z.y) < 0.9 * (z.r || 70) + 20) d.show = false; }
    const H = c.canvas.height, M = TW2M, Hx = V.hero;
    for (const [n, z] of list.entries()) { const shown = (pagSpots.get(keyOf(z)) || {}).show; const X = V.sx(z.x + off[n]), Y = V.sy(z.y), R = z.r || 70, kFoot = (0.9 * 2 * R * V.z) / M.foot, evT = !!z.evolved, k = evT ? Math.min(kFoot, (240 * V.z) / M.h, Math.max((150 * V.z) / M.h, (Y - H * 0.14) / M.h)) : Math.max(kFoot * 0.6, Math.min(kFoot, (Y - H * 0.14) / M.h)),   /* (2026-12-01, the treasures-done list: sized by its footprint the evolved pagoda stood about 500 units, its top off the view) the evolved pagoda no taller than 240 units, and lower near the top of the view; the footprint, the crush and the hero-inside rule are unchanged */ t = z.t || 0, life = z.life || 1;
      // with the hero behind it, the part over the figures is thinned a little so he is never lost (round 1: 0.45 read as a grey ghost)
      const onHero = Hx && Math.abs(Hx[0] - X) < M.foot * k * 0.55 && Hx[1] < Y + 20 * V.z && Hx[1] > Y - M.h * k ? 0.7 : 1;
      if (z.kind === 'fall') { if (layer === 'ground') { towerRing(c, V, z, 0.5 * Math.min(1, t / Math.max(0.1, life - T_DROP)));
          { const g = Math.min(1, t / Math.max(0.1, life)), beat = Math.max(0, (t - (life - 0.07)) / 0.07), ks = (R / 100) * V.z * (0.5 + 0.5 * g) * (1 + 0.12 * beat); TW2.draw(c, 'tw2shadow', X, Y, 0, ks, ks * V.KY * (1 - 0.18 * beat), 0.8 * g + 0.2 * beat); } }   /* the beat before it lands: darker, pressed flat */
        const u = (t - (life - T_DROP)) / T_DROP; if (u >= 0 && layer === 'over' && shown) pagoda(c, X, Y - (1 - u * u) * 900 * V.z, k, 1.04, 1, null, evT); continue; }
      // the crush zone: landed, standing, lifting
      if (!landed.has(z.id)) { landed.add(z.id); onKick(5 + Math.min(4, (z.level || 1) * 0.6)); towerMarks.push({ x: z.x + off[n], y: z.y, R, at: clock, end: clock + Math.max(0.5, life - t), v: z.id % 2, shown: !!shown }); }
      const lift = Math.max(0, (t - (life - T_LIFT)) / T_LIFT), yo = lift * lift * 760 * V.z, sq = t < 0.12 ? 0.9 + 0.1 * Math.min(1, t / 0.12) : 1, fade = 1 - Math.max(0, (lift - 0.6) / 0.4);
      if (layer === 'ground') { towerRing(c, V, z, 0.9 * (1 - lift));
        if (t < 0.8) { const p = t / 0.8, kd = (R / 70) * V.z * (1 + 0.6 * p); for (const sx of [-1, 1]) TW2.draw(c, `tw2dust_${(z.id + (sx > 0 ? 1 : 0)) % 2}`, X + sx * R * 0.75 * V.z * (1 + 0.4 * p), Y + 4 * V.z, 0, sx * kd, kd, 0.85 * (1 - p)); }
        if (lift <= 0 && !figs && shown) pagoda(c, X, Y, k, sq, 1, null, evT); continue; }
      if (!shown) continue;
      // over: whole, then the units in front of its plinth again over it (without the figures' drawer: the old band above head height)
      if (lift > 0) { pagoda(c, X, Y, k * (1 + 0.04 * lift), 1, 0.4 * (1 - lift) * onHero, null, evT); pagoda(c, X, Y - yo, k, 1, fade * onHero, null, evT); continue; }   /* (leaving as wash: a pale ghost stays where it stood and fades) */
      if (!figs) { pagoda(c, X, Y, k, sq, onHero, Y - T_HEAD * V.z, evT); continue; }
      pagoda(c, X, Y, k, sq, 1, null, evT); frontOf(c, z, (M.foot * k) / V.z, M.h * k / V.z); }
  }
  function frontOf(c, z, footW, tall) { const g = G0, us = [], half = footW / 2 + 40, deep = tall / (0.62) + 40;
    for (const u of [g.hero, ...(g.foes || []), ...(g.allies || [])]) { if (!u || u.state === 'dead' || u.state === 'away') continue; const dy = u.y - z.y, hero = u === g.hero; if (Math.abs(u.x - z.x) > half + (u.r || 12) || dy > deep || (dy <= 0 && !(hero && dy > -deep))) continue; us.push(u); }
    // (the hero is drawn over it even from behind: he is never lost under it)
    if (!us.length) return; us.sort((p, q) => (p === g.hero) - (q === g.hero) || p.y - q.y); const m0 = c.alphaMul; c.alphaMul = 1;
    try { for (const u of us.slice(0, 48)) figs(c, u); } catch (e) { /* a unit the figures cannot draw again is left as drawn */ } c.alphaMul = m0; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  }
  // ---------------------------------------------------------------- 捆仙绳 (the treasures audit: its effect drew nothing; the rules hold the
  // foes in a lane 'bind' zone that ropesDraw skips). A painted rope (baked/rope/: a braided cord of golden-ochre silk, red tassels;
  // gen/ropepics.prep.mjs), drawn from the rules' own lane bind zones (src rope):
  //   the throw: the rope flies out along the lane at waist height in 0.14 s, lies taut a moment, and is gone by 0.5 s
  //   the hold: as it passes each foe on the lane that the rules hold (f.stun), three coils tighten round his waist and stay as long as he
  //     is held; a knot on the first one held
  let RP = null;
  // (each picture its own literal new URL(…, import.meta.url): vite rewrites a templated or folder one, and in a build inlines the small
  // json as a data URI, so no picture's address may be built from the json's)
  const ROPE_JSON = new URL('../baked/rope/rope.json', import.meta.url).href, ROPE_JSON_PICS = { 'rope-span': new URL('../baked/rope/rope-span.webp', import.meta.url).href, 'rope-coil': new URL('../baked/rope/rope-coil.webp', import.meta.url).href, 'rope-knot': new URL('../baked/rope/rope-knot.webp', import.meta.url).href };
  fetch(ROPE_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!ROPE_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(ROPE_JSON_PICS[n])).blob()); warm(img[n]); } RP = { m, img }; }).catch((e) => console.warn('treasures: the rope did not load', e));
  function rpic(c, n, X, Y, rot, kx, ky, a, ax = null, ay = null) { const M = RP.m[n], cs = Math.cos(rot), sn = Math.sin(rot); if (a <= 0.004) return;
    c.setTransform(cs * kx, sn * kx, -sn * ky, cs * ky, X, Y); c.globalAlpha = Math.min(1, a); c.drawImage(RP.img[n], -(ax ?? M.cx), -(ay ?? M.cy)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  function ropeDraw(c, V) { const zs = G0 && G0.zones; if (!zs || !RP) return; const z0 = V.z, WAIST = 42;
    for (const z of zs) { if (z.dead || z.kind !== 'bind' || z.src !== 'rope' || z.shape !== 'lane') continue; const t = z.t || 0, life = z.life || 1, L = z.len || 240, cs = Math.cos(z.dir), sn = Math.sin(z.dir), out = Math.min(1, (life - t) / 0.25);
      // the throw
      if (t < 0.5) { const g = Math.min(1, t / 0.14), fa = 1 - Math.max(0, (t - 0.32) / 0.18), X0 = V.sx(z.x), Y0 = V.sy(z.y) - WAIST * z0, X1 = V.sx(z.x + cs * L * g), Y1 = V.sy(z.y + sn * L * g) - WAIST * z0, len = Math.hypot(X1 - X0, Y1 - Y0);
        // (round 1: one straight quad read as a stiff pole) laid in twelve pieces along a path that snakes in flight and pulls straight as
        // it tightens, thinner
        if (len > 2) { const M = RP.m['rope-span'], N = 12, amp = 14 * z0 * (1 - Math.min(1, Math.max(0, (t - 0.1) / 0.16))), ux = (X1 - X0) / len, uy = (Y1 - Y0) / len, ky = (6.5 * z0) / (M.h * 0.6);
          const P = (s) => { const w = amp * Math.sin(Math.PI * 2 * s + t * 30) * Math.sin(Math.PI * s); return [X0 + (X1 - X0) * s - uy * w, Y0 + (Y1 - Y0) * s + ux * w]; };
          for (let i = 0; i < N; i++) { const s0 = i / N, s1 = (i + 1) / N, [ax, ay] = P(s0), [bx, by] = P(s1), sl = Math.hypot(bx - ax, by - ay) || 1, rot = Math.atan2(by - ay, bx - ax), sx0 = M.w * s0, sw = M.w / N + 1, kx = (sl * 1.04) / (M.w / N), cs2 = Math.cos(rot), sn2 = Math.sin(rot);
            c.setTransform(cs2 * kx, sn2 * kx, -sn2 * ky, cs2 * ky, ax, ay); c.globalAlpha = fa; c.drawImage(RP.img['rope-span'], sx0, 0, sw, M.h, 0, -M.cy, sw, M.h); } c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; } }
      // the hold: coils round each foe on the lane that the rules hold
      let first = true; for (const f of G0.foes || []) { if (f.state === 'dead' || !(f.stun > 0)) continue; const dx = f.x - z.x, dy = f.y - z.y, al = dx * cs + dy * sn, pe = Math.abs(-dx * sn + dy * cs);
        if (al < -(f.r || 12) || al > L + (f.r || 12) || pe > (z.w || 30) / 2 + (f.r || 12)) continue;
        const ta = t - 0.12 - (al / L) * 0.14; if (ta < 0) continue; const M = RP.m['rope-coil'], wid = Math.max(2.4 * (f.r || 14), 46) * (f.heavy ? 1.3 : 1) * z0, tight = 1 + 0.4 * (1 - Math.min(1, ta / 0.12)), k = (wid * tight) / M.w;
        const X = V.sx(f.x), Y = V.sy(f.y) - (f.heavy ? 1.3 : 1) * WAIST * z0;
        rpic(c, 'rope-coil', X, Y, 0, k, k, Math.min(1, ta / 0.08) * out, M.cx, M.h * 0.34);
        if (first) { first = false; const Kn = RP.m['rope-knot'], kk = (wid * 0.42) / Kn.w; rpic(c, 'rope-knot', X + wid * 0.32, Y - 4 * z0, 0, kk, kk, Math.min(1, ta / 0.1) * out); } } }
  }
  // 番天覆地 (evolved): the rules' crush zone ('crush', src seal, 4 s) is held by the cinnabar print lying on it with its cracks for as long
  // as it crushes (round 2: the old field drew grey slabs), strong at the blow and settling to 0.55 so 4 s of red does not shout; the blow's
  // own print gives way to it
  function sealPrint(c, V, x, y, r, a) { const Pm = SL.m['seal-print'], kp = (1.45 * r * V.z) / Pm.w; if (a <= 0.004) return; c.setTransform(kp, 0, 0, kp * V.KY, V.sx(x), V.sy(y)); c.globalAlpha = Math.min(1, a); c.drawImage(SL.img['seal-print'], -Pm.cx, -Pm.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  const crushes = [];
  function sealsGround(c, V) { const z = V.z; crushes.length = 0;
    // (the lead, after the seal landed: in 番天落魂 the prints piled up round him, several at 0.55 each, and the red was loud) drawn oldest
    // first: a print with a newer one lying over it sits at half its strength, and each is capped so the red of the prints over one spot
    // never sums past one fresh print (0.85)
    if (SL && G0 && G0.zones) { for (const q of G0.zones) if (!q.dead && q.src === 'seal' && q.kind === 'crush') crushes.push(q); crushes.sort((p, q) => (q.t || 0) - (p.t || 0));
      const al = crushes.map((q) => { const t = q.t || 0, life = q.life || 4; return (0.55 + 0.3 * Math.max(0, 1 - t / 0.8)) * Math.min(1, t / 0.15) * Math.min(1, (life - t) / 0.5); });
      for (let i = 0; i < crushes.length; i++) { const q = crushes[i], r = q.r || 150; let over = 0;
        for (let j = i + 1; j < crushes.length; j++) { const p = crushes[j]; if (Math.hypot(p.x - q.x, (p.y - q.y) / 0.7) < (r + (p.r || 150)) * 0.72) over += al[j]; }
        const a = over > 0 ? Math.min(al[i] * 0.5, Math.max(0.1, 0.85 - over)) : al[i]; al[i] = a;
        sealPrint(c, V, q.x, q.y, r, a); for (let j = 0; j < 4; j++) { const b = j * 1.57 + 0.4 + q.id, d = r * 0.8; W.draw(c, `wcut_${j % 2}`, V.sx(q.x + Math.cos(b) * d), V.sy(q.y + Math.sin(b) * d), b, 0.7 * z, 0.4 * z, a); } } }
    for (const o of news) { if (o.id !== 'seal') continue; const t = clock - o.at; if (t < 0 || t > o.delay) continue; const u = t / o.delay, k = (o.r / 80) * z * (0.4 + 0.6 * u); W.draw(c, `wscorch_${o.v}`, V.sx(o.x), V.sy(o.y), 0, k, k * 0.7, 0.15 + 0.35 * u * u); }
    for (let i = 0; i < prints.length; i++) { const o = prints[i], t = clock - o.at; if (t > (SL ? 1.4 : 1)) { prints.splice(i--, 1); continue; } const a = SL ? Math.max(0, 1 - Math.max(0, t - 0.9) / 0.5) : t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4, X = V.sx(o.x), Y = V.sy(o.y), k = (o.r / 70) * z * (o.ev ? 1.15 : 1);
      if (SL) { if (crushes.some((q) => Math.hypot(q.x - o.x, q.y - o.y) < 30)) continue;   // the cinnabar print, the reach's width, lying on the ground
        W.draw(c, `wscorch_${o.v}`, X, Y, 0, k * 0.8, k * 0.6, a * 0.5); sealPrint(c, V, o.x, o.y, o.r, 0.85 * a); }
      else { W.draw(c, `wscorch_${o.v}`, X, Y, 0, k, k * 0.8, a); W.draw(c, `wscorch_${1 - o.v}`, X, Y, 1.3, k * 0.7, k * 0.6, a * 0.8); }
      for (let j = 0; j < 4; j++) { const b = j * 1.57 + o.v, d = o.r * 0.75; W.draw(c, `wcut_${j % 2}`, V.sx(o.x + Math.cos(b) * d), V.sy(o.y + Math.sin(b) * d), b, 0.6 * z, 0.35 * z, a); } } }
  // 遁龙桩's pictures (baked/lotus/, gen/lotuspics.prep.mjs): the post and a golden ring, each its own literal URL
  let LP = null; const LOTUS_JSON = new URL('../baked/lotus/lotus.json', import.meta.url).href, LOTUS_JSON_PICS = { 'lotus-post': new URL('../baked/lotus/lotus-post.webp', import.meta.url).href, 'lotus-ring': new URL('../baked/lotus/lotus-ring.webp', import.meta.url).href };
  fetch(LOTUS_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!LOTUS_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(LOTUS_JSON_PICS[n])).blob()); warm(img[n]); } LP = { m, img }; }).catch((e) => console.warn('treasures: the dragon-trapping post did not load', e));
  // the hold, drawn from the rules' bind zones (src lotus, z.unit the held foe, life the hold): the post stands just behind him; three gold
  // rings close round his body in 0.15 s, their far halves behind him and their near halves over him, so he is seen bound to it; at the
  // end the rings spring open and the post lifts away (the last 0.25 s). The units in front of the post are drawn again over it.
  // (the lead, after it landed: the rule holds every foe within the drop's reach, one bind zone each, and each stood a post, so one cast in a
  // crowd planted three or four) one post per drop, at the held foe nearest where it came down; the rings close round every held foe
  const lotusDrops = [];
  function lotusDraw(c, V) { const zs = G0 && G0.zones; if (!zs || !LP) return; const z0 = V.z, H = c.canvas.height, Wc = c.canvas.width, Mp = LP.m['lotus-post'], Mr = LP.m['lotus-ring'];
    while (lotusDrops.length && clock - lotusDrops[0].at > 8) lotusDrops.shift();
    const bearer = new Set(); for (const d of lotusDrops) { let best = null, bd = 1e9; for (const q of zs) { if (q.dead || q.src !== 'lotus' || q.kind !== 'bind' || !q.unit) continue; const dd = Math.hypot(q.unit.x - d.x, q.unit.y - d.y); if (dd < bd && dd < 140) { bd = dd; best = q; } } if (best) bearer.add(best); }
    for (const q of zs) { if (q.dead || q.src !== 'lotus' || q.kind !== 'bind' || !q.unit) continue; const f = q.unit, t = q.t || 0, life = q.life || 2, out = Math.max(0, (t - (life - 0.25)) / 0.25), a = 1 - out * out; if (a <= 0.01) continue;
      const px = f.x + 16, py = f.y - 8, kp = ((q.evolved ? 120 : 108) * z0) / Mp.h, yo = out * out * 420 * z0;
      const post = bearer.has(q) || !lotusDrops.length; if (post) { c.setTransform(kp, 0, 0, kp, V.sx(px), V.sy(py) - yo); c.globalAlpha = a; c.drawImage(LP.img['lotus-post'], -Mp.cx, -Mp.cy); }
      const close = Math.min(1, t / 0.15), wide = ((f.r || 12) * 2 + 30) * z0 * (1.7 - 0.7 * close) * (1 + 0.4 * out), kr = wide / Mr.w, X = V.sx(f.x + 6), Yf = V.sy(f.y);
      const rings = [16, 31, 46].map((hgt) => Yf - hgt * z0);
      for (const half of [0, 1]) { if (half === 1 && figs) frontOf(c, { x: px, y: py }, 40, post ? (Mp.h * kp) / z0 : 60);
        for (const RY of rings) { c.scissor(half ? [0, Math.max(0, RY), Wc, H] : [0, 0, Wc, Math.max(0, RY)]); c.setTransform(kr, 0, 0, kr * 0.8, X, RY); c.globalAlpha = a; c.drawImage(LP.img['lotus-ring'], -Mr.cx, -Mr.cy); }
        c.scissor(null); } }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  // 落魂钟's pictures (baked/bell/, gen/bellpics.prep.mjs): the bell and three souls, each its own literal URL
  let BL = null; const BELL_JSON = new URL('../baked/bell/bell.json', import.meta.url).href, BELL_JSON_PICS = { 'bell-bell': new URL('../baked/bell/bell-bell.webp', import.meta.url).href, 'bell-soul-0': new URL('../baked/bell/bell-soul-0.webp', import.meta.url).href, 'bell-soul-1': new URL('../baked/bell/bell-soul-1.webp', import.meta.url).href, 'bell-soul-2': new URL('../baked/bell/bell-soul-2.webp', import.meta.url).href };
  fetch(BELL_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!BELL_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(BELL_JSON_PICS[n])).blob()); warm(img[n]); } BL = { m, img }; }).catch((e) => console.warn('treasures: the bell did not load', e));
  // 落魂 (the soul falls): each foe the peal stunned (f.stun > 0 within its reach at the peal) lets his soul out, a pale wisp with a sleeping
  // face that rises over his head and sways while he is stunned, and sinks back into him in 0.15 s when he comes to; at most 14, nearest the hero
  // (round 1: pale on the pale figures at 28 units, unseen) 40 units, laid on a blue-grey wash of its own shape so it reads as wash on paper
  const souls = new Map(), SOUL_WASH = [92, 112, 132];
  function soulScan(o) { const fs = G0 && G0.foes; if (!fs) return; for (const f of fs) { if (f.state === 'dead' || !(f.stun > 0) || Math.hypot(f.x - o.x, f.y - o.y) > o.R + 20) continue; const q = souls.get(f); if (q && q.end < 0) continue; souls.set(f, { at: clock + Math.hypot(f.x - o.x, f.y - o.y) / o.R * 0.15, end: -1, v: souls.size % 3 }); } }
  function soulsDraw(c, V) { if (!BL || !souls.size) return; const h = G0 && G0.hero, list = [];
    for (const [f, q] of souls) { if (f.state === 'dead') { souls.delete(f); continue; } if (q.end < 0 && !(f.stun > 0)) q.end = clock; if (q.end >= 0 && clock - q.end > 0.15) { souls.delete(f); continue; } if (clock >= q.at) list.push([f, q]); }
    if (h) list.sort((p, q) => Math.hypot(p[0].x - h.x, p[0].y - h.y) - Math.hypot(q[0].x - h.x, q[0].y - h.y));
    for (const [f, q] of list.slice(0, 14)) { const nm = `bell-soul-${q.v}`, M = BL.m[nm], z = V.z, age = clock - q.at, u = Math.min(1, age / 0.35), back = q.end >= 0 ? Math.min(1, (clock - q.end) / 0.15) : 0, k = (40 * z) / M.h;
      const X = V.sx(f.x) + Math.sin(age * 3 + q.v) * 3 * z, Y = V.sy(f.y) - (58 + 16 * u - 30 * back) * z, a = 0.85 * Math.min(1, age / 0.15) * (1 - back); if (a <= 0.01) continue;
      c.setTransform(k * (f.facing < 0 ? -1 : 1), 0, 0, k, X, Y); c.silhouette = SOUL_WASH; c.globalAlpha = a * 0.5; c.drawImage(BL.img[nm], -M.cx, -M.cy); c.silhouette = null; c.setTransform(k * 0.92 * (f.facing < 0 ? -1 : 1), 0, 0, k * 0.95, X, Y - 1 * z); c.globalAlpha = a; c.drawImage(BL.img[nm], -M.cx, -M.cy); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  // 照妖鉴's picture (baked/zhaoyao/, gen/zhaoyaopics.prep.mjs): the round bronze mirror (round 1: its painted band of light read as a
  // white sheet lying on the ground; the light stays the brush rays of lightsGround)
  let ZY = null; const ZY_JSON = new URL('../baked/zhaoyao/zhaoyao.json', import.meta.url).href, ZY_JSON_PICS = { 'zhaoyao-mirror': new URL('../baked/zhaoyao/zhaoyao-mirror.webp', import.meta.url).href };
  fetch(ZY_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!ZY_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(ZY_JSON_PICS[n])).blob()); warm(img[n]); } ZY = { m, img }; }).catch((e) => console.warn('treasures: the demon-revealing mirror did not load', e));
  // 照妖鉴's reveal (the treasures audit: the rules reveal every foe in the light for 3 s, f.expose/exposeT, and nothing showed who):
  // as the light sweeps out over each foe it caught, he is rimmed, an ink edge and a pale mirror-silver edge round his figure (as 天眼
  // rims in gold), for as long as he stays revealed; at most 12, nearest the hero. Drawn under the figures, so only the edge shows.
  const revealed = new Map(), RV_INK = [30, 24, 20], RV_SILVER = [214, 226, 226], RV8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.71, 0.71], [-0.71, 0.71], [0.71, -0.71], [-0.71, -0.71]];
  function revealScan(o) { const fs = G0 && G0.foes; if (!fs) return; const span = Math.min(Math.PI * 2, o.ang);
    for (const f of fs) { if (f.state === 'dead' || !(f.exposeT > 0)) continue; const dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy); if (d > o.R + 24) continue;
      let da = Math.atan2(dy, dx) - o.d; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > span / 2 + 0.12 && d > 30) continue; revealed.set(f, { at: clock + (d / o.R) * 0.18 }); } }
  // (round 1: in a packed crowd the rims, under the figures, showed only at its outer edge) each revealed foe is also washed over his
  // figure with the mirror's pale silver, a light wash so he is still seen through it: in a crowd the revealed read as the pale ones
  // (round 2: at 0.42 in mirror-silver the washes stacked over a packed crowd into a white fog. The lead, round 3: the thick white rim read
  // as a sticker's cut-out border and the wash as fog. The rim is now a thin line, about 1.5 px of silver with a fine ink line outside it,
  // hugging the figure as 天眼's does; the wash is a cool tint multiplied into the figure, never laid over it, so his own ink stays whole)
  let revealFew = []; const RV_WASH = [168, 196, 214];
  function revealsOver(c, V) { if (!figs || !revealFew.length) return; const m0 = c.alphaMul; c.save(); c.globalCompositeOperation = 'multiply'; c.alphaMul = 1; c.silhouette = RV_WASH;
    try { for (const [f, m] of revealFew) { if (f.state === 'dead' || !(f.exposeT > 0)) continue; c.alphaMul = 0.42 * Math.min(1, (clock - m.at) / 0.12) * Math.min(1, f.exposeT / 0.3); figs(c, f); }   /* (the figures' drawer sets its own globalAlpha: the wash's strength goes through alphaMul) */ } catch (e) { /* left unwashed */ }
    c.silhouette = null; c.alphaMul = m0; c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  function revealsDraw(c, V) { if (!figs || !revealed.size) { revealFew = []; return; } const h = G0 && G0.hero, list = [];
    for (const [f, m] of revealed) { if (f.state === 'dead' || !(f.exposeT > 0)) { revealed.delete(f); continue; } if (clock >= m.at) list.push([f, m]); }
    if (!list.length) { revealFew = []; return; } if (h) list.sort((p, q) => Math.hypot(p[0].x - h.x, p[0].y - h.y) - Math.hypot(q[0].x - h.x, q[0].y - h.y));
    const few = list.slice(0, 12), m0 = c.alphaMul; revealFew = few; c.save(); c.globalCompositeOperation = 'source-over'; c.alphaMul = 1;
    try { for (const [rgb, px] of [[RV_INK, 2], [RV_SILVER, 1.5]]) { c.silhouette = rgb; const off = (px * (V.dpr || 1)) / V.z;   /* css px at any dpr */
      for (const [f, m] of few) { const a = Math.min(1, (clock - m.at) / 0.12) * Math.min(1, f.exposeT / 0.3); if (a <= 0.01) continue; c.alphaMul = a; c.scissor([0, 0, c.canvas.width, Math.max(0, V.sy(f.y) - 3 * (V.dpr || 1))]); for (const [dx, dy] of RV8) figs(c, { ...f, x: f.x + dx * off, y: f.y + dy * off }); } } c.scissor(null); }   /* (round 3: the silver caught his translucent ground shadow and showed as a pale oval at his feet: the rim stops 3 px above the feet) */
    catch (e) { /* a foe the figures cannot draw again is left unrimmed */ }
    c.scissor(null); c.silhouette = null; c.alphaMul = m0; c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  function lightsGround(c, V) { for (const o of news) { const t = clock - o.at; if (t < 0 || (o.id !== 'mirror' && o.id !== 'zhaoyao')) continue; const z = V.z, end = o.id === 'mirror' ? o.life + 0.2 : 0.9, fade = Math.max(0, Math.min(1, (end - t) / 0.25)), a = Math.min(1, t / 0.06) * fade, X = V.sx(o.x), Y = V.sy(o.y);
      if (o.id === 'mirror') { const dd = o.d + o.sweep * t; W.draw(c, `wray_${o.v}`, X, Y, Math.atan2(Math.sin(dd) * V.KY, Math.cos(dd)) - Math.PI / 2, (o.w / 40) * z, (o.L / 600) * z, a * 0.8); continue; }
      if (!o.scanned && t >= 0.03) { o.scanned = 1; revealScan(o); }
      const span = Math.min(Math.PI * 2, o.ang), a0 = o.d - span / 2, T = Math.min(1, t / 0.18); for (let k = 0; k < 5; k++) { const ang = a0 + span * (k + 0.5) / 5; W.draw(c, `wray_${k % 2}`, X, Y, Math.atan2(Math.sin(ang) * V.KY, Math.cos(ang)) - Math.PI / 2, 0.8 * z, (o.R / 600) * z * T, a); } } }   // (round 1 of the rework: a little broader and whole, so the cone reads beside the rims)
  const hosts = [];
  const HOST_LIFE = { mountainWall: 2.0, thousandPoints: 0.7, skyOfArrows: 1.6, mountainThrow: 1.5, ironTide: 1.1, ironFlood: 1.1, fiveTalismans: 1.6, heavenNet: 1.2, twentyFour: 2.2 };
  function hostsDraw(c, V, layer) {
    for (let i = 0; i < hosts.length; i++) { const o = hosts[i], t = clock - o.at, L = HOST_LIFE[o.id] || 1.2; if (t > L) { if (layer === 'over') hosts.splice(i--, 1); continue; }
      const z = V.z, rise = Math.min(1, t / 0.25), out = Math.max(0, (t - L + 0.4) / 0.4), a = (1 - out), X = V.sx(o.x), Y = V.sy(o.y);
      const P = (r, ang, lift = 0) => [V.sx(o.x + Math.cos(ang) * r), V.sy(o.y + Math.sin(ang) * r) - lift * z];
      if (o.id === 'mountainWall') { if (layer === 'ground') { W.draw(c, 'whalo_gold', X, Y, 0, 1.9 * z, 1.9 * z * V.KY, a * 0.8); continue; }    // 不动如山: a ring of peaks rises round them
        for (let k = 0; k < 10; k++) { const ang = (k / 10) * TAU + 0.3, [px, py] = P(250, ang), back = Math.sin(ang) < 0; if (back) continue; W.draw(c, `wpeak_${k % 3}`, px, py + (1 - rise) * 120 * z + out * 80 * z, 0, 0.55 * z * (k % 2 ? 1 : -1), 0.55 * z * rise, a); } continue; }
      if (layer === 'ground') { if (o.id === 'mountainWall' || o.id === 'twentyFour') {} if (o.id === 'mountainWall') continue; if (o.id === 'twentyFour' || o.id === 'fiveTalismans' || o.id === 'heavenNet') W.draw(c, 'whalo_gold', X, Y, clock * 0.2, 1.6 * z, 1.6 * z * V.KY, a * 0.7);
        if (o.id === 'mountainWall' || true) { /* the back half of the peaks, behind the men */ } continue; }
      if (o.id === 'thousandPoints') { for (let k = 0; k < 21; k++) { const tk = t - k * 0.012; if (tk < 0) continue; const ang = o.d + (k / 20 - 0.5) * 1.1;   // 万刃齐发: a fan of fifteen thrusts
          ribbon(c, `wspear_${k % 2}`, (s2) => P(30 + 460 * s2, ang, 34), 1.3 * z, (1 - Math.max(0, (tk - 0.2) / 0.4)), Math.max(0, (tk - 0.16) / 0.3), Math.min(1, tk / 0.08), 6, V); } continue; }
      if (o.id === 'skyOfArrows') { const ts = o.targets && o.targets.length ? o.targets : [{ x: o.x, y: o.y }];        // 遮天箭雨: the sky dark with arrows falling into each cluster
        for (const [ti, p] of ts.entries()) for (let k = 0; k < 30; k++) { const h = ((k * 97 + ti * 31) % 100) / 100, tk = t - h * 0.7; if (tk < 0 || tk > 0.5) continue; const u = tk / 0.5, ang = (k * 2.39996), r = 150 * Math.sqrt(((k * 53) % 100) / 100);
          const ex = V.sx(p.x + Math.cos(ang) * r), ey = V.sy(p.y + Math.sin(ang) * r), sx0 = ex - 160 * z, sy0 = ey - 520 * z; W.draw(c, `warrow_${k % 2}`, sx0 + (ex - sx0) * u, sy0 + (ey - sy0) * u, Math.atan2(ey - sy0, ex - sx0), 1.25 * z, 1.25 * z, a * Math.min(1, u * 4)); } continue; }
      if (o.id === 'mountainThrow') { const u = Math.min(1, t / 1.25), r = 560 * u, [px, py] = P(r, o.d, 140 * Math.sin(Math.PI * u));   // 移山: a mountain flung
        W.draw(c, `wpeak_${o.v}`, px, py, Math.sin(t * 2) * 0.2, 0.6 * z, 0.6 * z, a); continue; }
      if (o.id === 'ironTide' || o.id === 'ironFlood') { const fire = o.id === 'ironFlood';                              // 铁流 / 铁骑: a tide rolling along the charge
        for (let k = 0; k < 3; k++) { const off = (k - 1) * 50, f0 = Math.max(0, t / 0.8 - 0.25), f1 = Math.min(1, t / 0.6); const nx = -Math.sin(o.d), ny = Math.cos(o.d);
          ribbon(c, fire ? `wfanfire_${k % 2}` : `wwave_${k % 2}`, (s2) => [V.sx(o.x + Math.cos(o.d) * 620 * s2 + nx * off), V.sy(o.y + Math.sin(o.d) * 620 * s2 + ny * off) - 8 * z], (fire ? 0.55 : 0.8) * z, a, f0, f1, 10, V); } continue; }
      if (o.id === 'fiveTalismans') { for (let k = 0; k < 5; k++) { const ang = (k / 5) * TAU + t * 2.4, r = 60 + 220 * Math.min(1, t / 0.6), [px, py] = P(r, ang, 70);   // 五雷符: five great talismans wheel out, lines of light between them
          W.draw(c, `wfu_${k % 3}`, px, py, Math.sin(t * 6 + k) * 0.2, 1.4 * z, 1.4 * z, a); const [qx, qy] = P(r, ang + TAU / 5, 70); W.draw(c, `wray_${k % 2}`, px, py, Math.atan2(qy - py, qx - px) - Math.PI / 2, 0.4 * z, (Math.hypot(qx - px, qy - py) / 600), a * 0.8); } continue; }
      if (o.id === 'heavenNet') { const R = 260 * (1 - 0.45 * Math.min(1, Math.max(0, (t - 0.3) / 0.6)));                // 天罗地网: a net of gold lines thrown over them and drawn in
        for (let k = -3; k <= 3; k++) for (const rot of [0.4, -0.4]) { const ox = k * R / 3.5; const cx = V.sx(o.x + Math.cos(rot) * ox), cy = V.sy(o.y + Math.sin(rot + Math.PI / 2) * ox * 0.6);
          W.draw(c, `wray_${(k + 3) % 2}`, cx, cy - R * z * 0.62, rot, 0.7 * z, (R * 2 * 0.62 / 600) * z * Math.min(1, t / 0.2), a); } W.draw(c, 'whalo_gold', X, Y, 0, (R / 150) * z, (R / 150) * z * V.KY, a * 0.9); continue; }
      if (o.id === 'twentyFour') { for (let k = 0; k < 24; k++) { const ang = (k / 24) * TAU, [px, py] = P(270, ang); if (Math.sin(ang) < -0.2) continue;   // 二十四: twenty-four banners stand round them
          W.draw(c, 'wflag', px, py + (1 - rise) * 60 * z, Math.sin(clock * 1.4 + k) * 0.04, 0.18 * z, 0.18 * z * rise, a); } continue; } } }
  // ---------------------------------------------------------------- SPEC-CAMPAIGN 1.11: lasting Shang ground and the hero's states
  // Ground that says "do not stand here" laid under the figures (fire: burnt ground and low flames; plague: dragged sick hair;
  // bone: 卞吉's banner and the ring it seizes within; wind: dry ink streaming down its lane; pillar: the fallen beam), dimmed
  // while the hero is dazzled. The hero's marks over him: held (the rope, or ink closing over him when swallowed), bleed
  // (drops running), dizzy (a spiral over his head), dazzled (ruled light in his eyes), weak (plague hair at his feet).
  const LAST = { fire: 1, plague: 1, bone: 1, wind: 1, pillar: 1 }, hs = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  let heldHow = 'seize';
  function zoneSpots(z, n, f) { for (let k = 0; k < n; k++) { const s1 = hs(z.id * 13 + k), s2 = hs(z.id * 7 + k * 3.1);
      if (z.shape === 'lane') { const L = (z.len || 400) * (k + 0.5) / n, off = (s2 - 0.5) * (z.w || 80) * 0.8; f(z.x + Math.cos(z.dir) * L - Math.sin(z.dir) * off, z.y + Math.sin(z.dir) * L + Math.cos(z.dir) * off, k, s1); }
      else { const r = (z.r || 80) * Math.sqrt(s1) * 0.85, b = s2 * TAU; f(z.x + Math.cos(b) * r, z.y + Math.sin(b) * r, k, s1); } } }
  function lastingDraw(c, V, G, layer) { const zs = G && G.zones; if (!zs) return; const h = G.hero, dim = h && h.dazzled > 0 ? 0.35 : 1, z0 = V.z;
    for (let i = 0; i < zs.length; i++) { const z = zs[i]; if (z.dead || z.side !== 'shang' || !LAST[z.kind]) continue;
      const life = z.life || 5, t = z.t || 0, a = dim * Math.min(1, t / 0.3) * Math.max(0, Math.min(1, (life - t) / 0.6)); if (a <= 0) continue; const X = V.sx(z.x), Y = V.sy(z.y), R = z.r || 80;
      if (z.kind === 'fire') { const n = z.shape === 'lane' ? Math.max(3, Math.round((z.len || 400) / 110)) : Math.max(3, Math.round(R / 30));
        if (layer === 'ground') zoneSpots(z, n, (x, y, k) => W.draw(c, `wscorch_${k % 2}`, V.sx(x), V.sy(y), 0, 0.7 * z0, 0.7 * z0, a * 0.9));
        else zoneSpots(z, n, (x, y, k, s1) => { const f = 0.5 + 0.5 * Math.sin(clock * 9 + k * 2.3); const X1 = V.sx(x), Y1 = V.sy(y); W.draw(c, `wflame_${k % 2}`, X1, Y1, (s1 - 0.5) * 0.15, (Math.sin(clock * 5 + k) > 0 ? 1 : -1) * 0.6 * z0, (0.5 + 0.12 * f) * z0, a * 0.95 * veil(V, X1, Y1)); });
        continue; }
      if (layer !== 'ground' && z.kind !== 'bone' && z.kind !== 'wind') continue;
      if (z.kind === 'plague') { const n = Math.max(4, Math.round(R / 18)); zoneSpots(z, n, (x, y, k) => W.draw(c, `wplague_${k % 2}`, V.sx(x), V.sy(y), 0, 0.75 * z0, 0.75 * z0 * V.KY * 1.6, a * 0.95));
        ribbon(c, `wtoll_${z.id % 2}`, (s2) => [V.sx(z.x + Math.cos(s2 * TAU) * R), V.sy(z.y + Math.sin(s2 * TAU) * R)], 1.2 * z0, a * 0.6, 0, 1, 24, null); continue; }
      if (z.kind === 'pillar') { W.draw(c, 'wbeam', X, Y, (hs(z.id) - 0.5) * 0.5, (R * 3.6 / 340) * z0, 1.3 * z0, a); continue; }
      if (z.kind === 'bone') { if (layer === 'ground') ribbon(c, `wtoll_${z.id % 2}`, (s2) => [V.sx(z.x + Math.cos(s2 * TAU + clock * 0.3) * R), V.sy(z.y + Math.sin(s2 * TAU + clock * 0.3) * R)], 1.6 * z0, a * 0.75, 0, 0.92, 24, null);
        else W.draw(c, 'wbone', X, Y, Math.sin(clock * 1.3 + z.id) * 0.03, 0.62 * z0, 0.62 * z0, a * veil(V, X, Y - 120 * z0)); continue; }
      if (z.kind === 'wind' && layer === 'over') { const L = z.len || 400, w = z.w || 90, d = z.dir || 0;
        for (let k = 0; k < 6; k++) { const off = (k / 5 - 0.5) * w * 0.9, ph = (clock * 0.9 + k * 0.29) % 1, lane = (s2) => [V.sx(z.x + Math.cos(d) * L * s2 - Math.sin(d) * off), V.sy(z.y + Math.sin(d) * L * s2 + Math.cos(d) * off) - (10 + 6 * k) * z0];
          ribbon(c, `wtoll_${k % 2}`, lane, 3.6 * z0, a, Math.max(0, ph - 0.55), ph, 12, V); } } } }
  function statesDraw(c, V, G) { const h = G && G.hero; if (!h || h.fallT > 0) return; const z = V.z, X = V.sx(h.x), Y = V.sy(h.y), head = Y - 118 * z;
    if (h.held > 0) { if (heldHow === 'swallow') { const q = Math.min(1, h.held * 2); for (let k = 0; k < 2; k++) ribbon(c, `wlash_${k}`, (s2) => { const b = k * Math.PI + s2 * Math.PI * 1.15; return [X + Math.cos(b) * 62 * z, Y - 52 * z + Math.sin(b) * 70 * z]; }, 0.55 * z, q, 0, 1, 30, null); }   // 朱子真 has swallowed him: two ink strokes close round him like jaws
      else W.draw(c, `wrope_${Math.floor(clock * 3) % 2}`, X, Y - 10 * z, 0, 0.75 * z, 0.75 * z, Math.min(1, h.held * 3)); }
    if (h.bleed > 0) for (let k = 0; k < 3; k++) { const u = (clock * 0.8 + k / 3) % 1; W.draw(c, 'wdrip', X + [-34, 30, 44][k] * z, Y - (78 - 60 * u) * z, 0, 1.1 * z, 1.1 * z, Math.sin(Math.PI * u)); }
    if (h.bleed > 0) W.draw(c, 'wscorch_1', X, Y + 6 * z, 0, 0.45 * z, 0.35 * z, 0.7);
    if (h.dizzy > 0) W.draw(c, 'wswirl', X, head, 0, (Math.sin(clock * 6) > 0 ? 1 : -1) * 0.8 * z, 0.8 * z, Math.min(1, h.dizzy * 3));
    if (h.dazzled > 0) for (let k = 0; k < 3; k++) W.draw(c, `wray_${k % 2}`, X, head + 14 * z, Math.PI + (k - 1) * 0.45, 0.4 * z, 0.09 * z, Math.min(0.75, h.dazzled * 3));
    if (h.weak > 0) W.draw(c, `wplague_${Math.floor(clock * 2) % 2}`, X, Y + 4 * z, 0, 0.45 * z, 0.45 * z * V.KY * 1.6, Math.min(1, h.weak * 2)); }
  // ---------------------------------------------------------------- spoils (SPEC-CAMPAIGN 2.11): each boss's own power in the hero's hand
  // Every `spoilStrike` in brush, as its boss's own blow was, inside the readability rule: what lasts or spreads lies on the
  // ground under the figures; over them only brief marks (under 0.4 s), never over the hero.
  const spoilFx = [], swallowed = new Map(); let umbrellaR = 0, pipaAt = -9, umbOpen = -9, umbLast = -9;
  // 混元伞 is not held over him (the user, 2026-11-26: a parasol sitting on him is ugly): it opens in the air behind his
  // shoulder when it swallows a shot or gives the light back, stays open while they keep coming, then folds away
  const umbrellaSeen = (o) => { if (clock - umbLast > 1.1) umbOpen = clock; umbLast = clock; };
  // the spoils' own paintings (generated ink-and-colour, fx/gen/spoils.prep.mjs): one per spoil id, the same the panel and
  // the codex show, plus two parts only the field uses (goldWhip1: one whip of the pair; stone: the rock 袁洪 becomes)
  let SPIC = null;
  const spoilsIn = fetch(new URL('../baked/spoils/spoils.json', import.meta.url).href).then((r) => r.json()).then(async (meta) => { const img = {};
    await Promise.all(Object.keys(meta).map(async (n) => { img[n] = await createImageBitmap(await (await fetch(new URL(`../baked/spoils/${n}.webp`, import.meta.url).href)).blob()); }));
    for (const n of Object.keys(img)) warm(img[n]);
    SPIC = { meta, img }; }).catch(() => {});
  // one painting, pivot at its centre of ink, `len` device px across; (ox, oy): a point of the picture in 0..1 put at (X, Y) instead
  function spic(n, X, Y, rot, len, a, flip = 1, ky = 1, ox = null, oy = null, u0 = 0, u1 = 1) { const bm = SPIC && SPIC.img[n]; if (!bm) return false; if (a <= 0.004 || len <= 0) return true;
    const M = SPIC.meta[n], k = len / M.w, cs = Math.cos(rot), sn = Math.sin(rot); let px = M.cx, py = M.cy; if (ox != null) { px = ox * M.w; py = oy * M.h; }
    if (budgetOn) { cov += len * M.h * k * Math.abs(ky) * 0.35 * Math.min(1, a); if (cov > covMax) a *= Math.max(0.15, covMax / cov); }
    ctx.setTransform(cs * k * flip, sn * k * flip, -sn * k * ky, cs * k * ky, X, Y); ctx.globalAlpha = Math.min(1, a); if (u0 > 0 || u1 < 1) ctx.drawImage(bm, M.w * u0, 0, M.w * (u1 - u0), M.h, M.w * u0 - px, -py, M.w * (u1 - u0), M.h); else ctx.drawImage(bm, -px, -py); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; return true; }
  // what each working lasts (s): about half a second where it owns its radius, then it clears (the lead, round 3)
  const SPOIL_LIFE_OF = { qingyunSword: 0.95, goldWhips: 0.65, bloodBlade: 0.75, goldenCrown: 1.1, fiveLights: 1.1, boneBanner: 0.9 };
  const SHAPE_LIFE_OF = { 'yellowBreath:ring': 0.6, 'earthTravel:burst': 0.85, 'earthTravel:dive': 0.6 };
  function spoilEvent(e) { if (e.id === 'hunyuanUmbrella') umbrellaSeen(e); spoilFx.push({ ...e, at: clock, v: spoilFx.length % 2, s: hs(clock * 7.13) }); if (spoilFx.length > 40) spoilFx.shift();
    // a wash let into the wet ground where a working lands (the ink sheets are shared: one per kind every two seconds at most)
    if (e.id === 'bloodBlade') wash('blood', e.x + Math.cos(e.dir || 0) * (e.length || 420) * 0.55, e.y + Math.sin(e.dir || 0) * (e.length || 420) * 0.55, (e.length || 420) * 0.8, 'fire');
    if (e.id === 'plague' && e.shape === 'cloud') wash('plague', e.x, e.y, (e.radius || 170) * 2.2, 'wood');
    if (e.id === 'earthTravel' && e.shape === 'burst') wash('earth', e.x, e.y, (e.radius || 140) * 2, 'earth'); }
  const washAt = {};
  function wash(kind, x, y, w, pigment) { if (!ink || !ink.bloom || clock - (washAt[kind] ?? -9) < 2) return; washAt[kind] = clock; ink.bloom({ x, y, w, splats: BREAK_SCRIPT, pigment, life: 4.5, dry: [0.8, 1.6], sink: 2.2, hero: true }); }
  // the gods' brush sheet (shock rings, splashes, clods, souls), shared from index.js
  const GD = (c, name, X, Y, rot, kx, ky, a) => { if (GW && a > 0.004) GW.draw(c, name, X, Y, rot, kx, ky, a); };
  // the finale's staging (fx/gl/finale.js): the seven of 梅山, the ward, the rout, the gate, the last guard, 纣王's end
  const finale = createFinale({ W, GW, spic, ribbon, veil, ink });
  // the stage-final duels (fx/gl/duel.js), drawn in their own night sheet (gen/duel.cells.mjs)
  const DW = createWonders('duel'); const duelIn = DW.loaded.then(() => warm(DW.image));
  const duel = createDuel({ W, GW, DW, spic, veil, kick: onKick, hold: onHold, prewarm: warm });
  const takes = [], bladeHits = [];      // foes the banner or the five lights took (ghost ink to them, souls up into the light)
  const SPOIL_LIFE = { bite: 0.4, swallow: 0.3, dive: 0.5, ring: 0.5, windfire: 0.55, leap: 0.4, call: 1.4, whips: 0.45, line: 0.35, light: 0.4, flash: 0.6, fan: 0.6, burst: 0.5, banner: 0.6, cloud: 0.5, stone: 2.2 };
  const ease2 = (q) => 1 - (1 - q) * (1 - q), flat = (V) => (V.KY / 0.55) * 0.62;      // a painting laid on the ground: squashed as the ground is
  function spoilsDraw(c, V, G, layer) { const z = V.z, P = (x, y, lift = 0) => [V.sx(x), V.sy(y) - lift * z], h0 = G && G.hero;
    for (let i = 0; i < spoilFx.length; i++) { const o = spoilFx[i], t = clock - o.at, life = o.shape === 'stone' ? (o.time || 2) + 0.4 : SHAPE_LIFE_OF[`${o.id}:${o.shape}`] || SPOIL_LIFE_OF[o.id] || SPOIL_LIFE[o.shape] || 0.5; if (t > life) { if (layer === 'over') spoilFx.splice(i--, 1); continue; }
      const u = t / life, fade = 1 - Math.max(0, (u - 0.6) / 0.4), R = o.radius || 100, brief = Math.max(0, 1 - t / 0.3), grow = ease2(Math.min(1, t / 0.2)), out = Math.max(0, (t - life + 0.35) / 0.35);
      if (o.id === 'qingyunSword') {          // 青云剑: the black wind full of blades (第40回: 「風內有萬千戈矛」), filling its radius round him
        const cx = h0 ? h0.x : o.x, cy = h0 ? h0.y : o.y, [X, Y] = P(cx, cy);
        if (layer === 'ground') {
          // the whirlwind itself, painted: two layers turning against each other, laid on the ground under the figures
          if (spic('fxBlackWind', X, Y, -t * 5 + o.s * 6, 2.2 * R * z * (0.45 + 0.55 * grow), 0.92 * (1 - out), 1, flat(V))) spic('fxBlackWind', X, Y, t * 3.4 + 1, 1.55 * R * z * (0.4 + 0.6 * grow), 0.55 * (1 - out), -1, flat(V));
          else for (let k = 0; k < 8; k++) { const b0 = (k / 8) * TAU + t * 4; ribbon(c, `wlash_${k % 3}`, (s2) => P(o.x + Math.cos(b0 + s2 * 1.3) * (60 + R * s2), o.y + Math.sin(b0 + s2 * 1.3) * (60 + R * s2), 10), 0.7 * z, fade * 0.6, Math.max(0, u * 1.6 - 0.7), Math.min(1, u * 3.5), 12, null); }
          continue; }
        // over: the sword large, riding the wind's edge point first, and blade glints flung round in it
        const b = -1.2 + u * TAU * 1.25, r = R * 0.72 * grow, [XS, YS] = P(cx + Math.cos(b) * r, cy + Math.sin(b) * r, 45);
        spic('qingyunSword', XS, YS, Math.atan2(Math.cos(b) * V.KY / 0.55, -Math.sin(b)) - 0.5, 210 * z, (1 - out) * veil(V, XS, YS));
        for (let k = 0; k < 7; k++) { const bk = (k / 7) * TAU + t * 5.5 + o.s * 6, rk = R * (0.45 + 0.45 * hs(o.s * 31 + k)) * grow, [XK, YK] = P(cx + Math.cos(bk) * rk, cy + Math.sin(bk) * rk, 25 + 30 * hs(k + o.s));
          W.draw(c, `wcut_${k % 2}`, XK, YK, bk + 1.4, 0.55 * z, 0.4 * z, 0.85 * (1 - out) * veil(V, XK, YK)); }
        continue; }
      if (o.id === 'jadePipa' && o.shape === 'windfire') {   // 碧玉琵琶: wind and fire come together on them
        if (t < 0.02 && clock - pipaAt > 1) pipaAt = clock;      // the lute is plucked (drawn by him, below)
        if (layer === 'ground') { ribbon(c, `wfanfire_${o.v}`, (s2) => P(o.x + Math.cos(s2 * TAU + t * 4) * R * 0.8, o.y + Math.sin(s2 * TAU + t * 4) * R * 0.8), 0.75 * z, fade, 0, Math.min(1, u * 3), 18, V);
          for (let k = 0; k < 5; k++) { const b = (k / 5) * TAU + t * 2, [X, Y] = P(o.x + Math.cos(b) * R * 0.35, o.y + Math.sin(b) * R * 0.35); W.draw(c, `wflame_${k % 2}`, X, Y, 0, (k % 2 ? -1 : 1) * 0.55 * z, 0.5 * z * Math.min(1, u * 4), fade); }
          ribbon(c, `wtoll_${o.v}`, (s2) => P(o.x + Math.cos(s2 * TAU) * R * (0.7 + 0.6 * u), o.y + Math.sin(s2 * TAU) * R * (0.7 + 0.6 * u), 12), 0.9 * z, fade * 0.7, 0, 1, 20, V); }
        continue; }
      if (o.id === 'marten' && o.shape === 'bite') {   // the bite: three claw strokes and a splash; devoured, a pool of ink as well
        if (layer === 'over' && t < 0.35) { const [X, Y] = P(o.x, o.y, 40), q = Math.min(1, t / 0.05) * (1 - t / 0.35); for (let k = 0; k < 3; k++) W.draw(c, `wcut_${k % 2}`, X + (k - 1) * 16 * z, Y, 0.9 + k * 0.08, 0.8 * z, 0.8 * z, q * veil(V, X, Y)); GD(c, `gsplash_${o.v}`, X, Y + 30 * z, o.s * 6, 0.35 * z, 0.3 * z, q * veil(V, X, Y)); }
        else if (layer === 'ground' && o.devour) GD(c, `gpool_${o.v}`, V.sx(o.x), V.sy(o.y), 0, 0.3 * z, 0.3 * z * V.KY / 0.55, fade * 0.8);
        continue; }
      if (o.id === 'marten') {                 // 花狐貂's leap: a swift dry stroke to the foe, then the bite (its body is the figures')
        if (layer === 'over') { const [X0, Y0] = P(o.fromX ?? o.x, o.fromY ?? o.y, 40), [X1, Y1] = P(o.x, o.y, 40); if (t < 0.2) ribbon(c, `wlash_${o.v}`, (s2) => [X0 + (X1 - X0) * s2, Y0 + (Y1 - Y0) * s2 - Math.sin(s2 * Math.PI) * 60 * z], 0.9 * z, 1 - 0.5 * t / 0.2, Math.max(0, t / 0.2 - 0.5), Math.min(1, t / 0.08), 10, V); }
        continue; }
      if (o.id === 'callName') {               // 呼名落马: the call goes out from him, the one named is thrown from his seat, and he is stunned
        const f = foeOf(G, o.target), x = f ? f.x : o.x, y = f ? f.y : o.y;
        if (layer === 'ground') { for (let r = 0; r < 3; r++) { const tr = t - 0.3 - r * 0.12; if (tr < 0) continue; const q = Math.min(1, tr / 0.45), rr = 30 + (R - 30) * q; ribbon(c, `wtoll_${(r + o.v) % 2}`, (s2) => P(x + Math.cos(s2 * TAU) * rr, y + Math.sin(s2 * TAU) * rr), 3.6 * z, 1 - q * q, 0, 1, 24, V); } continue; }   // riders near him fall with him: the rings go out over them
        if (h0 && t < 0.5) { const dx = x - h0.x, dy = y - h0.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nb = Math.atan2(uy * V.KY / 0.55, ux);
          // the call: three bold arcs of ink, like the rings of a shout, leaving him (from outside his figure) and widening as they travel to the one named
          for (let r = 0; r < 3; r++) { const q = (t - r * 0.07) / 0.32; if (q <= 0 || q >= 1) continue; const run = 100 + Math.max(60, d - 100) * q, [CX, CY] = P(h0.x + ux * run, h0.y + uy * run, 70), w = (30 + 70 * q) * z;
            ribbon(c, `wlash_${(r + o.v) % 3}`, (s2) => [CX + Math.cos(nb + (s2 - 0.5) * 2) * w, CY + Math.sin(nb + (s2 - 0.5) * 2) * w], 3.2 * z, 1 - q * 0.45, 0, 1, 12, null); } }
        // the one named, thrown from his seat: the painting flashed large above the crowd for a few frames (out of the hero's zone)
        if (t > 0.3 && t < 0.72) { const q = (t - 0.3) / 0.42, Hh = V.hero; let [X, Y] = P(x, y, 150 + 30 * q);
          if (Hh) { let dx = X - Hh[0], dy = Y - (Hh[1] - 60 * z); const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl; for (let k = 0; k < 20 && veil(V, X, Y) < 0.95; k++) { X += dx * 14 * z; Y += dy * 14 * z; } }
          spic('callName', X, Y, 0, 270 * z * (0.85 + 0.15 * ease2(Math.min(1, q * 4))), Math.min(1, q * 10) * (1 - Math.max(0, (q - 0.65) / 0.35))); }
        // then the stun marked: a ring of ink turning over his head while it lasts
        if (t > 0.6) { const q = Math.min(1, (t - 0.6) / 0.15), [X, Y] = P(x, y, 78); ribbon(c, `wtoll_${o.v}`, (s2) => [X + Math.cos(s2 * TAU + clock * 6) * 28 * z, Y + Math.sin(s2 * TAU + clock * 6) * 10 * z], 2.6 * z, q * fade * veil(V, X, Y), 0, 0.8, 14, null); }
        continue; }
      if (o.id === 'goldWhips') {              // 雌雄金鞭: two gold whips fall on the strongest as dragons, and leap on
        for (const tg of o.targets || []) { const [X, Y] = P(tg.x, tg.y);
          if (layer === 'ground') { if (!tg.chain) { const q = Math.max(0, t - 0.11); if (t > 0.11) { GD(c, `gshock_${o.v}`, X, Y, 0, (0.25 + 0.5 * ease2(Math.min(1, q / 0.3))) * z, (0.25 + 0.5 * ease2(Math.min(1, q / 0.3))) * z * V.KY / 0.55, (1 - Math.min(1, q / 0.4)) * 0.95); GD(c, `gpool_${o.v}`, X, Y, 0, 0.32 * z, 0.32 * z * V.KY / 0.55, fade * 0.6); } }
            else W.draw(c, 'whalo_gold', X, Y, 0, 0.25 * z, 0.25 * z * V.KY, fade * 0.8); continue; }
          if (tg.chain && SPIC && SPIC.img.goldWhip1) { if (t > 0.08 && t < 0.36) { const src = (o.targets || []).find((q) => !q.chain) || tg, [X0, Y0] = P(src.x, src.y, 40), s2 = (t - 0.08) / 0.28, e2 = ease2(s2), XA = X0 + (X - X0) * e2, YA = Y0 + (Y - 40 * z - Y0) * e2 - Math.sin(e2 * Math.PI) * 50 * z;
              spic('goldWhip1', XA, YA, Math.atan2(Y - 40 * z - Y0, X - X0) + (1 - e2) * -0.8, 110 * z, Math.sin(Math.PI * s2) * veil(V, XA, YA)); } continue; }      // the blow leaps on: the whip, small, arcing to the next
          if (tg.chain) { if (t < 0.25) { const src = (o.targets || []).find((q) => !q.chain) || tg, [X0, Y0] = P(src.x, src.y, 40); ribbon(c, `wringt_0`, (s2) => [X0 + (X - X0) * s2, Y0 + (Y - 40 * z - Y0) * s2 - Math.sin(s2 * Math.PI) * 40 * z], 0.3 * z, 1 - t / 0.25, 0, Math.min(1, t / 0.1), 6, V); } continue; }
          // the whip itself falls on him: raised beside him on the side away from the hero, it comes down in a tenth of a second
          // and lies across him a moment (each from its own target's far side); its dragon's head strikes large; gold flung up
          if (SPIC && SPIC.img.goldWhip1) { const M = SPIC.meta.goldWhip1, Hh = V.hero, j = (o.targets || []).filter((q) => !q.chain).indexOf(tg), side = Hh ? (Hh[0] > X ? -1 : 1) : (j % 2 ? 1 : -1);
            const HX0 = X + side * 170 * z, HY0 = Y - 170 * z, q = Math.min(1, t / 0.11), aim = Math.atan2(Y - 40 * z - HY0, X - HX0), up = aim + side * 1.25, rot = up + (aim - up) * q * q, len = Math.hypot(X - HX0, Y - 40 * z - HY0) + 110 * z, off = (M.cx / M.w) * len;
            const A = (t < 0.4 ? 1 : 1 - (t - 0.4) / 0.25) * Math.min(veil(V, HX0, HY0), veil(V, (X + HX0) / 2, (Y + HY0) / 2), veil(V, X, Y));
            spic('goldWhip1', HX0 + Math.cos(rot) * off, HY0 + Math.sin(rot) * off, rot, len, A, 1, side > 0 ? -1 : 1);
            if (t > 0.1 && t < 0.5) { const s3 = (t - 0.1) / 0.4, [XD, YD] = P(tg.x, tg.y, 55); spic('goldWhip1', XD, YD, rot, 520 * z * (0.9 + 0.2 * ease2(Math.min(1, s3 * 4))), Math.min(1, s3 * 6) * (1 - s3) * veil(V, XD, YD), 1, side > 0 ? -1 : 1, 0.88, 0.5, 0.74, 1); }      // the dragon's head, large, as the blow lands
            if (t > 0.11) { const s3 = (t - 0.11) / 0.4, [XG, YG] = P(tg.x, tg.y, 40); if (s3 < 1) spic('fxGoldSpark', XG, YG, o.s * 6 + j, (120 + 80 * ease2(s3)) * z, (1 - s3) * veil(V, XG, YG)); } }
          else if (t < 0.3) { const q = Math.min(1, t / 0.08); W.draw(c, `wray_${o.v}`, X, Y - 20 * z, Math.PI, 1.3 * z, (0.7 * q) * z, (1 - t / 0.3) * veil(V, X, Y)); } }
        continue; }
      if (o.id === 'hunyuanUmbrella' && o.shape === 'light') {   // every eighth shot it swallowed comes back as light on them
        if (layer === 'ground') W.draw(c, 'whalo_gold', V.sx(o.x), V.sy(o.y), 0, (R / 150) * z * (0.7 + 0.5 * u), (R / 150) * z * V.KY * (0.7 + 0.5 * u), fade);
        else if (brief > 0) for (let k = 0; k < 5; k++) W.draw(c, `wray_${k % 2}`, V.sx(o.x), V.sy(o.y) - 30 * z, (k / 5) * TAU, 0.6 * z, 0.3 * z, brief);
        continue; }
      if (o.id === 'hunyuanUmbrella' && o.shape === 'swallow') { if (layer === 'over') { const [X, Y] = P(o.x, o.y, 30), q = 1 - t / 0.3; W.draw(c, 'wswirl', X, Y, t * 12, 0.5 * z * q, 0.5 * z * q, q); } continue; }   // a shot twisted into the umbrella's dark
      if (o.id === 'earthTravel' && o.shape === 'dive') {   // 地行术: he goes under; the earth parts in rings and closes over him
        if (layer === 'ground') { const [X, Y] = P(o.x, o.y), q = u; if (!spic('fxEarthRings', X, Y, 0, 190 * z * (1.15 - 0.5 * q * q), (1 - q) * 0.95, 1, flat(V) * 1.25)) W.draw(c, 'wmound', X, Y, 0, 0.8 * z, 0.8 * z * (1 - u), fade); }
        continue; }
      if (o.id === 'bloodBlade') {             // 化血神刀: the blade flies down the line, a red-black slash through those it cuts; they bleed
        // the slash ends at the last foe it cut (just past him), never running on (the lead, round 3)
        let L = o.length || 420; const d = o.dir || 0; { let far = -1; for (const bh of bladeHits) if (Math.abs(bh.at - o.at) < 0.06) far = Math.max(far, (bh.x - o.x) * Math.cos(d) + (bh.y - o.y) * Math.sin(d)); L = far > 0 ? Math.min(L, far + 40) : L * 0.7; }
        const [X0, Y0] = P(o.x + Math.cos(d) * 90, o.y + Math.sin(d) * 90, 40), [X1, Y1] = P(o.x + Math.cos(d) * Math.max(L, 140), o.y + Math.sin(d) * Math.max(L, 140), 40), q = 1 - Math.pow(1 - Math.min(1, t / 0.22), 3), ang = Math.atan2(Y1 - Y0, X1 - X0), Ls = Math.hypot(X1 - X0, Y1 - Y0);
        if (layer === 'ground') { ribbon(c, `wthrust_${o.v}`, (s2) => P(o.x + Math.cos(d) * L * s2, o.y + Math.sin(d) * L * s2), 0.5 * z, fade * 0.8, Math.max(0, u * 1.4 - 0.4), Math.min(1, t / 0.06), 8, null); continue; }   // the cut it leaves on the ground, deep cinnabar
        // the slash, revealed behind the flying blade (the painting runs lower left to upper right: turned to lie along the line)
        if (SPIC && SPIC.img.fxBloodSlash) { const M = SPIC.meta.fxBloodSlash, own = Math.atan2(-M.h * 0.62, M.w * 0.8), XM = (X0 + X1) / 2, YM = (Y0 + Y1) / 2;
          spic('fxBloodSlash', XM, YM, ang - own, Ls * 0.95, (1 - out) * Math.min(veil(V, XM, YM), veil(V, X0, Y0) * 0.5 + 0.5), 1, 0.55, 0.5, 0.5, 0, Math.max(0.02, q)); }
        if (t < 0.34) { const XB = X0 + (X1 - X0) * q, YB = Y0 + (Y1 - Y0) * q; spic('bloodBlade', XB, YB, ang - 0.6, 170 * z, (1 - Math.max(0, t - 0.24) / 0.1) * veil(V, XB, YB)); }      // the blade itself, a flash of lightning down the line
        continue; }
      if (o.id === 'yellowBreath') {           // 陈奇's 哈: the yellow breath bursts out from him as a ring, opaque cloud with ink edges, under the figures; his own body stays clear (a hollow centre), it reaches the rule's radius and is gone in 0.6 s
        if (layer !== 'ground') continue; const cx = h0 ? h0.x : o.x, cy = h0 ? h0.y : o.y, sw = ease2(Math.min(1, u * 1.6)), gone = 1 - Math.max(0, (u - 0.45) / 0.55);
        for (let k = 0; k < 14; k++) { const b = (k / 14) * TAU + o.s * 3 + (hs(k * 5 + o.s) - 0.5) * 0.25, r = R * (0.62 + 0.42 * sw) * (0.94 + 0.12 * hs(k * 7 + o.s)), [X, Y] = P(cx + Math.cos(b) * r, cy + Math.sin(b) * r, 4), sa = Math.atan2(Math.sin(b) * V.KY / 0.55, Math.cos(b));
          // many overlapping pieces of the painting's billow (its cut side feathered), turned and sized apart so the ring rolls as one mass; each thinned where it
          // would come within the hero's clear zone, so the centre stays open
          spic('breathCloud', X, Y, sa + Math.PI / 2 + (hs(k + o.s) - 0.5) * 0.9, R * 0.8 * z * (0.8 + 0.3 * sw) * (0.8 + 0.4 * hs(k * 3 + o.s)), Math.min(1, u * 10) * gone * veil(V, X, Y - 30 * z), hs(k + 9) > 0.5 ? 1 : -1, flat(V) * 1.3); }
        continue; }
      if (o.id === 'goldenCrown') {            // 金霞冠: the crown comes out over his head and blazes: rays and a rosy-gold wash roll out; all near are dazzled
        const cx = h0 ? h0.x : o.x, cy = h0 ? h0.y : o.y;
        if (layer === 'ground') { const [X, Y] = P(cx, cy); if (!spic('fxRadiance', X, Y, o.s * 6 + t * 0.3, 2 * R * z * (0.15 + 0.85 * ease2(Math.min(1, u * 1.6))), 0.6 * (1 - u), 1, flat(V))) { const k = (R / 190) * z * (0.3 + 0.9 * Math.min(1, u * 1.6)); W.draw(c, 'whalo_gold', X, Y, 0, k, k * V.KY, fade * 0.7); } continue; }
        const lift = HERO_TOP + 30 + 40 * ease2(Math.min(1, t / 0.3)), [X, Y] = P(cx, cy, lift), a = Math.min(1, t / 0.1) * (1 - out);
        spic('fxRadiance', X, Y, t * 0.8, (90 + 90 * ease2(Math.min(1, t / 0.25))) * z, a * 0.75);
        if (!spic('goldenCrown', X, Y + 6 * z, 0, 80 * z, a)) W.draw(c, 'wcrown', X, Y, 0, 0.5 * z, 0.5 * z, a);
        continue; }
      if (o.id === 'fiveLights') {             // 孔宣's 五色神光: the five plumes open behind him like a peacock's train, then sweep toward the mass
        if (layer !== 'ground') { for (const tk of takes) { const s2 = (clock - tk.at) / 0.6; if (tk.id !== 'fiveLights' || s2 < 0 || s2 > 1) continue; const [X, Y] = P(tk.x, tk.y, 40 + 140 * ease2(s2)); GD(c, 'gsoul', X, Y, 0, 0.6 * z, 0.6 * z, Math.sin(Math.PI * s2) * veil(V, X, Y)); } continue; }      // those taken go up into the light
        const cx = h0 ? h0.x : o.x, cy = h0 ? h0.y : o.y, [X, Y] = P(cx, cy, 10), side = Math.cos(o.dir || 0) >= 0 ? 1 : -1, open = ease2(Math.min(1, t / 0.28)), sweep = ease2(Math.max(0, Math.min(1, (t - 0.3) / 0.35)));
        if (!spic('fiveLights', X, Y, side * (0.25 + 0.75 * sweep), R * 1.35 * z * (0.5 + 0.5 * open), 0.62 * (1 - out), 1, 1 / Math.max(0.12, open) * 0.9, 0.5, 0.97)) {
          const span = ((o.angle || 140) * Math.PI) / 180, a0 = (o.dir || 0) - span / 2, CELLS = ['wtoll_0', 'wwave_0', 'wthrust_0', 'wtoll_1', 'wringt_0'];
          for (let k = 0; k < 5; k++) { const rr = R * (0.35 + 0.15 * k), sw = Math.min(1, u * 2.2 - k * 0.08); if (sw <= 0) continue; ribbon(c, k === 3 ? 'wtoll_1' : CELLS[k], (s2) => P(o.x + Math.cos(a0 + span * s2) * rr, o.y + Math.sin(a0 + span * s2) * rr), [3.2, 1, 1, 3.2, 0.4][k] * z, fade, 0, sw, 16, null); } }
        continue; }
      if (o.id === 'earthTravel') {            // 张奎's earth: he bursts up through it; it parts in rings and flings clods
        const [X, Y] = P(o.x, o.y);
        if (layer === 'ground') { if (!spic('fxEarthRings', X, Y, 0, 2.4 * R * z * (0.45 + 0.65 * ease2(Math.min(1, u * 1.5))), 0.95 * (1 - u), 1, flat(V) * 1.25)) W.draw(c, 'wmound', X, Y, 0, 1.1 * z, 1.1 * z * Math.max(0, 1 - u * 1.5), fade);
          GD(c, `gshock_${o.v}`, X, Y, 0, (0.3 + 0.6 * ease2(Math.min(1, t / 0.3))) * R / 140 * z, (0.3 + 0.6 * ease2(Math.min(1, t / 0.3))) * R / 140 * z * V.KY / 0.55, (1 - Math.min(1, t / 0.45)) * 0.9); continue; }
        for (let k = 0; k < 9; k++) { const b = (k / 9) * TAU + o.s * 5, s2 = Math.min(1, t / 0.6), rr = R * (0.2 + 0.8 * s2) * (0.7 + 0.5 * hs(k + o.s)), [XC, YC] = P(o.x + Math.cos(b) * rr, o.y + Math.sin(b) * rr, 90 * Math.sin(Math.PI * s2) * (0.6 + 0.6 * hs(k * 2 + o.s)));
          GD(c, `gclod_${k % 3}`, XC, YC, t * (6 + k), 0.5 * z, 0.5 * z, (1 - out) * veil(V, XC, YC)); }      // clods of the parted earth flung up and falling
        continue; }
      if (o.id === 'changeForm') {             // 八九玄功: the killing blow turns him: the white ape rears over all for an instant, he is the stone (untouchable) for its 2 s, a crack of light, he is back
        const cx = h0 ? h0.x : o.x, cy = h0 ? h0.y : o.y, [X, Y] = P(cx, cy), T2 = (o.time || 2), back = Math.max(0, (t - T2) / 0.4);
        if (layer === 'ground') { ribbon(c, `wtoll_${o.v}`, (s2) => P(cx + Math.cos(s2 * TAU) * 60, cy + Math.sin(s2 * TAU) * 70), 3.4 * z, fade, 0, Math.min(1, u * 8), 24, null); continue; }
        // the rock: ringed in ink so it reads as him changed (not scenery), white wind curling at its foot, from the change to the crack
        if (t > 0.3) { const a = Math.min(1, (t - 0.3) / 0.12) * (1 - back); spic('stoneRim', X, Y + 10 * z, 0, 100 * z, a * 0.95, 1, 1, 0.5, 1); spic('stone', X, Y + 8 * z, 0, 96 * z, a, 1, 1, 0.5, 1);
          for (let k = 0; k < 2; k++) { const ph = (clock * 0.6 + k * 0.5) % 1; spic('apeWind', X + (k ? 1 : -1) * (55 + 20 * ph) * z, Y - (10 + 30 * ph) * z, 0, 105 * z, a * 0.7 * Math.sin(Math.PI * ph), k ? 1 : -1, 0.7); } }      // the ape's white wind, cut from his painting
        // the change: the white ape, whole upper body, reared over everything for an instant (above him: he is turning into it)
        // (the whole ape, its trailing side baked faded into vapour: no cut edge)
        if (t < 0.45) { const q = t / 0.45; spic('apeRear', X, Y - (200 + 40 * q) * z, 0, 258 * z * (0.9 + 0.15 * q), Math.min(1, q * 8) * Math.min(1, (1 - q) * 3)); }
        // the crack of light as it ends: the rock splits in a burst of gold light and he is back
        if (back > 0 && back < 1) { spic('fxRadiance', X, Y - 60 * z, 0, (80 + 160 * ease2(back)) * z, (1 - back) * 0.95); spic('fxGoldSpark', X, Y - 60 * z, 0.4, (90 + 90 * back) * z, (1 - back) * 0.8); }
        continue; }
    }
    // what stays: the umbrella open beside him while it works, the pipa's burning ground, the plague cloud, the bone banner, the
    // yellow breath round him, the bleeding of those the blade cut, the ripple of the one under the earth
    const sp = G && G.build && G.build.spoils, h = G && G.hero; if (!sp || !h) return; const has = (id) => sp.some((q) => q.id === id), entry = (id) => sp.find((q) => q.id === id);
    const HX = V.sx(h.x), HY = V.sy(h.y), under = (entry('earthTravel') || {}).under;
    if (layer === 'ground') {
      // behind him (the figures are drawn over these): 青云剑 and the jade lute slung at his back, the clear wind trailing
      if (!under) {
        if (has('qingyunSword') && !spic('qingyunSword', HX - 26 * z, HY - 34 * z, -2.4, 95 * z, 0.95)) W.draw(c, 'wsword', HX - 30 * z, HY - 20 * z, -0.35, 0.5 * z, 0.5 * z, 0.95);
        if (has('jadePipa') && !(clock - pipaAt < 0.8 && SPIC) && !spic('jadePipa', HX + 30 * z, HY - 36 * z, 0.5, 60 * z, 0.95)) W.draw(c, 'wpipa', HX + 34 * z, HY - 24 * z, 0.45, 0.45 * z, 0.45 * z, 0.95);
        if (has('changeForm')) { const sp2 = Math.hypot(h.vx || 0, h.vy || 0); if (sp2 > 20) { const bx = -(h.vx || 0) / sp2, by = -(h.vy || 0) / sp2; for (let k = 0; k < 3; k++) ribbon(c, `wtoll_${k % 2}`, (s2) => P(h.x + bx * (30 + 170 * s2) + (k - 1) * 14 * -by, h.y + by * (30 + 170 * s2) + (k - 1) * 14 * bx, 30 + 12 * k), 1.4 * z, 0.55 - 0.12 * k, 0, 1, 8, null); } } }
      // under the earth: the ground ripples in rings where he travels (he himself is not drawn)
      else spic('fxEarthRings', HX, HY, 0, 120 * z * (0.92 + 0.1 * Math.sin(clock * 9)), 0.8, 1, flat(V) * 1.25);
      if (has('hunyuanUmbrella')) { umbrellaR = (entry('hunyuanUmbrella').radius) || 170; ribbon(c, 'wtoll_1', (s2) => P(h.x + Math.cos(s2 * TAU + clock * 0.4) * umbrellaR, h.y + Math.sin(s2 * TAU + clock * 0.4) * umbrellaR), 2 * z, 0.5, 0, 0.94, 24, null); }
      // 陈奇's yellow breath round him between the 哈s: a few large rolling billows of the painted breath, overlapping, turning slowly
      // (腹中黄气 has no resting ring: nothing stays on him between the 哈s; the lead, from the build, 2026-11-26)
      for (const zn of G.zones || []) { if (zn.dead || zn.side !== 'zhou') continue; const a = Math.min(1, (zn.t || 0) / 0.3) * Math.max(0, Math.min(1, ((zn.life || 3) - (zn.t || 0)) / 0.5)); if (a <= 0) continue;
        if (zn.src === 'jadePipa') { for (let k = 0; k < 4; k++) { const b = hs(zn.id + k) * TAU, r = zn.r * 0.6 * Math.sqrt(hs(zn.id * 3 + k)), [X, Y] = P(zn.x + Math.cos(b) * r, zn.y + Math.sin(b) * r); W.draw(c, `wscorch_${k % 2}`, X, Y, 0, 0.6 * z, 0.6 * z, a * 0.8); W.draw(c, `wflame_${k % 2}`, X, Y, 0, (Math.sin(clock * 5 + k) > 0 ? 1 : -1) * 0.45 * z, 0.4 * z, a * 0.85); } }
        // the plague: sour green ink pooling and dribbling where the cloud lies, breathing a little
        else if (zn.src === 'plague') { const [X, Y] = P(zn.x, zn.y); if (!spic('fxMiasma', X, Y, hs(zn.id) * 6, 2.3 * zn.r * z * (0.96 + 0.04 * Math.sin(clock * 1.5 + zn.id)), a * 0.85, 1, flat(V) * 1.1)) ribbon(c, `wtoll_${zn.id % 2}`, (s2) => P(zn.x + Math.cos(s2 * TAU) * zn.r, zn.y + Math.sin(s2 * TAU) * zn.r), 1.6 * z, a * 0.8, 0, 1, 24, null); }
        else if (zn.src === 'boneBanner') ribbon(c, `wtoll_${zn.id % 2}`, (s2) => P(zn.x + Math.cos(s2 * TAU + clock * 0.3) * zn.r, zn.y + Math.sin(s2 * TAU + clock * 0.3) * zn.r), 2 * z, a * 0.6, 0, 0.92, 22, null);
        }
      return; }
    // over: the bone banner planted beside him, tall, ghost ink streaming from those it takes into it; the plague umbrella over its
    // cloud; the jade lute plucked; the umbrella beside him while it works; the bleeding of those the blade cut
    for (const zn of G.zones || []) if (!zn.dead && zn.src === 'boneBanner' && zn.side === 'zhou') { const [X, Y] = P(zn.x + 140, zn.y - 20), t0 = zn.t || 0, a = Math.min(1, t0 / 0.2) * Math.max(0, Math.min(1, ((zn.life || 7) - t0) / 0.4)), rise = ease2(Math.min(1, t0 / 0.3)), M = SPIC && SPIC.meta.boneBanner, bh = M ? 110 * z * M.h / M.w : 160 * z;      // planted 140 out from where he stood: clear of him, so its pale bones are not thinned by his clear zone
      // at full strength (laid twice: one pass of its pale bones and grey ink reads washed out on the pale ground)
      if (spic('boneBanner', X, Y + 30 * z, Math.sin(clock * 1.3) * 0.03, 110 * z, a * veil(V, X, Y - bh * 0.5), 1, rise, 0.5, 0.98)) spic('boneBanner', X, Y + 30 * z, Math.sin(clock * 1.3) * 0.03, 110 * z, a * 0.8 * veil(V, X, Y - bh * 0.5), 1, rise, 0.5, 0.98);
      else W.draw(c, 'wbone', X, Y, Math.sin(clock * 1.3) * 0.03, 0.55 * z, 0.55 * z, a * 0.9);
      // as it is planted it reaches for the souls round it: ghost-ink streamers from the nearest foes, several at once, drawn up into the skulls
      if (t0 < 1.1) { const near = []; for (const f of G.foes || []) { if (f.state === 'dead') continue; const dd = Math.hypot(f.x - zn.x, f.y - zn.y); if (dd < zn.r * 2.2) near.push([dd, f]); } near.sort((p, q) => p[0] - q[0]);
        const XT = X, YT = Y + 30 * z - bh * 0.8 * rise; for (let k = 0; k < Math.min(6, near.length); k++) { const f = near[k][1], s2 = Math.max(0, Math.min(1, (t0 - k * 0.05) / 0.9)); if (s2 <= 0 || s2 >= 1) continue; const [XF, YF] = P(f.x, f.y, 45), L = Math.hypot(XT - XF, YT - YF), XM = (XF + XT) / 2, YM = (YF + YT) / 2;
          spic('fxGhostInk', XM, YM, Math.atan2(YT - YF, XT - XF), L * 1.05, 0.95 * Math.sin(Math.PI * s2) * Math.max(0.5, veil(V, XM, YM)), 1, 0.9, 0.5, 0.5, Math.max(0, s2 * 1.6 - 0.6), Math.min(1, s2 * 2.2)); } }
      // pale ghost ink coiling up round it while it stands
      for (let k = 0; k < 2; k++) { const ph = (clock * 0.35 + k * 0.5) % 1, [XG, YG] = P(zn.x + 140 + Math.sin(ph * 6 + k * 3) * 30, zn.y - 20, 40 + 150 * ph); spic('fxGhostInk', XG, YG, -Math.PI / 2 + Math.sin(ph * 5) * 0.4, 120 * z, a * 0.45 * Math.sin(Math.PI * ph) * veil(V, XG, YG), 1, 0.7); }
      for (const tk of takes) { const s2 = (clock - tk.at) / 0.7; if (tk.id !== 'boneBanner' || s2 < 0 || s2 > 1) continue; const [XF, YF] = P(tk.x, tk.y, 40), XT = X, YT = Y + 30 * z - bh * 0.75 * rise, L = Math.hypot(XT - XF, YT - YF), XM = (XF + XT) / 2, YM = (YF + YT) / 2;
        spic('fxGhostInk', XM, YM, Math.atan2(YT - YF, XT - XF), L * 1.05, 0.95 * Math.sin(Math.PI * Math.min(1, s2 * 1.4)) * Math.max(0.5, veil(V, XM, YM)), 1, 0.9, 0.5, 0.5, Math.max(0, s2 * 1.5 - 0.5), Math.min(1, s2 * 2.5)); } }      // his soul drawn up into the banner
    for (const zn of G.zones || []) if (!zn.dead && zn.src === 'plague' && zn.side === 'zhou') { const t0 = zn.t || 0, X = V.sx(zn.x), Y = Math.max(80 * z, V.sy(zn.y) - 110 * z), a = Math.min(1, t0 / 0.3) * Math.max(0, Math.min(1, ((zn.life || 6) - t0) / 0.5)), op = ease2(Math.min(1, t0 / 0.25));
      spic('plague', X, Y, Math.sin(clock * 0.9 + zn.id) * 0.06, 1.15 * zn.r * z * (0.2 + 0.8 * op), a * 0.95 * veil(V, X, Y), 1, 1 / Math.max(0.2, 0.2 + 0.8 * op)); }      // it opens over the cloud like a fan and stays, tilting
    // the jade lute plucked: it comes out beside him, above his shoulder, shaken by the strings, then is slung back
    if (has('jadePipa') && clock - pipaAt < 0.8 && !under) { const q = clock - pipaAt, X = HX + 105 * z, Y = HY - 135 * z - 20 * z * Math.min(1, q / 0.1); spic('jadePipa', X, Y, -0.5 + Math.sin(q * 60) * 0.05 * Math.max(0, 1 - q / 0.4), 120 * z * Math.min(1, 0.6 + q / 0.1 * 0.4), Math.min(1, q / 0.06) * Math.min(1, (0.8 - q) / 0.2) * veil(V, X, Y)); }
    // (nothing rides over his head at rest: the 混元伞 opens beside him only while it works, the crown only when it blazes)
    if (under) W.draw(c, 'wmound', HX, HY, 0, 0.6 * z, 0.6 * z * (0.9 + 0.1 * Math.sin(clock * 14)), 0.8);
    else if (has('hunyuanUmbrella') && clock - umbLast < 1.1) { const op = Math.min(1, (clock - umbOpen) / 0.16), shut = Math.max(0, (clock - umbLast - 0.7) / 0.4), w = (0.15 + 0.85 * (1 - (1 - op) * (1 - op))) * (1 - 0.85 * shut), X = HX - 95 * z, Y = HY - (HERO_TOP - 20) * z;
      // it opens like a fan from closed (its width grows from the handle's line), leaning back over his shoulder, and folds the same way
      if (!spic('hunyuanUmbrella', X, Y, -0.38 + Math.sin(clock * 1.1) * 0.04, 120 * z * w, Math.min(1, op * 3) * (1 - shut), 1, 1 / Math.max(0.15, w))) W.draw(c, 'wumbrella', X, Y, -0.38, 0.5 * z * w, 0.5 * z, 0.92 * (1 - shut)); }
    // the bleeding of those the blade cut: a red-black slash across each, and the drops running
    for (const f of G.foes || []) if (f.burnSrc === 'bloodBlade' && f.burnT > 0 && f.state !== 'dead') { const [X, Y] = P(f.x, f.y), q = (clock * 0.9 + (f.id % 7) / 7) % 1;
      spic('fxBloodSlash', X, Y - 42 * z, 0.3 + (f.id % 5) * 0.1, 46 * z, Math.min(0.9, f.burnT) * veil(V, X, Y - 42 * z));
      W.draw(c, 'wdrip', X + 10 * z, Y - (60 - 40 * q) * z, 0, 0.8 * z, 0.8 * z, Math.sin(Math.PI * q) * 0.9); }
  }
  // a great boss past his band (SPEC 1.14, the rule `weary`: he takes more and closes in): he is seen to flag. Once, as it
  // comes, a gasp: a broken ring of dry ink knocked out round him and a puff of breath; then while it lasts, breath going up
  // from him in grey wash, sweat falling, and dust kicked up dry behind each stride, all a little more as he tires. Small, and
  // nothing over the hero (the boss is the one marked).
  const wearyAt = new Map(), wearySince = new Map();
  function wearyDraw(c, V, G, layer) { if (!G || !G.foes) return; const z = V.z, P = (x, y, lift = 0) => [V.sx(x), V.sy(y) - lift * z];
    for (const f of G.foes) { if (!f.weary || f.state === 'dead' || !f.tier) continue; const t0 = wearyAt.has(f.id) ? clock - wearyAt.get(f.id) : 9, w = Math.min(1, ((G.t || 0) - (wearySince.get(f.id) ?? (wearySince.set(f.id, G.t || 0), G.t || 0))) / 30), lift = 3 * (f.r || 30) + 5, face = (f.vx || 0) < -5 ? -1 : 1;
      if (layer === 'ground') { const sp = Math.hypot(f.vx || 0, f.vy || 0);
        // the gasp: a broken ring of dry ink knocked out round his feet
        if (t0 < 0.7) { const q = t0 / 0.7; for (let j = 0; j < 2; j++) ribbon(c, `wtoll_${(f.id + j) % 2}`, (s2) => P(f.x + Math.cos(s2 * TAU * 0.8 + f.id + j * 2.6) * (50 + 90 * q) * (1 + 0.15 * j), f.y + Math.sin(s2 * TAU * 0.8 + f.id + j * 2.6) * (50 + 90 * q) * (1 + 0.15 * j)), 3 * z, (1 - q) * 0.9, 0, Math.min(1, q * 5), 18, V); }
        // dust behind his stride: dry ochre scuffs left at his heels, each fading
        for (let k = 0; k < 3; k++) { const ph = (clock * 1.6 + k / 3 + (f.id % 5) / 5) % 1, bx = sp > 5 ? -(f.vx || 0) / sp : -face, by = sp > 5 ? -(f.vy || 0) / sp : 0, [X, Y] = P(f.x + bx * (30 + 70 * ph) + (k - 1) * 14, f.y + by * (30 + 70 * ph) + 12);
          W.draw(c, `wdust_${k % 2}`, X, Y, k, (0.45 + 0.4 * ph) * z, (0.3 + 0.25 * ph) * z, (0.55 + 0.35 * w) * (1 - ph) * veil(V, X, Y)); }
        continue; }
      // over: his breath, heavy grey puffs out of his mouth and up, faster as he tires; sweat flung off his brow
      for (let k = 0; k < 3; k++) { const ph = (clock * (0.9 + 0.6 * w) + k / 3 + (f.id % 7) / 7) % 1, [X, Y] = P(f.x + face * (22 + 40 * ph), f.y, lift + 10 + 50 * ph);
        W.draw(c, `wcloud_${k % 2}`, X, Y, face * 0.3, (0.22 + 0.3 * ph) * z * face, (0.16 + 0.22 * ph) * z, (0.55 + 0.3 * w) * Math.sin(Math.PI * Math.min(1, ph * 1.3)) * veil(V, X, Y)); }
      for (let k = 0; k < 3; k++) { const ph = (clock * 1.3 + k / 3 + (f.id % 3) / 3) % 1, sx = (k - 1) * 22, [X, Y] = P(f.x + sx + sx * 0.8 * ph, f.y, lift - 5 + 25 * Math.sin(Math.PI * ph) - 40 * ph * ph);
        W.draw(c, 'wdrip', X, Y, sx * 0.02, 0.8 * z, 0.8 * z, (0.7 + 0.3 * w) * Math.sin(Math.PI * ph) * veil(V, X, Y)); }
      if (t0 < 0.6) { const q = t0 / 0.6, [X, Y] = P(f.x + face * 30, f.y, lift + 20); W.draw(c, `wcloud_${f.id % 2}`, X, Y, face * 0.2, (0.35 + 0.5 * q) * z * face, (0.25 + 0.35 * q) * z, 0.85 * (1 - q) * veil(V, X, Y)); }      // the gasp
    } }
  // the antidote (sim/field.js: two fall 300-500 px from him at 化血神刀's first cut; riding over one stops the bleeding): 余化's own
  // 丹药 in a jade gourd sealed in cinnabar (the painting `antidote`), floating at a general's head height over the crowd so no foe
  // hides it, with a slow pulse of pale jade light round it and a thin wisp rising; a shadow on the ground under it marks the
  // place to ride to. Taken ('cured'), a burst of jade light round him and the gourd rising away. (Not like a spirit wisp, a peach
  // or a chest: those lie on the ground in white, pink and ochre.)
  const cures = [];
  function antidoteDraw(c, V, G) { const z = V.z, ps = G && G.pickups;
    if (ps) for (const p of ps) { if (p.dead || p.kind !== 'antidote') continue; const X = V.sx(p.x), Yg = V.sy(p.y), lift = 118 + 6 * Math.sin(clock * 2 + p.id), Y = Yg - lift * z, pulse = 0.5 + 0.5 * Math.sin(clock * 2.6 + p.id);
      W.draw(c, 'whalo_water', X, Yg, 0, 0.32 * z, 0.32 * z * V.KY, 0.55);      // its place on the ground
      if (!spic('fxJadeGlow', X, Y, clock * 0.3, (96 + 18 * pulse) * z, 0.22 + 0.18 * pulse)) W.draw(c, 'whalo_water', X, Y, clock * 0.3, (0.45 + 0.1 * pulse) * z, (0.45 + 0.1 * pulse) * z, 0.3 + 0.3 * pulse);
      // the wisp: a thin pale stroke rising off the seal, swaying
      ribbon(c, 'wtoll_0', (s2) => [X + Math.sin(s2 * 5 + clock * 2) * 6 * z * s2, Y - (30 + 70 * s2) * z], 0.55 * z, 0.45, 0, 1, 10, null);
      // until the painting is made: a celadon jar in brush, a cinnabar talisman pasted across its mouth as the seal
      if (!spic('antidote', X, Y, Math.sin(clock * 1.4 + p.id) * 0.06, 62 * z, 1)) { const r = Math.sin(clock * 1.4 + p.id) * 0.06; W.draw(c, 'wvase', X, Y + 30 * z, r, 0.55 * z, 0.55 * z, 1); W.draw(c, `wfu_${p.id % 2}`, X + Math.sin(r) * 50 * z, Y - 22 * z, r + 0.15, 0.42 * z, 0.42 * z, 1); } }
    for (let i = 0; i < cures.length; i++) { const o = cures[i], t = clock - o.at; if (t > 0.9) { cures.splice(i--, 1); continue; } const h = G && G.hero, X = V.sx(h ? h.x : o.x), Y = V.sy(h ? h.y : o.y) - 70 * z, q = t / 0.9;
      // the burst is hollow: pieces of jade light opening outward in a ring, each veiled, so he is never hidden under a disc
      const R = (50 + 170 * ease2(Math.min(1, q * 1.4))) * z;
      for (let k = 0; k < 16; k++) { const b2 = (k / 16) * TAU + 0.3 * t, px = X + Math.cos(b2) * R, py = Y + Math.sin(b2) * R * 0.75, va = (1 - q) * 0.5 * veil(V, px, py); if (!spic('fxJadeGlow', px, py, b2 + Math.PI / 2, (110 + 70 * q) * z, va, 1, 0.32)) W.draw(c, 'whalo_water', px, py, b2, 0.3 * z, 0.3 * z, va); }
      if (!spic('antidote', X + 40 * z, Y - (60 + 120 * ease2(q)) * z, 0.2 * q, 62 * z * (1 - 0.3 * q), Math.min(1, (1 - q) * 2))) W.draw(c, 'wvase', X + 40 * z, Y - (60 + 120 * ease2(q)) * z, 0.2 * q, 0.36 * z * (1 - 0.3 * q), 0.36 * z * (1 - 0.3 * q), Math.min(1, (1 - q) * 2)); } }      // cured: jade light bursts round him, and the gourd rises away
  const foeOf = (G, id) => { const fs = G && G.foes; if (fs && id != null) for (let i = 0; i < fs.length; i++) if (fs[i].id === id) return fs[i]; return null; };
  // ---------------------------------------------------------------- the first stretch's boss patterns
  const BOSS_SIG = { blackWind: 1, fireSnakes: 1, pearlRing: 1, fourStrings: 1, windFire: 1, lunge: 1, qilinRush: 1, qilinReturn: 1 }, sigs = [];
  function sigsDraw(c, V) {
    for (let i = 0; i < sigs.length; i++) { const o = sigs[i], t = clock - o.at; if (t > 0.7) { sigs.splice(i--, 1); continue; }
      const z = V.z, a = 1 - Math.max(0, (t - 0.3) / 0.4), to = Math.min(1, t / 0.12), from = Math.max(0, (t - 0.25) / 0.45), P = (r, b, lift = 0) => [V.sx(o.x + Math.cos(b) * r), V.sy(o.y + Math.sin(b) * r) - lift * z];
      if (o.id === 'blackWind') { for (let k = 0; k < 5; k++) { const b = o.d + (k / 4 - 0.5) * o.ang;      // 魔礼青's black wind: dry ink fanning out the cone, sword cuts carried in it
          ribbon(c, `wtoll_${k % 2}`, (s2) => P(30 + o.R * s2, b + Math.sin(s2 * 6 + k) * 0.05, 20), 1.6 * z, a, from, to, 8, V); }
        for (let k = 0; k < 4; k++) { const [px, py] = P(o.R * (0.35 + 0.15 * k), o.d + (k - 1.5) * o.ang * 0.25, 20); W.draw(c, `wcut_${k % 2}`, px, py, 0, 0.7 * z, 0.7 * z, a * to); } continue; }
      if (o.id === 'fireSnakes') { ribbon(c, `wthrust_${o.v}`, (s2) => P(o.R * (1.1 - 0.5 * s2), s2 * TAU * 1.1 + o.v * 3, 8), 0.35 * z, a, from, to, 14, V); continue; }   // a snake of fire: one cinnabar stroke coiling in to where it strikes
      if (o.id === 'pearlRing') { const r = o.r0 + (o.R - o.r0) * Math.min(1, t / 0.3); for (let k = 0; k < 12; k++) { const [px, py] = P(r * (0.94 + 0.12 * ((k * 7) % 5) / 4), (k / 12 + 0.02 * Math.sin(k * 5)) * TAU, 22); W.draw(c, 'wpearl', px, py, 0, 1.1 * z, 1.1 * z, a); } continue; }   // 混元珍珠伞's pearls fly out
      if (o.id === 'fourStrings') { const R = (o.r0 + o.R) / 2 || o.R; const b0 = o.gap ? o.d + o.gap : o.v, sp = o.gap ? TAU - 2 * o.gap : TAU; ribbon(c, `wtoll_${o.v}`, (s2) => P(R * (1 + 0.04 * Math.sin(s2 * 19)), b0 + s2 * sp), 3.6 * z, 1 * a, 0, to, 28, V); continue; }   // the band open on the far side (SPEC 1.15)   // 碧玉琵琶: a string plucked: a ring of sound in dry ink with an ochre hair
      const nx = -Math.sin(o.d), ny = Math.cos(o.d), lane = (off, lift) => (s2) => [V.sx(o.x + Math.cos(o.d) * o.L * s2 + nx * off), V.sy(o.y + Math.sin(o.d) * o.L * s2 + ny * off) - lift * z];
      if (o.id === 'windFire') { ribbon(c, `wfanfire_${o.v}`, lane(0, 6), 0.6 * z, a, from, to, 10, V); for (const off of [-o.w * 0.4, o.w * 0.4]) ribbon(c, `wtoll_${o.v}`, lane(off, 30), 1.4 * z, a, from, to, 10, V); continue; }   // 魔礼海's wind and fire
      for (let k = 0; k < 3; k++) { const off = (k - 1) * o.w * 0.35, wob = (s2) => { const p = lane(off + Math.sin(s2 * 7 + k * 2) * o.w * 0.12, 4 + 10 * k)(s2); return p; }; ribbon(c, `wtoll_${(k + o.v) % 2}`, wob, (o.id === 'lunge' ? 2 : 2.8) * z, a * (1 - 0.15 * k), Math.max(from, k * 0.08), to, 12, V); }   // a charge: the ink wake it tears along the ground (闻仲's qilin, the marten)
    } }
  // ---------------------------------------------------------------- the generals
  const GEN_EL = { nezha: 'fire', yangjian: 'metal', leizhenzi: 'wood', tuxingsun: 'earth', dengchanyu: 'earth', huangfeihu: 'metal' }, HALO = { fire: 'whalo_fire', water: 'whalo_water' };
  const manifests = [], dives = [], tracks = new Map();
  const genUnit = (G, id) => { const as = G && G.allies; if (as) for (const a of as) if (a.kind === 'general' && a.general === id && a.state !== 'dead') return a; return null; };
  function generalsDraw(c, V, G, layer) { const z = V.z, as = (G && G.allies) || [];
    for (const a of as) { if (a.kind !== 'general' || a.state === 'dead') continue; const X = V.sx(a.x), Y = V.sy(a.y), el = GEN_EL[a.general] || 'metal';
      // 哪吒 rides the wind-fire wheels: his path burns behind him (in his true form, wider and longer)
      if (a.general === 'nezha') { let tr = tracks.get(a.id); if (!tr) tracks.set(a.id, (tr = [])); const last = tr[tr.length - 1]; if (layer === 'ground' && (!last || Math.hypot(a.x - last[0], a.y - last[1]) > 14)) { tr.push([a.x, a.y, clock]); }
        while (tr.length && clock - tr[0][2] > 0.8) tr.shift();      // (in his true form no longer: the wide burning comb read as a heap; gods.js paints the form)
        if (layer === 'ground' && tr.length > 2) { const n = tr.length, life = 0.8;
          for (const side of [-1, 1]) ribbon(c, `wfanfire_${side > 0 ? 1 : 0}`, (s2) => { const q = tr[Math.min(n - 1, Math.floor(s2 * (n - 1)))], q2 = tr[Math.min(n - 1, Math.floor(s2 * (n - 1)) + 1)], dx = q2[0] - q[0], dy = q2[1] - q[1], l = Math.hypot(dx, dy) || 1; return [V.sx(q[0] - dy / l * 12 * side), V.sy(q[1] + dx / l * 12 * side)]; }, 0.3 * z, Math.min(1, (clock - tr[0][2]) / life + 0.2), 0, 1, Math.min(24, n), V); } }
      // 雷震子 in his true form: the storm goes with him, strokes of wind wheeling round him
      if (a.general === 'leizhenzi' && a.trueForm && layer === 'ground') for (let k = 0; k < 3; k++) { const b0 = clock * 2.6 + k * 2.1, R = 150; ribbon(c, `wtoll_${k % 2}`, (s2) => { const b = b0 + s2 * 1.6; return [V.sx(a.x + Math.cos(b) * R * (0.8 + 0.2 * s2)), V.sy(a.y + Math.sin(b) * R * (0.8 + 0.2 * s2)) - (30 + 40 * s2) * z]; }, 1.2 * z, 0.85, 0, 1, 10, V); }
      // a true form stands on an aureole: a wash ring with a broken edge and fine rays, behind him
      if (a.trueForm && layer === 'ground') W.draw(c, HALO[el] || 'whalo_gold', X, Y - 70 * z, clock * 0.15, 0.9 * z, 0.9 * z, 0.55); }
    if (layer !== 'over') return;
    // 显圣: the moment: the aureole opens behind him, huge, and rays of his light stand round it
    for (let i = 0; i < manifests.length; i++) { const m = manifests[i], t = clock - m.at; if (t > 3) { manifests.splice(i--, 1); continue; }
      const u = genUnit(G, m.gen), x = u ? u.x : m.x, y = u ? u.y : m.y, X = V.sx(x), Y = V.sy(y) - 110 * z, open = Math.min(1, t / 0.5), e2 = open * open * (3 - 2 * open), a = Math.min(1, (3 - t) / 0.8);
      W.draw(c, HALO[m.el] || 'whalo_gold', X, Y, t * 0.2, (0.6 + 1.5 * e2) * z, (0.6 + 1.5 * e2) * z, a * 0.85);
      for (let k = 0; k < 12; k++) { const ang = (k / 12) * TAU + t * 0.1; W.draw(c, `wray_${k % 2}`, X, Y, ang, 0.5 * z, (0.3 + 0.55 * e2) * z, a * 0.7); } }
    // 雷震子's dive: wind streaming along it, and where it strikes, a crack of thunder in his light (impact, from glfx)
    for (let i = 0; i < dives.length; i++) { const d = dives[i], t = clock - d.at; if (t > 0.7) { dives.splice(i--, 1); continue; }
      const to = Math.min(1, t / 0.12), from = Math.max(0, (t - 0.2) / 0.5); for (let k = -1; k <= 1; k++) { const nx = -Math.sin(d.d) * k * 30, ny = Math.cos(d.d) * k * 30;
        ribbon(c, `wtoll_${(k + 1) % 2}`, (s2) => [V.sx(d.x + Math.cos(d.d) * d.L * s2 + nx), V.sy(d.y + Math.sin(d.d) * d.L * s2 + ny) - (60 * (1 - s2) + 20) * z], 1.4 * z, 1 - from, from, to, 10, V); }
      // (figures-key, 11-29: his painted bolts are gone from his figure; the lightning is ours) the bolt off the club's head as it comes
      // down in his stoop (the club down at 0.10 s): from the tip (his figure's 'tip' anchor, u.tipAt; else above his hand) into the
      // ground just ahead of him, 0.06 to 0.22 s, a flash at the tip and a shock where it lands; over the figures
      const tb = t - 0.06; if (layer !== 'ground' && tb >= 0 && tb < 0.16) { const u = genUnit(G, 'leizhenzi'), ta = u && u.tipAt, gx = u ? u.x : d.x, gy = u ? u.y : d.y;
        const TX = ta ? V.sx(ta[0]) : V.sx(gx + Math.cos(d.d) * 30), TY = ta ? V.sy(ta[1]) : V.sy(gy) - 150 * z, BX = V.sx(gx + Math.cos(d.d) * 70), BY = V.sy(gy + Math.sin(d.d) * 70), dx = TX - BX, dy = TY - BY, Lb = Math.hypot(dx, dy), a = tb < 0.08 ? 1 : 1 - (tb - 0.08) / 0.08;
        // laid, then screened so its gold hair lights (its ink alone was a grey smudge on a pale floor), and a narrower fork beside it
        // (findable as his in a crowded duel) the duel's duck leaves this brief bolt at least 0.8 of itself
        const mul0 = c.alphaMul; if (typeof mul0 === 'number') c.alphaMul = Math.max(mul0, 0.8);
        if (Lb > 4) { const rot = Math.atan2(dx, -dy), kk = (Lb / 612) * Math.min(1, tb / 0.025), va = a * veil(V, (TX + BX) / 2, (TY + BY) / 2); GD(c, `gbolt_${i & 1}`, BX, BY, rot, 0.6 * z, kk, va);
          c.globalCompositeOperation = 'screen'; GD(c, `gbolt_${i & 1}`, BX, BY, rot, 0.6 * z, kk, 0.9 * va); GD(c, `gbolt_${(i + 1) & 1}`, BX + 6 * z, BY, rot + 0.12, 0.35 * z, kk * 0.8, 0.7 * va); c.globalCompositeOperation = 'source-over';
          c.globalCompositeOperation = 'screen'; W.draw(c, 'whalo_gold', TX, TY, tb * 3, (0.3 + 0.35 * tb / 0.16) * z, (0.3 + 0.35 * tb / 0.16) * z, 0.9 * a); c.globalCompositeOperation = 'source-over';
          GD(c, 'gshock_0', BX, BY, 0, (0.35 + 0.7 * tb / 0.16) * z, (0.35 + 0.7 * tb / 0.16) * z * V.KY / 0.55, 0.8 * a); } if (typeof mul0 === 'number') c.alphaMul = mul0; } } }
  // 捆仙绳: the rope wound round each one it holds (the rules' bind zones)
  function ropesDraw(c, V, G) { const zs = G && G.zones; if (!zs) return; for (const z of zs) { if (z.dead || z.kind !== 'bind' || z.src !== 'rope' || z.shape === 'lane') continue; const k = ((z.r || 30) / 40) * V.z, a = Math.min(1, (z.t || 0) / 0.1) * Math.min(1, ((z.life || 1) - (z.t || 0)) / 0.2);
      W.draw(c, `wrope_${z.id % 2}`, V.sx(z.x), V.sy(z.y), 0, k, k, a); } }
  const WEAPON_SHOTS = { bow: 1, zhentian: 1 };
  function blowsDraw(c, V) {
    for (let i = 0; i < blows.length; i++) { const o = blows[i], t = clock - o.at, slow = o.kind === 'cleave' ? 1.15 : 1; if (t > 0.36 * slow) { blows.splice(i--, 1); continue; }   // over the figures for under 0.4 s
      if (o.tip === undefined) { const tp = tipFn ? tipFn() : null; o.tip = tp && isFinite(tp.tipX) && !(tp.since > 0.1) ? [tp.tipX, tp.tipY] : null; }
      const to = Math.min(1, t / (0.07 * slow)), from = Math.max(0, (t - 0.1 * slow) / (0.26 * slow)), a = 1 - from * 0.6;
      if (o.kind === 'line') { const s0 = 40, E = [V.sx(o.x + Math.cos(o.d) * o.L), V.sy(o.y + Math.sin(o.d) * o.L) - 34 * V.z]; ribbon(c, `wspear_${o.v}`, o.tip ? (s) => [o.tip[0] + (E[0] - o.tip[0]) * s, o.tip[1] + (E[1] - o.tip[1]) * s] : (s) => [V.sx(o.x + Math.cos(o.d) * (s0 + (o.L - s0) * s)), V.sy(o.y + Math.sin(o.d) * (s0 + (o.L - s0) * s)) - 34 * V.z], (o.ev ? 0.95 : 0.75) * o.k * V.z, a, from, to, 6, V); continue; }
      const span = Math.min(Math.PI * 2, o.ang), a0 = o.d - o.turn * span / 2, R = o.R * (o.kind === 'lash' ? 0.9 : 1);
      const P0 = (s) => { const b = a0 + o.turn * span * s, r = R * (o.kind === 'lash' ? 0.75 + 0.25 * s : 1); return [V.sx(o.x + Math.cos(b) * r), V.sy(o.y + Math.sin(b) * r) - (30 + (o.kind === 'lash' ? 16 * Math.sin(s * 9) : 0)) * V.z]; };
      const P = o.tip ? (s) => { const q = P0(s), w = Math.max(0, 1 - s / 0.2); return [q[0] + (o.tip[0] - q[0]) * w, q[1] + (o.tip[1] - q[1]) * w]; } : P0;      // it leaves from the weapon's tip and runs into the swing
      const name = o.kind === 'cleave' ? `wcleave_${o.v}` : o.kind === 'lash' ? `wlash_${o.v}` : `wsweep_${o.v}`, k = (o.kind === 'cleave' ? 0.85 : o.kind === 'lash' ? 0.6 : 0.7) * (o.ev ? 1.2 : 1) * V.z;
      ribbon(c, name, P, k, a, from, to, Math.max(8, Math.round(span * 6)), V); } }
  function arrowsDraw(c, V, G) { const ss = G && G.shots; if (!ss) return;
    for (let i = 0; i < ss.length; i++) { const s = ss[i]; if (s.dead || s.side === 'shang' || !WEAPON_SHOTS[s.kind]) continue; const vx = (s.x - s.px) * V.z, vy = (s.y - s.py) * V.KY * V.z;
      const X = V.sx(s.x), Y = V.sy(s.y) - 30 * V.z, k = (s.kind === 'zhentian' ? 0.85 : 0.65) * V.z; W.draw(c, `warrow_${s.kind === 'zhentian' ? 1 : 0}`, X, Y, Math.atan2(vy, vx), k, k, veil(V, X, Y) * 0.5 + 0.5); } }
  // ---------------------------------------------------------------- 九龙神火罩
  // The dragons are a short act, not a standing picture (the user, 2026-11-26: nine evolved covers filled half the screen
  // with red dragons for their whole life and hid the fight). A cover lands: its dragons coil in for about half a second at
  // full strength (the act), then fall back to its sign for as long as it burns: a fine broken ring of ember on the ground
  // and two small flame-dragons circling low at under half strength. Everything is under the figures.
  // A budget across covers: at most ACTS acts in any ACT_SPAN seconds, a little staggered (三昧火龙 drops covers at every
  // thrust); a cover that lands while the budget is spent,
  // or close beside a cover whose act is playing, gets its sign only. Overlapping signs share their strength, so many
  // covers together never add up to a solid mass. When a cover lifts, only its sign climbs away.
  const ACTS = 2, ACT_SPAN = 2, ACT_HOLD = 0.5, ACT_FADE = 0.35, ACT_GAP = 0.22, SIGN_A = 0.34;
  let lastAct = -9; const actStarts = [];
  function watchCovers(G) { const zs = G && G.zones; if (zs) for (const z of zs) { if (z.dead || z.src !== 'fireCover' || z.kind !== 'burn') continue; let o = covers.get(z.id);
      if (!o) { const r = z.r || 78; let live = 0, near = false;
        for (const q of covers.values()) if (q.act >= 0 && clock < q.act + ACT_HOLD + ACT_FADE && Math.hypot(q.x - z.x, q.y - z.y) < r * 3) near = true;
        while (actStarts.length && actStarts[0] < clock - ACT_SPAN) actStarts.shift(); live = actStarts.length;
        const act = live < ACTS && !near ? Math.max(clock, lastAct + ACT_GAP) : -1; if (act >= 0) { lastAct = act; actStarts.push(act); }
        covers.set(z.id, (o = { born: clock, gone: -1, act, ev: !!z.evolved, lv: z.level || 1, x: z.x, y: z.y, r, hooded: hoods.some((q) => Math.hypot(q.x - z.x, q.y - z.y) < r) }));
        // the wet cinnabar wash only where an act plays, smaller and shorter than before (it does not follow the cover)
        if (ink && act >= 0) ink.bloom({ x: z.x, y: z.y, w: r * 3, splats: RING_SCRIPT, pigment: 'fire', life: 3, dry: [0.8, 1.6], sink: 2.4, hero: true }); }
      o.x = z.x; o.y = z.y; o.r = z.r || o.r; o.seen = frame; }
    for (const [id, o] of covers) { if (o.seen !== frame && o.gone < 0) { o.gone = clock; if (ink && clock - breakAt > 0.6) { breakAt = clock; ink.bloom({ x: o.x, y: o.y - o.r * 0.6, w: o.r * 2.6, splats: BREAK_SCRIPT, pigment: 'fire', life: 2.5, dry: [0.6, 1.2], sink: 2, hero: true }); } }
      if (o.gone >= 0 && clock - o.gone > 0.9) covers.delete(id); }
    // overlapping signs share their strength: each cover's share falls with how many others are within reach of it
    for (const o of covers.values()) { let nb = 0; for (const q of covers.values()) if (q !== o && Math.hypot(q.x - o.x, q.y - o.y) < (o.r + q.r) * 1.4) nb++; o.share = 1 / (1 + 0.7 * nb); } }
  let breakAt = -9;
  // the hero's patch (DESIGN.md 6): the player's own effects thin to a quarter over him, whole again by twice that
  function veil(V, X, Y) { const H = V.hero; if (!H || H[0] < -1e4) return 1; const dx = (X - H[0]) / (70 * V.z), dy = (Y - (H[1] - 60 * V.z)) / (95 * V.z), d = Math.sqrt(dx * dx + dy * dy); return d >= 2 ? 1 : d <= 1 ? 0.06 : 0.06 + 0.94 * (d - 1); }   // the space round the hero stays clear (the lead, 2026-11-25)
  // how many come in the act: 3 + its level, nine when evolved (DESIGN.md 7: 「現出九條火龍」 is the treasure at its height)
  const count = (o) => (o.ev ? 9 : Math.min(8, 3 + (o.lv || 1)));
  // how strong the act is now (0 before it starts and after it fades)
  // (2026-12-01, the user: 改进笔刷龙) round a painted hood the dragons are the improved brush cells (wdrgA_* on their own sheet, baked/dragons.webp, full pigment, gold belly,
  // four clawed legs, a head with gold horns), larger, at most three, and they stay the whole act: in over 0.3 s, coiling till 1.1 s, gone by
  // 1.45 s, on a circle wide enough that the longer body runs along it rather than crumpling round it. Those on the near side of the hood are drawn over it and the figures (coverOver), thinned near him; the far side under them.
  const DRW = createWonders('dragons'); DRW.loaded.then(() => DRW.image && warm(DRW.image));
  const DRG_HOLD = 1.1, DRG_IN = 0.3, better = (o) => !!FC && DRW.ready && o.hooded;
  const actA = (o) => { if (o.act < 0) return 0; const u = clock - o.act, H = better(o) ? DRG_HOLD : ACT_HOLD; return u < 0 ? 0 : u < H ? 1 : Math.max(0, 1 - (u - H) / ACT_FADE); };
  // dragon j of a cover in the act: where its body runs (tail s = 0 to head s = 1) in device px, how much is drawn, its alpha
  function dragon(o, j, V) {
    const bt = better(o), t = clock - o.act, inU = Math.min(1, t / (bt ? DRG_IN : 0.45)), sp = o.ev ? 1.7 : 1.25;
    const tier = j % 3, dir = tier === 1 ? -1 : 1, size = (o.ev ? 0.62 : 0.5) * (1 - 0.12 * tier) * o.r / 100 * (bt ? 1.3 : 1);
    const R = o.r * (o.ev ? 1.9 : 1.6) * (bt ? 1.45 : 1) * (1 - 0.24 * tier) * (1 + (1 - inU) * 1.4), bodyLen = 470 * size, span = Math.min(1.6, bodyLen / R);
    const b = ((j / 3) | 0) * (TAU / 3) + tier * 1.05 + dir * (t * sp + (1 - inU) * 2.2), lift0 = 46 + tier * (o.ev ? 120 : 96) + (1 - inU) ** 2 * 700;
    const P = (s) => { const a = b - dir * span * (1 - s), lift = lift0 + 22 * Math.sin(a * 2 + j) + (1 - s) * 18; return [V.sx(o.x + Math.cos(a) * R), V.sy(o.y + Math.sin(a) * R) - lift * V.z]; };
    const back = Math.sin(b) < -0.15; return { P, size, shown: [0, 1], from: 1 - inU, a: Math.min(1, t / 0.12) * actA(o) * (back ? (bt ? 0.8 : 0.55) : 1), v: j % 3, hv: j % 2, back, cell: bt ? 'wdrgA_' : 'wdrg_', sheet: bt ? DRW : W, head: bt ? 0.8 : 0.72 };   // the far side paler, as if behind smoke
  }
  // flame-dragon j (0 or 1) of a cover's sign: small, low, circling the ring; when the cover lifts it climbs away
  function signDragon(o, j, V, a) {
    const t = clock - o.born, outU = o.gone >= 0 ? Math.min(1, (clock - o.gone) / 0.9) : 0, size = 0.24 * o.r / 100 * (o.ev ? 1 : 1.15), R = o.r * 1.12 * (1 + outU * 0.4), span = Math.min(1.4, 470 * size / R);
    const b = j * Math.PI + t * 1.1, lift0 = 16 + 10 * j + outU * outU * 420;
    const P = (s) => { const q = b - span * (1 - s); return [V.sx(o.x + Math.cos(q) * R), V.sy(o.y + Math.sin(q) * R) - (lift0 + 8 * Math.sin(q * 2 + j)) * V.z]; };
    return { P, size, shown: [Math.min(1, outU * 1.3), 1], from: 0, a, v: j % 3, hv: j % 2 };
  }
  function drawDragon(c, d, V) {
    if (d.a <= 0.01) return;
    const cn = d.cell || 'wdrg_', kh = d.head || 0.72, k = d.size * V.z, last = ribbon(c, `${cn}${d.v}`, d.P, k, d.a, Math.max(d.from, d.shown[0]), 1, 12, V, d.sheet || W);
    if (last && d.from < 0.999) { const [p, rot, ky] = last; (d.sheet || W).draw(c, `${cn}head_${d.hv}`, p[0], p[1], rot, k * kh, ky * kh, d.a * veil(V, p[0], p[1])); }
  }
  // a cover's sign painted (2026-12-01; the thin pale-gold ring read as a UI circle): the scorched dry-brush ring on the ground at the
  // burn's radius, and five small tongues of the cover's painted flame standing on it, each leaning and swaying on its own, the near ones
  // larger. The ring comes in over 0.3 s; when the cover lifts the tongues shrink first, then the ring fades.
  function coverSign(c, V, o, X, Y, sign, outU) { const Sg = FC.m['firecover-sign'], F = FC.m['firecover-flame'], ks = (o.r * V.z) / Sg.r, a = sign * Math.max(0.35, veil(V, X, Y - 20 * V.z)), t = clock - o.born;
    c.setTransform(ks, 0, 0, ks * V.KY, X, Y); c.globalAlpha = 0.85 * a; c.drawImage(FC.img['firecover-sign'], -Sg.cx, -Sg.cy);
    const n = 5, up = Math.min(1, t / 0.35) * Math.max(0, 1 - outU * 1.6);
    if (up > 0.01) for (let j = 0; j < n; j++) { const b = (j / n) * TAU + (o.x % 7) + 0.4 * Math.sin(j * 3.1), fx = X + Math.cos(b) * o.r * V.z, fy = Y + Math.sin(b) * o.r * V.z * V.KY, near = 0.75 + 0.25 * Math.sin(b),
        kf = ((0.55 + 0.08 * Math.sin(clock * 9 + j * 2.3)) * o.r * V.z * near * up) / F.h, lean = 0.12 * Math.sin(clock * 3 + j);
      c.setTransform(kf * (j % 2 ? -1 : 1), 0, lean * kf, kf, fx, fy); c.globalAlpha = 0.9 * a; c.drawImage(FC.img['firecover-flame'], -F.cx, -F.cy); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  // all of a cover is under the figures (the tester's cover check): the ring, the sign's two dragons, and the act
  function coverGround(c, V) { for (const o of covers.values()) { const t = clock - o.born, outU = o.gone >= 0 ? Math.min(1, (clock - o.gone) / 0.9) : 0, A = actA(o), X = V.sx(o.x), Y = V.sy(o.y), k = o.r * (o.ev ? 1.5 : 1.3) / 160 * V.z;
      const sign = Math.min(1, t / 0.3) * (1 - outU) * (o.share ?? 1), ring = sign * (SIGN_A + (0.85 - SIGN_A) * A);
      if (FC) { coverSign(c, V, o, X, Y, Math.min(1, t / 0.3) * (1 - outU) * Math.max(0.5, o.share ?? 1), outU);   /* (the lead: clustered signs too faint) sharing never takes a sign below half */ if (A <= 0 || !o.hooded) continue; }   /* (2026-12-01, the treasures-done list) the painted sign; the dragons' act only where a hood dropped */
      else { W.draw(c, 'whalo_fire', X, Y, t * 0.15, k, k * V.KY, ring * veil(V, X, Y - 20 * V.z));
      const sa = duel.inDuel() ? 0 : SIGN_A * (o.share ?? 1) * Math.min(1, t / 0.4) * (1 - A) * (1 - outU * outU);
      if (sa > 0.01) for (let j = 0; j < 2; j++) drawDragon(c, signDragon(o, j, V, sa), V);
      if (A <= 0) continue; }
      if (better(o)) { for (let j = 0; j < Math.min(3, count(o)); j++) { const d = dragon(o, j, V); if (d.back) drawDragon(c, d, V); } }
      else for (let j = 0; j < count(o); j++) drawDragon(c, dragon(o, j, V), V);
      // pale 祥云 the dragons are half lost in, only while the act plays
      for (let i = 0; i < 3; i++) { const kc = o.r / 120 * V.z * (o.ev ? 1.2 : 1), dx = ((i - 1) * 1.3 + Math.sin(t * 0.4 + i) * 0.2) * o.r, lift = (60 + i * 70) * V.z;
        W.draw(c, `wcloud_${2 + (i % 2)}`, V.sx(o.x + dx), V.sy(o.y + (i - 1) * o.r * 0.4) - lift, 0, (i % 2 ? -kc : kc), kc, Math.min(1, (clock - o.act) / 0.3) * A * 0.8); } } }
  // the near side of a hooded cover's act, over the hood and the figures
  function coverOver(c, V) { for (const o of covers.values()) { if (!better(o) || actA(o) <= 0) continue; for (let j = 0; j < Math.min(3, count(o)); j++) { const d = dragon(o, j, V); if (!d.back) drawDragon(c, d, V); } } }
  // The cover itself (round 2, the treasures audit: no cover was ever seen, only a pale ring and red flicks): the painted hood (baked/firecover/:
  // cinnabar lacquer and bronze, nine dragons in relief, flame-shaped vents, a flaming pearl; gen/firecoverpics.prep.mjs) drops over the
  // target in the last 0.16 s before the burn begins, its rim the burn's width; it stands shut 0.5 s while the act's dragons coil round it
  // and tongues of flame lick out under its rim, then lifts and is gone by 0.8 s, leaving the burning ring (the sign) on the ground. The
  // figures in front of it are drawn again over it, and always the hero.
  let FC = null; const FC_JSON = new URL('../baked/firecover/firecover.json', import.meta.url).href, FC_JSON_PICS = { 'firecover-cover': new URL('../baked/firecover/firecover-cover.webp', import.meta.url).href, 'firecover-flame': new URL('../baked/firecover/firecover-flame.webp', import.meta.url).href, 'firecover-sign': new URL('../baked/firecover/firecover-sign.webp', import.meta.url).href };
  fetch(FC_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!FC_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(FC_JSON_PICS[n])).blob()); warm(img[n]); } FC = { m, img }; }).catch((e) => console.warn('treasures: the fire cover did not load', e));
  // (round 1: nine evolved hoods at once, and one at every thrust of 三昧火龙, walled off the fight, as the dragons did on 2026-11-26)
  // a budget like the dragons' acts: at most HOODS hoods begun in any second, none beside another; the rest of the covers get the sign only
  const hoods = [], HOODS = 2;
  // (round 2: in 三昧火龙 a hood dropped just above him stood over his head; round 3, one against his horse. The lead, after it landed: a wide
  // keep-out round him hid the hood whenever the foes swarmed him, which in play is most of the time.) No hood only where its drawn picture
  // would overlap his own drawn figure, his box from the figures' drawer plus 10 css px: that covers standing behind his head. A hood
  // that comes to overlap him as he rides on fades out in 0.1 s; anywhere else it shows, and he is drawn over it in any case.
  let heroBox = null, heroBoxAt = -1;
  function hoodOnHero(c, V, x0, y0, x1, y1) { if (!figs || !G0 || !G0.hero) return false;
    if (heroBoxAt !== frame) { heroBoxAt = frame; c.scissor([0, 0, 0, 0]); try { heroBox = figs(c, G0.hero); } catch (e) { heroBox = null; } c.scissor(null); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
    const b = heroBox, m = 10 * (V.dpr || 1); return !!b && x0 < b.right + m && x1 > b.left - m && y0 < b.bottom + m && y1 > b.top - m; }
  function hoodsDraw(c, V) { const z = V.z; hoods.sort((p, q) => p.y - q.y);
    for (let i = 0; i < hoods.length; i++) { const o = hoods[i], s0 = clock - o.at - o.delay; if (s0 > 0.8) { hoods.splice(i--, 1); continue; } if (!FC || s0 < -0.16) continue;
      const M = FC.m['firecover-cover'], X = V.sx(o.x), Y = V.sy(o.y), k = Math.min((1.9 * o.r * z) / M.w, (Y - c.canvas.height * 0.1) / M.h); let yo = 0, sq = 1, a = 1;
      if (s0 < 0) { const u = 1 + s0 / 0.16; yo = (1 - u * u) * 640 * z; }
      else { if (s0 < 0.08) sq = 0.9 + 0.1 * (s0 / 0.08); const l = Math.max(0, (s0 - 0.5) / 0.3); yo = l * l * 560 * z; a = 1 - l * l; }
      // over his drawn figure: none (from its first frame), or fading out in 0.1 s if he rides into it; he is drawn over it whole in any case
      const hw = (M.w * k) / 2, yT = Y - M.cy * k, yB = Y + (M.h - M.cy) * k, yM = yT + (yB - yT) * 0.42, on = hoodOnHero(c, V, X - hw * 0.94, yM, X + hw * 0.94, yB) || hoodOnHero(c, V, X - hw * 0.6, yT, X + hw * 0.6, yM),   /* its shape: the body, then the narrower dome and pearl */ dtc = clock - (o.seenAt ?? clock); o.seenAt = clock; o.hx = Math.max(0, Math.min(1, (o.hx ?? (on ? 1 : 0)) + (on ? 1 : -1) * dtc * 10)); const onHero = 1 - o.hx;   /* (judged where it stands, not where it falls) */
      if (on || a * onHero <= 0.004) continue;   /* (the unions round: fading over him it left a pale box under his horse) a hood his drawn figure overlaps is dropped at once */ c.setTransform(k, 0, 0, k * sq, X, Y - yo); c.globalAlpha = a * onHero; c.drawImage(FC.img['firecover-cover'], -M.cx, -M.cy);
      // tongues of flame licking out under the rim while it stands shut
      if (s0 >= 0.04 && s0 < 0.55) { const F = FC.m['firecover-flame'], u = (s0 - 0.04) / 0.51, fa = Math.min(1, u * 5) * Math.min(1, (1 - u) * 4);
        for (let j = 0; j < 4; j++) { const side = j % 2 ? 1 : -1, xr = side * (0.36 + 0.1 * (j >> 1)), kf = (0.34 + 0.08 * Math.sin(s0 * 22 + j * 1.7)) * o.r * z / F.h * 1.6;
          c.setTransform(kf * side, 0, 0, kf, X + xr * M.w * k, Y + (j >> 1 ? 4 : -2) * z); c.globalAlpha = fa * 0.95 * onHero; c.drawImage(FC.img['firecover-flame'], -F.cx, -F.cy); } }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
      if (figs && yo < 30 * z) frontOf(c, o, (M.w * k) / z, (M.h * k) / z); } }
  // ---------------------------------------------------------------- 乾坤圈
  // the ring flies low, a thin gold circle the size of what it hits (a figure and a half), under the figures; each foe it strikes
  // gets one quick thin flash over him, gone in 0.35 s. Many rings read as many quick flashes, never as stacked discs.
  const ringHits = [];
  // 乾坤圈 in brush (2026-12-02; the user: the treasures are ink-and-brush painting again, painted better; design in the shared notes,
  // treasures-audit/ring-brush-design.md; cells gen/ring2.cells.mjs on their own sheet, baked/ring2): the ring one loaded ink turn with gold
  // inside and 哪吒's silk flicked back, painted at three tilts and turned through them as it flies; a dry stroke laid behind it along its
  // real path, bent where it bounced; at each strike a blot thrown on along the blow, and a 淡墨 bloom under the struck foe that dries; the
  // evolved rings fly home on a wetter stroke and close in a small 圆相 at his hand. Over the figures, thinned near him, never below 0.6.
  const RR = createWonders('ring2'); RR.loaded.then(() => RR.image && warm(RR.image)); const ringMarks = [], ringCatches = [], ringPaths = new Map();
  function ringsBrush(c, V, G, over) { const ss = G && G.shots; const z = V.z;
    if (!over) { for (let i = 0; i < ringMarks.length; i++) { const o = ringMarks[i], t = clock - o.at; if (t > 0.9) { ringMarks.splice(i--, 1); continue; }
        const a = 0.55 * Math.min(1, t / 0.06) * (1 - Math.max(0, (t - 0.35) / 0.55)), k = 0.55 * z * (0.85 + 0.15 * Math.min(1, t / 0.15)); RR.draw(c, `rr_mark_${o.v}`, V.sx(o.x), V.sy(o.y), 0, k, k * V.KY, a); } return; }
    if (!ss) return;
    for (const [s, P] of ringPaths) if (s.dead || s.kind !== 'ring' || P.seen !== frame - 1) ringPaths.delete(s);
    for (let i = 0; i < ss.length; i++) { const s = ss[i]; if (s.dead || s.side === 'shang' || s.kind !== 'ring') continue;
      let P = ringPaths.get(s); const last = P && P.pts[P.pts.length - 1];
      if (!P || P.id !== s.id || (last && Math.hypot(last[0] - s.x, last[1] - s.y) > 160)) ringPaths.set(s, (P = { pts: [], seen: frame, id: s.id }));   /* shots are pooled: a new id is a new ring */
      P.seen = frame; P.pts.push([s.x, s.y, clock]); const keep = s.back ? 0.17 : 0.1;   /* (round 2, the lead: shorter and quicker, nothing left lying) */ while (P.pts.length > 2 && clock - P.pts[1][2] > keep) P.pts.shift();
      const ev = !!(s.evolved || s.returns), X = V.sx(s.x), Y = V.sy(s.y) - 20 * z, av = 0.95 * Math.max(0.6, veil(V, X, Y)), aR = 0.97 * Math.max(0.85, veil(V, X, Y)), Dd = 2.5 * (s.r || 14) * (ev ? 1.15 : 1), kr = (Dd / 100) * z;
      // the stroke behind it, along its path on screen (bent where it bounced), loaded at the ring
      const Q = P.pts.map((p) => [V.sx(p[0]), V.sy(p[1]) - 20 * z]); let L = 0; const cum = [0]; for (let j = 1; j < Q.length; j++) { L += Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]); cum.push(L); }
      // (round 3 in the game: as a ribbon of strips it showed dark seams where they overlapped) one straight piece, or two split where it
      // bounced, the cell's own length laid along each; it ends at the ring's back edge
      const to = L - 0.42 * Dd * z - (ev ? (i % 4) * 0.022 * (s.speed || 520) * z : 0), name = s.back ? `rr_back_${i % 2}` : `rr_trail_${i % 2}`, C = RR.cell(name);
      if (C && L > 8 * z && to > 0.25 * L) { let jb = -1, best = 0.35; for (let j = 1; j < Q.length - 1; j++) { const a1 = Math.atan2(Q[j][1] - Q[j - 1][1], Q[j][0] - Q[j - 1][0]), a2 = Math.atan2(Q[j + 1][1] - Q[j][1], Q[j + 1][0] - Q[j][0]), dt2 = Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1))); if (dt2 > best) { best = dt2; jb = j; } }
        const at = (d) => { let j = 1; while (j < cum.length - 1 && cum[j] < d) j++; const f = (d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1); return [Q[j - 1][0] + (Q[j][0] - Q[j - 1][0]) * f, Q[j - 1][1] + (Q[j][1] - Q[j - 1][1]) * f]; };
        const cuts = jb > 0 && cum[jb] < to ? [0, cum[jb], to] : [0, to], kA = kr * (s.back ? 1.6 : 1.4), aT = av * 0.8;
        for (let q = 0; q + 1 < cuts.length; q++) { const A = at(cuts[q]), Bp = at(cuts[q + 1]), u0 = cuts[q] / to, u1 = cuts[q + 1] / to, len = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]); if (len < 1) continue;
          const rot = Math.atan2(Bp[1] - A[1], Bp[0] - A[0]), kx = len / ((u1 - u0) * C[7]), lx = (-C[5] + C[7] * u0) * kx;
          RR.draw(c, name, A[0] - Math.cos(rot) * lx, A[1] - Math.sin(rot) * lx, rot, kx, (Math.cos(rot) < 0 ? -1 : 1) * kA, aT, u0, u1); } }
      // the ring, along its flight, turning through its three paintings (its body's floor 0.85 beside him: round 2, faint as it left his
      // side). Evolved (round 2: four on one foe read as a knot): each drawn a few hundredths behind the last along its own path, its plane
      // fanned apart; the rules' rings are where they are
      const q = ev ? i % 4 : 0; let RX = X, RY = Y, rot = 0; { const vx = (s.x - s.px) * z, vy = (s.y - s.py) * V.KY * z; rot = Math.hypot(vx, vy) > 0.01 ? Math.atan2(vy, vx) : (P.rot || 0); }
      if (q && P.pts.length > 2) { const tq = clock - 0.022 * q; let j = P.pts.length - 1; while (j > 0 && P.pts[j - 1][2] > tq) j--; if (j > 0) { const p0 = P.pts[j - 1], p1 = P.pts[j], f = Math.max(0, Math.min(1, (tq - p0[2]) / ((p1[2] - p0[2]) || 1)));
          RX = V.sx(p0[0] + (p1[0] - p0[0]) * f); RY = V.sy(p0[1] + (p1[1] - p0[1]) * f) - 20 * z; } }
      const dtP = Math.min(0.05, clock - (P.lt ?? clock)); P.lt = clock; P.rot = rot; if (P.srot === undefined) P.srot = rot;
      const dr = Math.atan2(Math.sin(rot - P.srot), Math.cos(rot - P.srot)); P.srot += dr * Math.min(1, dtP * 15); { const d2 = Math.atan2(Math.sin(rot - P.srot), Math.cos(rot - P.srot)); if (Math.abs(d2) > 1.1) P.srot = rot - Math.sign(d2) * 1.1; }   /* never lagging so far it swings through the ring's hole */   // the silk on a spring: it trails, and snaps over when the ring turns
      const sp = Math.abs(Math.cos(clock * 11 + i * 1.3 + q * 0.9)), tl = sp > 0.8 ? 0 : sp > 0.42 ? 1 : 2, f = [1, 0.56, 0.24][tl], fan = q ? (q - 1.5) * 0.32 : 0, rr = rot + fan;
      const kx0 = RX - Math.cos(rr) * 45 * f * kr, ky0 = RY - Math.sin(rr) * 45 * f * kr, sr = P.srot + fan * 0.5;
      RR.draw(c, `rr_silk_${ev ? 1 : 0}_${Math.floor(clock * 14 + i) % 3}`, kx0, ky0, sr, kr, kr * (Math.cos(sr) < 0 ? -1 : 1), aR);
      RR.draw(c, `rr_ring_${ev ? 1 : 0}_${tl}`, RX, RY, rr, kr, kr * (Math.cos(rr) < 0 ? -1 : 1), aR); } }
  function ringsBrushOver(c, V) { const z = V.z;
    for (let i = 0; i < ringHits.length; i++) { const o = ringHits[i], t = clock - o.at; if (t > 0.3) { ringHits.splice(i--, 1); continue; }
      const X = V.sx(o.x), Y = V.sy(o.y) - 44 * z, rot = Math.atan2(o.dy * V.KY, o.dx), k = 0.5 * z * (0.75 + 0.35 * Math.min(1, t / 0.12)), a = Math.min(1, t / 0.03) * (1 - Math.max(0, (t - 0.12) / 0.18)) * Math.max(0.6, veil(V, X, Y));
      RR.draw(c, `rr_hit_${o.v}`, X, Y, rot, k, k * (Math.cos(rot) < 0 ? -1 : 1), a); }
    const h = G0 && G0.hero; for (let i = 0; i < ringCatches.length; i++) { const o = ringCatches[i], t = clock - o.at; if (t > 0.25 || !h) { ringCatches.splice(i--, 1); continue; }
      const q = t / 0.25, k = 0.55 * z * (1.3 - 0.4 * q); RR.draw(c, 'rr_catch', V.sx(h.x) + 16 * z, V.sy(h.y) - 70 * z, q * 0.8, k, k, 0.9 * (1 - q * q)); } }
  // (the generated ring pictures of d9facfb, baked/ring/, are gone with the brush ring; until its sheet loads nothing is drawn, as for the tower)
  function ringsGround(c, V, G, over) { if (RR.ready) ringsBrush(c, V, G, over); }
  function ringsOver(c, V) { if (RR.ready) ringsBrushOver(c, V); }
  // ---------------------------------------------------------------- 打神鞭: the lash and the talismans it leaves
  const talismans = [], whipMarks = [];
  // 打神鞭's pictures (gen/whippics.prep.mjs -> baked/whip/: the jointed rod and the burst it leaves, generated in the figures' hand)
  // 番天印's pictures (baked/seal/, gen/sealpics.prep.mjs): the seal and its cinnabar print, each its own literal URL
  let SL = null; const SEAL_JSON = new URL('../baked/seal/seal.json', import.meta.url).href, SEAL_JSON_PICS = { 'seal-seal': new URL('../baked/seal/seal-seal.webp', import.meta.url).href, 'seal-print': new URL('../baked/seal/seal-print.webp', import.meta.url).href };
  fetch(SEAL_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!SEAL_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(SEAL_JSON_PICS[n])).blob()); warm(img[n]); } SL = { m, img }; }).catch((e) => console.warn('treasures: the seal did not load', e));
  let WP = null; const WHIP_JSON = new URL('../baked/whip/whip.json', import.meta.url).href, WHIP_JSON_PICS = { 'whip-rod': new URL('../baked/whip/whip-rod.webp', import.meta.url).href, 'whip-mark': new URL('../baked/whip/whip-mark.webp', import.meta.url).href };
  fetch(WHIP_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!WHIP_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(WHIP_JSON_PICS[n])).blob()); warm(img[n]); } WP = { m, img }; }).catch((e) => console.warn('treasures: the whip did not load', e));
  // the burst of cracks where it struck, on the ground, fading over 0.7 s
  function whipGround(c, V) { if (!WP) return; const M = WP.m['whip-mark']; for (let i = 0; i < whipMarks.length; i++) { const o = whipMarks[i], t = clock - o.at; if (t > 0.7) { whipMarks.splice(i--, 1); continue; }
      const k = ((o.ev ? 96 : 80) * V.z) / M.w * (0.8 + 0.2 * Math.min(1, t / 0.08)), a = Math.min(1, t / 0.04) * (1 - Math.max(0, (t - 0.35) / 0.35)); c.setTransform(k * o.flip, 0, 0, k, V.sx(o.x), V.sy(o.y)); c.globalAlpha = a; c.drawImage(WP.img['whip-mark'], -M.cx, -M.cy); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  function columnsOver(c, V) {
    for (let i = 0; i < columns.length; i++) { const o = columns[i], t = clock - o.at; if (t < 0) continue; if (t > 0.3) { columns.splice(i--, 1); continue; }
      if (t >= 0.07 && !o.hit) { o.hit = 1; talismans.push({ x: o.x, y: o.y, at: clock, v: o.v, life: 0.3 }); }
      // (round 2, the treasures audit: one thin lash could not be seen at game size) the whip itself, a painted rod of twenty-one joints
      // (baked/whip/), raised beside him on the side toward the hero, comes down on his head in 0.1 s, rests a moment and is gone (round
      // 2: at its painted thickness, about 4 units, a thin stick at game size: drawn half again as thick)
      if (!WP) continue; const Rm = WP.m['whip-rod'], side = o.ax < o.x ? -1 : 1, len = (o.ev ? 160 : 140) * V.z, k = len / Rm.w, kt = k * 1.6, PX = V.sx(o.x + side * 92), PY = V.sy(o.y) - 92 * V.z, TX = V.sx(o.x), TY = V.sy(o.y) - 64 * V.z;
      const rf = Math.atan2(TY - PY, TX - PX), r0 = rf + side * 1.35, q = Math.min(1, t / 0.1), rot = r0 + (rf - r0) * q * q + (t > 0.1 ? Math.sin((t - 0.1) * 40) * 0.05 * Math.max(0, 1 - (t - 0.1) / 0.12) : 0), a = Math.min(1, t / 0.03) * Math.max(0, 1 - Math.max(0, t - 0.2) / 0.1) * Math.max(0.4, veil(V, (PX + TX) / 2, (PY + TY) / 2));
      const cs = Math.cos(rot), sn = Math.sin(rot); if (a > 0.004) { c.setTransform(cs * k, sn * k, -sn * kt, cs * kt, PX, PY); c.globalAlpha = a; c.drawImage(WP.img['whip-rod'], -Rm.cx, -Rm.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
      if (t >= 0.1 && !o.marked) { o.marked = 1; whipMarks.push({ x: o.x, y: o.y, at: clock, ev: o.ev, flip: side }); onKick(o.ev ? 3 : 2); } }
    for (let i = 0; i < talismans.length; i++) { const o = talismans[i], t = clock - o.at; if (t > o.life) { talismans.splice(i--, 1); continue; }
      const X = V.sx(o.x), Y = V.sy(o.y) - (56 + 10 * Math.max(0, 1 - t / 0.08)) * V.z, a = Math.min(1, t / 0.05) * Math.min(1, (o.life - t) / 0.15), k = 0.4 * V.z;
      W.draw(c, `wfu_${o.v}`, X, Y, Math.sin(t * 9 + o.v) * 0.12, k, k, a * veil(V, X, Y)); } }
  // lay a cell (drawn along +x) along a path P(s), s = 0 .. 1 in device px, in N strips: its stroke bends with the path;
  // k: device px per unit across it; only s in [from, to] is drawn; the back stays up whichever way the path runs
  function ribbon(c, name, P, k, a, from = 0, to = 1, N = 10, V = null, SH = W) {   // SH: the sheet the cell is on
    const C = SH.cell(name); if (!C || a <= 0) return null; let last = null;
    for (let i = 0; i < N; i++) { const u0 = i / N, u1 = Math.min(1, (i + 1) / N + 0.015); if (u1 < from || u0 > to) continue;
      const P0 = P(u0), P1 = P(u1), dx = P1[0] - P0[0], dy = P1[1] - P0[1], len = Math.hypot(dx, dy) || 1, rot = Math.atan2(dy, dx), kx = len / ((u1 - u0) * C[7]), ky = (Math.cos(rot) < 0 ? -1 : 1) * k;
      const lx = (-C[5] + C[7] * u0) * kx; SH.draw(c, name, P0[0] - Math.cos(rot) * lx, P0[1] - Math.sin(rot) * lx, rot, kx, ky, a * (V ? veil(V, P0[0], P0[1]) : 1), u0, u1); last = [P1, rot, ky]; }
    return last;
  }
  // ---------------------------------------------------------------- 混天绫: the red silk round its arc, Ma Yuan's water rolling out under it
  function silkCentre(o) { const h = G0 && G0.hero; return h && o.follow ? [h.x + o.dx, h.y + o.dy] : [o.x, o.y]; }
  function silksDraw(c, V, layer) {
    for (let i = 0; i < silks.length; i++) { const o = silks[i], t = clock - o.at; if (t > o.life + 0.5) { if (layer === 'over') silks.splice(i--, 1); continue; }
      const [cx, cy] = silkCentre(o), a0 = o.dir - o.turn * o.ang / 2, span = o.turn * o.ang * (o.ev ? 2 : 1), k = o.R / (o.ev ? 260 : 300) * V.z;
      if (layer === 'ground') { const rings = o.ev ? 3 : 1 + Math.min(2, (o.lv - 1) >> 1);       // the water: bands rolling outward behind the silk
        for (let r = 0; r < rings; r++) { const tw = t - 0.04 - r * 0.12; if (tw < 0) continue; const R = o.R * (1.02 + r * 0.22 + 0.5 * Math.min(1, tw / 0.6)), wa = Math.min(1, tw / 0.08) * (1 - Math.max(0, (tw - 0.35) / 0.5));
          const sp = o.ev ? TAU : Math.abs(o.ang) * 1.05, b0 = o.ev ? clock * 0.3 * o.turn : o.dir - sp / 2;
          ribbon(c, `wwave_${(r + o.v) % 2}`, (s) => [V.sx(cx + Math.cos(b0 + sp * s) * R), V.sy(cy + Math.sin(b0 + sp * s) * R)], 0.32 * V.z, wa * 0.6, 0, Math.min(1, tw / 0.14), o.ev ? 28 : 14, V); } continue; }
      const draw = Math.min(1, t / (o.ev ? 0.2 : 0.12)), pull = Math.max(0, (t - o.life * 0.55) / (o.life * 0.45)), gone = Math.max(0, 1 - Math.max(0, t - 0.18) / 0.12), ks = Math.min(k, 0.5 * V.z); if (gone <= 0) continue;   // over the figures for under 0.4 s    // unfurled from the hand, then pulled back from its root
      if (!o.ev) { ribbon(c, `wsilk_${o.v}`, (s) => { const a = a0 + span * s; return [V.sx(cx + Math.cos(a) * o.R), V.sy(cy + Math.sin(a) * o.R) - (30 + 20 * Math.sin(s * 6 + t * 4)) * V.z]; }, ks, 0.8 * gone * Math.min(1, t / 0.04) * (1 - pull * 0.6), pull, draw, 18, V); continue; }
      // 翻江 evolved: not a band but a turning wave: five lengths of silk chasing each other round him, each its own pull of the
      // brush (gaps between them: the broken edge), rising and falling as a wave runs round, thinner toward their ends
      for (let q = 0; q < 5; q++) { const tq = t - q * 0.05; if (tq < 0) continue; const len = 0.32 + 0.08 * (q % 2), b0 = a0 + o.turn * (q / 5 * Math.PI * 2 + tq * 4.2), dq = Math.min(1, tq / 0.12);
        ribbon(c, `wsilk_${(o.v + q) % 2}`, (s) => { const a = b0 + o.turn * len * Math.PI * 2 * s, rr = o.R * (0.92 + 0.16 * Math.sin(a * 3 - tq * 7) + 0.1 * s); return [V.sx(cx + Math.cos(a) * rr), V.sy(cy + Math.sin(a) * rr) - (26 + 26 * Math.sin(a * 2 + tq * 6)) * V.z]; },
          ks * (0.75 - 0.08 * q), gone * Math.min(1, tq / 0.04) * (1 - pull * 0.7), pull, dq, 18, V); } } }
  // ---------------------------------------------------------------- 火尖枪: each burning lane is one thrust of cinnabar with hooked fire
  function watchLanes(G) { const zs = G && G.zones; if (zs) for (const z of zs) { if (z.dead || z.src !== 'fireSpear' || z.kind !== 'burn') continue; let o = lanes.get(z.id);
      if (!o) { lanes.set(z.id, (o = { born: clock, gone: -1, x: z.x, y: z.y, dir: z.dir || 0, len: z.len || 240, ev: !!z.evolved }));
        if (ink && !SF.ready && lanes.size < 4) ink.bloom({ x: z.x + Math.cos(o.dir) * o.len * 0.5, y: z.y + Math.sin(o.dir) * o.len * 0.5, w: o.len * 1.3, splats: BREAK_SCRIPT, pigment: 'fire', life: 4, dry: [0.8, 1.6], sink: 2.4, hero: true }); }
      o.seen = frame; }
    for (const [id, o] of lanes) { if (o.seen !== frame && o.gone < 0) o.gone = clock; if (o.gone >= 0 && clock - o.gone > 0.5) lanes.delete(id); } }
  // 火尖枪 in brush (2026-12-01; the user: the treasures are ink-and-brush painting again, painted better; design in the shared notes,
  // treasures-audit/firespear-brush-design.md; cells in gen/spearfire.cells.mjs on their own sheet). One full thrust at a time:
  //   the brush pressed down at his hand (sfgather), the stroke of fire laid out from his hand to its reach in 0.09 s (sfbody, three
  //   paintings swapped while it holds), ink and cinnabar thrown off the tip (sfsplash), then from 0.28 s it dries from the hand forward
  //   into its broken ghost (sfbreak), which lifts a little and is gone by 0.62 s.
  // A fork, or a second or third thrust while one is full, is the lighter stroke of the brush splitting (sffork). Over the figures,
  // thinned near him. The burn lanes are on the ground: wet cinnabar (sfbloom) drying to a scorch (sfscorch), small flames standing on it.
  const SF = createWonders('spearfire'); SF.loaded.then(() => SF.image && warm(SF.image));
  // round 2 (the lead on round 1: slender, laid out along its length, the splash a beat after the point arrives, the body breaking into
  // dry fragments while its ink bloom stays and dries): 0–0.06 s laid from his hand out; 0.08 s 泼墨 off the point; held to 0.22 s;
  // then broken into dry fragments by 0.5 s; the 淡墨 bloom it left on the paper stays to 0.6 s and has dried away by 1.2 s
  const SF_LIFE = 1.8;
  // A straight stroke drawn from its cell by the pivot: his hand is the cell's x = 0 in every cell of the set (body, bloom, break, fork),
  // all at one scale kx, so they lie on each other; x0..x1 (cell units, null for the cell's end) is the part shown. In two pieces split
  // at x = 130, so the part at his hand thins on its own (a ribbon's many overlapping pieces show as seams in the half-clear tail).
  // which: 'hand' (the dry tail, x < 130: drawn under the figures), 'head' (the loaded head on: over them, thinned near him no lower
  // than 0.6, round 4: a thrust straight down from his hand lay wholly inside his thinning and read as a dark line), or both
  function sfStrip(c, name, X0, Y0, ux, uy, kx, ky, a, x0, x1, V, which = 'both') { const C = SF.cell(name); if (!C || a <= 0.01) return;
    const rot = Math.atan2(uy, ux), u = (x) => Math.max(0, Math.min(1, (C[5] + x) / C[7])), U0 = x0 == null ? 0 : u(x0), U1 = x1 == null ? 1 : u(x1), Us = u(130), ks = (ux < 0 ? -1 : 1) * ky;
    for (const [p0, p1, part] of [[U0, Math.min(U1, Us), 'hand'], [Math.max(U0, Us), U1, 'head']]) { if (p1 <= p0 || (which !== 'both' && which !== part)) continue; const xm = ((p0 + p1) / 2) * C[7] - C[5], vl = veil(V, X0 + ux * kx * xm, Y0 + uy * kx * xm);
      SF.draw(c, name, X0, Y0, rot, kx, ks, a * (part === 'head' ? Math.max(0.6, vl) : vl), p0, p1); } }
  // round 3 (the lead on round 2: presence, not method): held at full strength to 0.3 s, the strike larger than the stroke, the break
  // seen (fragments drifting on along the thrust, embers rising), the bloom staying and drying from the edges in for over a second
  function sfThrusts(c, V, layer = 'over') { const z = V.z, over = layer === 'over';
    for (const o of thrusts) { const t = clock - o.at; if (t < -0.05 || t > SF_LIFE) continue;
      const cs = Math.cos(o.d), sn = Math.sin(o.d) * V.KY, n = Math.hypot(cs, sn), ux = cs / n, uy = sn / n, rot = Math.atan2(uy, ux), full = o.paint && !o.fork;
      const X0 = V.sx(o.x) + (o.fork ? 0 : ux * 14 * z), Y0 = V.sy(o.y) - 70 * z, wr = Math.min(1.4, (o.fork ? o.w / 0.33 : o.w) / 34);
      if (over && full && t < 0.14) { const g = Math.min(1, (t + 0.05) / 0.06), kg = 0.95 * z * wr * (0.7 + 0.3 * g); SF.draw(c, 'sfgather', X0, Y0, rot, kg, kg, Math.min(1, g * 2) * (t < 0.06 ? 1 : 1 - (t - 0.06) / 0.08) * Math.max(0.45, veil(V, X0, Y0))); }
      if (t < 0) continue;
      const name = full ? `sfbody_${(o.v + Math.floor(t * 10)) % 3}` : `sffork_${(o.v + Math.floor(t * 10)) % 2}`, xT = full ? 430 : 300;
      const kx = Math.min(o.L, 330) * z / xT, ky = (full ? 1.45 : 0.8) * z * wr, draw = Math.min(1, t / 0.06), reach = draw < 1 ? draw * xT : null, from = Math.max(0, (t - 0.3) / 0.16) * xT;
      const str = full ? 1 : 0.75, aB = t < 0.3 ? 1 : Math.max(0, 1 - (t - 0.3) / 0.14);
      // the bloom: wet as it is laid, then from 0.7 s crossing to its dried tide line, which lingers and goes by 1.8 s
      const wet = t < 0.7 ? 0.8 : Math.max(0, 0.8 * (1 - (t - 0.7) / 0.3)), dried = t < 0.7 ? 0 : t < 1.0 ? 0.8 * (t - 0.7) / 0.3 : Math.max(0, 0.8 * (1 - (t - 1.2) / 0.6));
      if (full && !over) { const Cw = SF.cell(`sfwash_${o.v % 2}`), vm = Math.max(0.45, veil(V, X0 + ux * kx * 260, Y0 + uy * kx * 260)), ks = (ux < 0 ? -1 : 1) * ky;   // only under the full thrust; one piece (a bloom thinned in two pieces shows a step)
        if (Cw && wet > 0.01) SF.draw(c, `sfwash_${o.v % 2}`, X0, Y0, rot, kx, ks, wet * vm, 0, reach == null ? 1 : Math.max(0, Math.min(1, (Cw[5] + reach) / Cw[7])));
        if (dried > 0.01) SF.draw(c, `sfwashdry_${o.v % 2}`, X0, Y0, rot, kx, ks, dried * vm * 0.8); }
      if (aB > 0.01) sfStrip(c, name, X0, Y0, ux, uy, kx, ky, aB * str, from > 0 ? from : null, reach, V, over ? 'head' : 'hand');
      if (!over) continue;
      // the break: dry fragments drifting on along the thrust and lifting, embers rising
      const aK = t < 0.28 ? 0 : t < 0.36 ? (t - 0.28) / 0.08 : Math.max(0, 1 - (t - 0.45) / 0.3), dr = Math.max(0, t - 0.28);
      if (aK > 0.01) sfStrip(c, `sfbreak_${o.v % 2}`, X0 + ux * kx * 90 * dr, Y0 + uy * kx * 90 * dr - 30 * z * dr, ux, uy, kx * (full ? 1 : xT / 430), ky * (full ? 1 : 0.75), aK * str * 0.95, null, null, V);
      // 泼墨: off the point a beat after it arrives, larger than the stroke, thrown on along the thrust
      if (t > 0.06 && t < 0.62) { const u = (t - 0.06) / 0.56, tx = X0 + ux * kx * xT, ty = Y0 + uy * kx * xT, ks = (0.45 + 0.3 * Math.min(1, u * 4)) * z * wr * (full ? 1 : 0.35);
        SF.draw(c, `sfsplash_${o.v % 2}`, tx, ty, rot, ks, (ux < 0 ? -1 : 1) * ks, (u < 0.5 ? 1 : 1 - (u - 0.5) * 2) * Math.max(0.5, veil(V, tx, ty))); } }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  // a straight lane drawn as one piece of its cell (a ribbon's overlapping pieces show as seams in a thin wash); from u0 to u1 of it
  function laneStrip(c, name, X0, Y0, X1, Y1, k, a, u0, u1, V) { const C = SF.cell(name); if (!C || a <= 0.01 || u1 <= u0) return;
    const dx = X1 - X0, dy = Y1 - Y0, len = Math.hypot(dx, dy) || 1, rot = Math.atan2(dy, dx), kx = len / C[7], pu = C[5] / C[7], X = X0 + dx * pu, Y = Y0 + dy * pu;
    SF.draw(c, name, X, Y, rot, kx, (Math.cos(rot) < 0 ? -1 : 1) * k, a * veil(V, X0 + dx / 2, Y0 + dy / 2), u0, u1); }
  function sfLanes(c, V) { const share = Math.min(1, 6 / Math.max(1, lanes.size)), inDuel = duel.inDuel();
    for (const o of lanes.values()) { if (inDuel && clock - o.born > 0.6) continue; const t = clock - o.born, out = o.gone >= 0 ? Math.min(1, (clock - o.gone) / 0.5) : 0, draw = Math.min(1, t / 0.12), v = Math.abs(Math.round(o.x)) % 2;
      const P = (s) => [V.sx(o.x + Math.cos(o.dir) * o.len * s), V.sy(o.y + Math.sin(o.dir) * o.len * s)], wet = Math.max(0, 1 - Math.max(0, t - 0.6) / 0.9), k = 0.55 * V.z * V.KY * (1 + 0.3 * wet), a = 0.85 * share * (1 - out);
      const [X0, Y0] = P(0), [X1, Y1] = P(1);
      laneStrip(c, `sfbloom_${v}`, X0, Y0, X1, Y1, k, a * 0.85 * wet, 0, draw, V);
      laneStrip(c, `sfscorch_${v}`, X0, Y0, X1, Y1, k, a * 0.8 * (1 - wet), 0, 1, V);
      const nf = Math.min(4, Math.max(2, Math.round(o.len / 75))), step = share < 0.5 ? 2 : 1;   // flames standing along it while it burns, flickering; fewer where many lanes crowd
      for (let i = 0; i < nf; i += step) { const [fx, fy] = P((i + 0.5) / nf), kf = 0.5 * V.z * Math.min(1, Math.max(0, (t - 0.15) / 0.2)) * (0.85 + 0.15 * Math.sin(clock * 7 + i * 2.1)) * Math.min(1, t / 0.25) * (1 - out);
        if (kf > 0.01) SF.draw(c, `sfflame_${(i + Math.floor(clock * 6)) % 3}`, fx, fy, 0.12 * Math.sin(clock * 5 + i * 1.7), kf, kf, a * 0.9 * veil(V, fx, fy)); } }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
  function spearsOver(c, V) { if (SF.ready) sfThrusts(c, V); }   // (the painted spear and jet pictures of 0c28f91 are gone: the user, 2026-12-01, brush again)
  function thrustsDraw(c, V) { if (SF.ready) sfThrusts(c, V, 'ground'); for (let i = 0; i < thrusts.length; i++) { const o = thrusts[i], t = clock - o.at; if (t < 0) continue; if (t > (SF.ready ? SF_LIFE : 0.45)) { thrusts.splice(i--, 1); continue; } if (SF.ready) continue; if (t > 0.38) continue;
      const draw = Math.min(1, t / 0.06), a = t < 0.12 ? 1 : 1 - (t - 0.12) / 0.26, from = Math.max(0, (t - 0.14) / 0.24);     // thrust out in 0.06 s, held, then gone from the hand first
      const L = Math.min(o.L, 240); ribbon(c, `wthrust_${o.v}`, (s) => [V.sx(o.x + Math.cos(o.d) * L * s), V.sy(o.y + Math.sin(o.d) * L * s) - 34 * V.z], Math.min(o.k, 0.6) * V.z, a, from, draw, 8, V); } }   /* beside the painted jet the brush thrusts are thin lines */   // reach by the lane on the ground, not by a stroke across the screen
  // a lane is a full stroke for its first 0.3 s, then a thin low ember line for the rest of its burn (the user, 2026-11-26:
  // the evolved spear's forks left a standing star of thick red strokes over most of the screen); many lanes share their strength
  function lanesDraw(c, V) { if (SF.ready) { sfLanes(c, V); return; } const share = Math.min(1, 6 / Math.max(1, lanes.size)), inDuel = duel.inDuel();
    for (const o of lanes.values()) { if (inDuel && clock - o.born > 0.35) continue; const t = clock - o.born, out = o.gone >= 0 ? Math.min(1, (clock - o.gone) / 0.5) : 0, draw = Math.min(1, t / 0.1), q = Math.min(1, Math.max(0, (t - 0.3) / 0.25));   /* (the unions round: in 三昧火龙 three full feathered strokes a thrust, over the painted jet, read as red bundles) with the painted thrust, a lane is only its ember line */
      const a = (1 - q + q * 0.3 * share) * (1 - out), w = (o.ev ? 0.75 : 0.55) * (1 - 0.45 * q);
      const P = (s) => [V.sx(o.x + Math.cos(o.dir) * o.len * s), V.sy(o.y + Math.sin(o.dir) * o.len * s) - 18 * (1 - 0.6 * q) * V.z];
      ribbon(c, `wthrust_${Math.floor(clock * 6 + o.x) % 2}`, P, w * V.z, a, out, draw, 8, V); } }       // the fire flickers by swapping two strokes of one value
  // ---------------------------------------------------------------- 定海珠: paper pearls ringed in azurite, water trailing
  // 定海珠's pictures (baked/pearls/, gen/pearlspics.prep.mjs): three pearls and the wake, each its own literal URL
  let PL = null; const PEARLS_JSON = new URL('../baked/pearls/pearls.json', import.meta.url).href, PEARLS_JSON_PICS = { 'pearls-pearl-0': new URL('../baked/pearls/pearls-pearl-0.webp', import.meta.url).href, 'pearls-pearl-1': new URL('../baked/pearls/pearls-pearl-1.webp', import.meta.url).href, 'pearls-pearl-2': new URL('../baked/pearls/pearls-pearl-2.webp', import.meta.url).href, 'pearls-wake': new URL('../baked/pearls/pearls-wake.webp', import.meta.url).href };
  fetch(PEARLS_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!PEARLS_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(PEARLS_JSON_PICS[n])).blob()); warm(img[n]); } PL = { m, img }; }).catch((e) => console.warn('treasures: the pearls did not load', e));
  function pearlsDraw(c, V, G, layer) { const ss = G && G.shots, h = G && G.hero; if (!ss) return; let ev = 0, rs = 0, n = 0;
    for (let i = 0; i < ss.length; i++) { const s = ss[i]; if (s.dead || s.side === 'shang' || s.kind !== 'pearls') continue; const far = h && s.y < h.y; if (layer !== 'ground') continue;   // the orbit lasts: under the figures
      if (s.evolved && h) { ev = 1; rs += Math.hypot(s.x - h.x, s.y - h.y); n++; }
      const X = V.sx(s.x), Y = V.sy(s.y) - 28 * V.z, k = (s.r ? s.r / 14 : 1) * (far ? 0.75 : 0.9) * V.z, vx = (s.x - s.px) * V.z, vy = (s.y - s.py) * V.KY * V.z, sp = Math.hypot(vx, vy), a = far ? 0.65 : 1;
      if (PL) { // the painted pearl (round 2, the treasures audit: hollow blue circles read as UI rings): a solid nacre pearl riding its curl
        // of sea, the wave turned to trail behind its flight, and the wake of spray behind it; its pearl twice the rule's radius across (round 2:
        // 2.4 crowded the evolved twenty-four)
        const nm = `pearls-pearl-${i % 3}`, M = PL.m[nm], kp = (2.0 * (s.r || 14) * V.z * (far ? 0.85 : 1)) / M.d, fl = vx > 0 ? -1 : 1, av = a;   /* not veiled: under the figures it never covers him, and the base orbit (110) lies inside the veil, which hid two of the three */
        if (sp > 0.3) { const Wk = PL.m['pearls-wake'], rot = Math.atan2(vy, vx), kw = (70 * V.z * (s.r || 14) / 14) / Wk.w; c.setTransform(Math.cos(rot) * kw, Math.sin(rot) * kw, -Math.sin(rot) * kw, Math.cos(rot) * kw, X, Y); c.globalAlpha = av * 0.8; c.drawImage(PL.img['pearls-wake'], -Wk.cx, -Wk.cy); }
        c.setTransform(kp * fl, 0, 0, kp, X, Y); c.globalAlpha = av; c.drawImage(PL.img[nm], -M.cx, -M.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; continue; }
      if (sp > 0.3) { const rot = Math.atan2(vy, vx), back = 160 * k; W.draw(c, `wpearl_trail_${i % 2}`, X - Math.cos(rot) * back, Y - Math.sin(rot) * back, rot, k, k, a * 0.85); }
      W.draw(c, 'wpearl', X, Y, 0, k, k, a * veil(V, X, Y)); }
    if (ev && layer === 'ground' && n) { const R = rs / n, k = (R / 140) * V.z; W.draw(c, 'whalo_water', V.sx(h.x), V.sy(h.y), 0, k, k * V.KY, 0.7); } }   // 二十四诸天: a wash ring of azurite on the ground under the orbit
  // ---------------------------------------------------------------- 杏黄旗: a broken wash ring of gold round him; evolved, the great banner and golden lotus
  // 杏黄旗's base form painted (baked/banner/, gen/bannerpics.prep.mjs; round 2, the treasures audit: a faint pale ring, barely seen): while the
  // ward stands, a ring of linked auspicious clouds lies round him on the ground; each time it takes a hit (the cast), the apricot banner
  // unfurls at his side for a moment and the cloud ring bursts outward with the push. The evolved form stays as it was.
  let BN = null; const BN_JSON = new URL('../baked/banner/banner.json', import.meta.url).href, BN_JSON_PICS = { 'banner-banner': new URL('../baked/banner/banner-banner.webp', import.meta.url).href, 'banner-ward': new URL('../baked/banner/banner-ward.webp', import.meta.url).href };
  fetch(BN_JSON).then((r) => r.json()).then(async (m) => { const img = {}; for (const n of Object.keys(m)) { if (!BN_JSON_PICS[n]) continue; img[n] = await createImageBitmap(await (await fetch(BN_JSON_PICS[n])).blob()); warm(img[n]); } BN = { m, img }; }).catch((e) => console.warn('treasures: the banner did not load', e));
  const bannerPops = [];
  function bannerBase(c, V, G, layer, z) { const h = G.hero, X = V.sx(h.x), Y = V.sy(h.y), r = z ? z.r || 125 : 125, Wd = BN.m['banner-ward'], Bb = BN.m['banner-banner'];
    while (bannerPops.length && clock - bannerPops[0].at > 1) bannerPops.shift(); const pop = bannerPops.length ? clock - bannerPops[bannerPops.length - 1].at : 9;
    if (layer === 'ground') { const kw = (2 * r * V.z) / Wd.w, kwy = (2 * r * V.z * V.KY) / Wd.h;
      if (z) { c.setTransform(kw, 0, 0, kwy, X, Y); c.globalAlpha = pop < 0.45 ? 0.4 + 0.6 * (1 - pop / 0.45) : 0.4;   /* (round 2, the lead: at 0.8 a loud wreath for the whole run) it stands quiet; full strength only in the hit's burst */ c.drawImage(BN.img['banner-ward'], -Wd.cx, -Wd.cy); }
      if (pop < 0.45) { const u = pop / 0.45, g = 1 + 0.6 * u; c.setTransform(kw * g, 0, 0, kwy * g, X, Y); c.globalAlpha = 0.9 * (1 - u); c.drawImage(BN.img['banner-ward'], -Wd.cx, -Wd.cy); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; return; }
    if (layer !== 'pop') return;   // (round 2: drawn with the ground pass, under the figures, a swarm round him hid it) the banner comes from drawOver
    if (pop < 0.8) { const sd = h.facing < 0 ? 1 : -1, kb = (110 * V.z) / Bb.h, un = Math.min(1, pop / 0.15), a = Math.min(1, pop / 0.05) * Math.max(0, 1 - Math.max(0, pop - 0.55) / 0.25), sw = Math.sin(clock * 9) * 0.04;
      c.setTransform(kb * (0.25 + 0.75 * un) * sd, kb * sw, 0, kb, V.sx(h.x + sd * 58), Y);   /* planted on the side behind him, flying away from him */ c.globalAlpha = a; c.drawImage(BN.img['banner-banner'], -Bb.cx, -Bb.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; } }
  function bannerDraw(c, V, G, layer) { const zs = G && G.zones, h = G && G.hero; if (!zs || !h) return; let z = null; for (const q of zs) if (q.kind === 'ward' && q.src === 'banner' && !q.dead) { z = q; break; }
    { const b0 = G.build && G.build.treasures, own = b0 && b0.find((t) => t.id === 'banner'); if (BN && own && !own.evolved && !(z && z.evolved)) { bannerBase(c, V, G, layer, z); return; } }
    if (!z) return;
    const X = V.sx(h.x), Y = V.sy(h.y), r = z.r || 125, k = (r / 140) * V.z, b = G.build && G.build.treasures, ev = z.evolved || !!(b && b.find((t) => t.id === 'banner' && t.evolved));
    if (layer === 'ground') { if (BN && ev) { const Wd = BN.m['banner-ward'], kw = (2 * r * 1.1 * V.z) / Wd.w, kwy = (2 * r * 1.1 * V.z * V.KY) / Wd.h, p0 = bannerPops.length ? clock - bannerPops[bannerPops.length - 1].at : 9;   /* (the unions round, 玉虚敕令: the evolved ward was a soft gold halo, near the glow the house rule forbids) the base form's painted cloud ring, a little wider, quiet at 0.45 and full in the burst when the ward returns */
        c.setTransform(kw, 0, 0, kwy, X, Y); c.globalAlpha = p0 < 0.45 ? 0.45 + 0.55 * (1 - p0 / 0.45) : 0.45; c.drawImage(BN.img['banner-ward'], -Wd.cx, -Wd.cy);
        if (p0 < 0.45) { const u = p0 / 0.45, g = 1 + 0.5 * u; c.setTransform(kw * g, 0, 0, kwy * g, X, Y); c.globalAlpha = 0.8 * (1 - u); c.drawImage(BN.img['banner-ward'], -Wd.cx, -Wd.cy); }
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
      else { W.draw(c, 'whalo_gold', X, Y, 0, k, k * V.KY, 0.75); if (ev) W.draw(c, 'whalo_gold', X, Y, 0, -k * 1.2, k * 1.2 * V.KY, 0.5); }
      if (ev && BN) { const Bb = BN.m['banner-banner'], kb = (190 * V.z) / Bb.h, sw = Math.sin(clock * 1.4) * 0.03;   /* (2026-12-01, the treasures-done list: the old wflag cell, its top off the view) the great banner in the base banner's hand, 190 units tall, its pole planted behind him to his left, flying away from him */
        c.setTransform(-kb, kb * sw, 0, kb, V.sx(h.x - 150), V.sy(h.y - 40)); c.globalAlpha = 0.95; c.drawImage(BN.img['banner-banner'], -Bb.cx, -Bb.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
      else if (ev) { const sw = Math.sin(clock * 1.4) * 0.03; W.draw(c, 'wflag', V.sx(h.x - 165), V.sy(h.y - 50), sw, 0.46 * V.z, 0.46 * V.z, 0.95); } return; }   // the banner: over the crowd, and on screen when he is high in the view
    if (ev) for (let j = 0; j < 8; j++) { const b = (j / 8) * TAU + clock * 0.25, Xf = V.sx(h.x + Math.cos(b) * r * 1.05), Yf = V.sy(h.y + Math.sin(b) * r * 1.05) - 16 * V.z; W.draw(c, `wlotus_${j % 2}`, Xf, Yf, 0, 0.7 * V.z, 0.7 * V.z, 0.95 * veil(V, Xf, Yf)); } }
  function drawGround(V, dt, G) { clock += dt; frame++; if (G) G0 = G; watchCovers(G); watchLanes(G); if (!W.ready) return; const c = ctx; c.save(); c.globalCompositeOperation = 'source-over'; coverGround(c, V); silksDraw(c, V, 'ground'); lanesDraw(c, V); thrustsDraw(c, V); hostsDraw(c, V, 'ground');   /* 火尖枪's thrusts with their lanes, under the figures */ generalsDraw(c, V, G, 'ground'); pearlsDraw(c, V, G, 'ground'); lightsGround(c, V); revealsDraw(c, V); sealsGround(c, V); towerDraw(c, V, 'ground'); fanGround(c, V); mirrorDraw(c, V, 'ground'); whipGround(c, V); ropesDraw(c, V, G0); spoilsDraw(c, V, G0, 'ground'); wearyDraw(c, V, G0, 'ground'); finale.drawGround(c, V, G0, dt); bannerDraw(c, V, G, 'ground'); bannerDraw(c, V, G, 'over'); ringsGround(c, V, G0); lastingDraw(c, V, G0, 'ground'); c.restore(); }
  function drawOver(V, dt, G) { if (!W.ready) return; const c = ctx, cv = ctx.canvas; covMax = COVER * (cv && cv.width ? cv.width * cv.height : 2880 * 1800); cov = 0; budgetOn = true; c.save(); c.globalCompositeOperation = 'source-over'; silksDraw(c, V, 'over'); blowsDraw(c, V); arrowsDraw(c, V, G); newsDraw(c, V, G); lotusDraw(c, V); revealsOver(c, V); soulsDraw(c, V); towerDraw(c, V, 'over'); hoodsDraw(c, V); ropeDraw(c, V); mirrorDraw(c, V, 'over'); budgetOn = false; coverOver(c, V); sigsDraw(c, V); lastingDraw(c, V, G0, 'over'); statesDraw(c, V, G0); hostsDraw(c, V, 'over'); generalsDraw(c, V, G, 'over'); budgetOn = true; spearsOver(c, V); ringsGround(c, V, G0, true); ringsOver(c, V); if (BN && G0 && G0.hero) { const b0 = G0.build && G0.build.treasures, own = b0 && b0.find((q) => q.id === 'banner'); if (own && !own.evolved) bannerBase(c, V, G0, 'pop', null); } spoilsDraw(c, V, G0, 'over'); wearyDraw(c, V, G0, 'over'); antidoteDraw(c, V, G0); finale.drawOver(c, V, G0); columnsOver(c, V); budgetOn = false; c.restore(); }
  // drawn after every other effect, the impact's and the omen's included: the finale's ward (its cords are the fight's instruction)
  // the duel's boss, drawn after the player's side in each layer (index.js calls it: his warnings over the player's effects)
  function duelDraw(V, layer, dt = 0) { if (!W.ready) return; const c = ctx; c.save(); c.globalCompositeOperation = 'source-over'; if (layer === 'ground') duel.drawGround(c, V, G0, dt); else duel.drawOver(c, V, G0); c.restore(); }
  function drawLast(V) { if (!W.ready) return; const c = ctx; c.save(); c.globalCompositeOperation = 'source-over'; finale.drawWard(c, V, G0); c.restore(); }
  return { useTip: (f) => { tipFn = typeof f === 'function' ? f : null; }, useFigures: (f) => { figs = typeof f === 'function' ? f : null; duel.useFigures(f); }, setSkyFoot: (px) => duel.setSkyFoot(px), onEvent, drawGround, drawOver, drawLast, duelDraw, duck: duel.duck, has, duelOwns: duel.owns, wonders: W, setUnroll: (u) => duel.setUnroll(u),
    /** resolves once the spoils' paintings and the duel sheet have loaded (and are queued for upload) */
    loaded: Promise.all([spoilsIn, duelIn]).catch(() => true), reset() { finale.reset(); duel.reset(); prints.length = 0; lotusDrops.length = 0; souls.clear(); revealed.clear(); revealFew = []; covers.clear(); hoods.length = 0; lastAct = breakAt = -9; actStarts.length = 0; columns.length = 0; talismans.length = 0; whipMarks.length = 0; silks.length = 0; lanes.clear(); thrusts.length = 0; blows.length = 0; news.length = 0; hosts.length = 0; manifests.length = 0; dives.length = 0; sigs.length = 0; tracks.clear(); }, get live() { return covers.size + columns.length + silks.length + lanes.size; } };
}
