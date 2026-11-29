// 孔宣's duel in brush: the five lights (五色神光) as feathers of light, laid in the mural pigments of the duel's sheet
// (gen/duel.cells.mjs klight_0..4: malachite wood, vermilion fire, orpiment earth, lead white metal, azurite water, each with a
// gold-leaf shaft, its element's sign along it and an eye at the tip). Rules in the shared notes' duel-events.md (孔宣's duel),
// direction in kongxuan-fx-plan.md and review/kongxuan/r3. duel.js owns the zones, the duck and the shared helpers and hands
// every 孔宣 part to this.
//   warnings          a waiting light is the same feather drawn thin and dark, near the ground's value; the next beat alight,
//                     with a shimmer sliding along it, pulsing faster in its last 0.4 s (闻仲's lessons)
//   strikes           the light flares (screened) and feather eyes open down its length
//   redSwallow        a standing dome of vermilion light he stands inside; each shot it swallows sinks into it with a red flash
//   lightTaken        what the light took hangs in his light behind him, in its colour, and flies back to the hero on its return
//   yellowSeize       the held hero gets a ring of orpiment light round his feet (never over him)
//   transform         the peacock: the fan opens, feathers of the five lights sweeping round from behind him across the arena
//   duelFall (taken)  准提's seven-treasure tree of light comes down over him, gold cords bind him, a column of light carries him off
import { BY } from '../../../content.js';

const TAU = Math.PI * 2;
const ease = (u) => { const q = Math.min(1, Math.max(0, u)); return q * q * (3 - 2 * q); };
const clamp = (v) => Math.min(1, Math.max(0, v));
// the lights' fixed order, and each element's feather
const EL = { wood: 0, fire: 1, earth: 2, metal: 3, water: 4 };
// the patterns that are not one of the five by element: the great blade on the red horse, the yellow seize, the white brush
const HUE_OF = { greatBlade: 1, yellowSeize: 2, whiteBrush: 3 };
// a treasure's painting (gods' pics) where one exists; the others hang as a feather eye in their light
// the build panel's seal for a treasure (main.js signOf, pig): its own `sign` or the last character of its name, on a round tile of
// its element's pigment; drawn once into a bitmap (the WebGL context has no text)
const SEAL_PIG = { fire: '#B8321F', water: '#2F4F7A', wood: '#3F7D6A', metal: '#B08A3C', earth: '#35302B' }, SEAL_ON = { metal: '#14110F' };
const PIC_OF = { fireSpear: 'spear', fireCover: 'cage', sash: 'sash', whip: 'whip', ring: 'ring', seal: 'brick', banner: 'banner', knife: 'sword', sanmeiSpear: 'spear', nineDragons: 'cage', riverTurner: 'sash', investiture: 'whip', boundlessRing: 'ring', overturn: 'brick', centralBanner: 'banner', gourdLight: 'sword' };

export function createKongxuan(h) {
  const { D, cell, laneOf, alongLane, ringOf, veil, kick } = h, prewarm = h.prewarm || (() => {});
  const takenNow = [], swallows = [], seizes = [];
  let fanAt = -9, PICS = null, lastChest = null, chest0 = null; const warm = [];
  // each taken treasure hangs as the panel's own seal (the lead: the same mark leaves the panel's row and hangs behind him), its
  // painting small behind it where gods' pics have one; the seals of the whole build are drawn when his duel begins, and every
  // seal and painting is warmed (drawn whole, nearly clear) before its first real use
  const SEAL = new Map(); let SERIF = null;
  // the seals are drawn ahead, in idle time, one an idle callback, as treasures join the build (drawing the whole build at his
  // duelBegin cost 20 ms in that frame: the text and a style read per seal); duelBegin then draws only what is still missing
  let sealIdle = false, sealLook = -9;
  function sealAhead() { if (sealIdle) return; const G = h.G(), b = G && G.build; if (!b) return; const ids = [...(b.treasures || []), ...(b.merged || [])].map((x) => x.id).filter((id) => !SEAL.has(id)); if (!ids.length) return;
    sealIdle = true; const idle = globalThis.requestIdleCallback || ((f) => setTimeout(f, 50)); idle(() => { sealIdle = false; sealOf(ids[0]); if (ids.length > 1) sealAhead(); }, { timeout: 2000 }); }
  function sealOf(id) { if (SEAL.has(id)) return SEAL.get(id); SEAL.set(id, null);
    const row = BY.treasure[id] || (BY.merge && BY.merge[id]), zh = row && row.name && row.name.zh, ch = (row && row.sign) || (zh ? zh[zh.length - 1] : '·'), el = row && row.element;
    try { const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(128, 128) : Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), x = cv.getContext('2d');
      const serif = SERIF || (SERIF = (typeof document !== 'undefined' && getComputedStyle(document.documentElement).getPropertyValue('--serif').trim()) || 'serif');
      x.fillStyle = SEAL_PIG[el] || '#6B645C'; x.beginPath(); x.arc(64, 64, 60, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = 'rgba(255,253,248,.35)'; x.beginPath(); x.arc(64, 64, 54, 0, TAU); x.stroke();
      x.fillStyle = SEAL_ON[el] || '#FFFDF8'; x.font = `700 68px ${serif}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, 68);
      createImageBitmap(cv).then((bm) => { SEAL.set(id, bm); prewarm(bm); warm.push(bm); }).catch(() => {}); } catch { /* */ }
    return null; }
  // the cells of his heaviest beats (the fan, the taking, the strikes) drawn once, tiny and nearly clear, in both blends, the frame
  // after his duel begins, so their first real use costs nothing (the taking's first column hitched 40 to 70 ms without this)
  let warmCells = false; const WARM_CELLS = ['klight_0', 'klight_1', 'klight_2', 'klight_3', 'klight_4', 'keye', 'kfeather', 'kveil', 'kdome', 'dpillar', 'dedge', 'dedge0', 'dveil', 'whalo_gold', 'whalo_fire', 'wcut_0'];
  function warmCellsNow(c) { warmCells = false; for (const op of ['source-over', 'screen']) { c.globalCompositeOperation = op; for (const n of WARM_CELLS) D(c, n, 1, 1, 0, 0.02, 0.02, 0.005); } c.globalCompositeOperation = 'source-over'; }
  function warmUp(c) { for (const im of warm.splice(0)) { c.globalAlpha = 0.004; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(im, 0, 0, im.width, im.height, 0, 0, 2, 2); c.globalAlpha = 1; } }
  // the paintings are uploaded as they load, long before his duel (scenes' trace: on first draw they cost 55-95 ms each at his entrance)
  fetch(new URL('../baked/pics/pics.json', import.meta.url).href).then((r) => r.json()).then(async (meta) => { const img = {};
    for (const n of new Set(Object.values(PIC_OF))) { img[n] = await createImageBitmap(await (await fetch(new URL(`../baked/pics/${n}.webp`, import.meta.url).href)).blob()); prewarm(img[n]); warm.push(img[n]); }
    PICS = { meta, img }; }).catch(() => {});
  // a waiting light (scenes' joint still: dveil + klight alone read as a shadow, weakest on violet-slate) gets a faint screened pass
  // of its own colour too, so it reads as that colour dimmed
  const scr = (c, f) => { c.globalCompositeOperation = 'screen'; f(); c.globalCompositeOperation = 'source-over'; };
  const hueOf = (o) => (o.el != null && EL[o.el] != null ? EL[o.el] : HUE_OF[o.pat] ?? 3);
  const kl = (v) => `klight_${v}`;

  function onEvent(e, now) { const t = e.type; if (now - sealLook > 1 || now < sealLook) { sealLook = now; sealAhead(); }      // (any event, at most once a second: the build's new treasures get their seals)
    if (t === 'lightTaken') { for (const id of e.ids || []) { const o = takenNow.find((x) => x.id === id && !x.ret); if (o) { o.until = now + (e.time || 12); continue; } takenNow.push({ id, el: e.element, at: now, ret: 0 }); } if (takenNow.length > 12) takenNow.shift(); return; }
    if (t === 'lightReturned') { for (const o of takenNow) if (!o.ret && (o.el === e.element || (e.ids || []).includes(o.id))) o.ret = now; return; }
    if (t === 'taken') { swallows.push({ x: e.x, y: e.y, at: now }); if (swallows.length > 24) swallows.shift(); return; }
    if (t === 'held' && e.how === 'seize') { seizes.push({ at: now, life: e.time || 1 }); return; }
    if (t === 'transform' && e.form === 'peacock') { fanAt = now; kick(18); return; }
    if (t === 'duelBegin' && e.kind === 'kongxuan') { warmCells = true; const G = h.G(), b = G && G.build; for (const x of (b && b.treasures) || []) sealOf(x.id); for (const m of (b && b.merged) || []) sealOf(m.id); return; }
  }
  function reset() { takenNow.length = swallows.length = seizes.length = 0; fanAt = -9; chest0 = null; }

  // a feather of light (a lane-cell) from screen point 0 to 1, ws wide on screen
  const seg = (X0, Y0, X1, Y1, ws) => ({ X0, Y0, X1, Y1, rot: Math.atan2(Y1 - Y0, X1 - X0), Ls: Math.hypot(X1 - X0, Y1 - Y0), ws });
  // a cone as a fan of feathers out from its apex (whiteBrush, lightSweep, the wings); hues: one, or the five across it
  function fanOf(c, V, o, a, hue, five, eyes = 0, lit = true) { const z = V.z, R = o.r || 440, half = ((o.angle || 50) * Math.PI) / 360, d = o.dir || 0, N = Math.max(3, Math.round((half * 2 * 180) / Math.PI / 9)), X0 = V.sx(o.x), Y0 = V.sy(o.y);
    for (let i = 0; i < N; i++) { const b = d - half + ((i + 0.5) / N) * 2 * half, L = R * (0.92 + 0.08 * Math.sin(i * 2.3)), X1 = V.sx(o.x + Math.cos(b) * L), Y1 = V.sy(o.y + Math.sin(b) * L), l = seg(X0, Y0, X1, Y1, 58 * z), v = five ? i % 5 : hue;
      if (!lit) { alongLane(c, 'dveil', l, 0.3 * a); alongLane(c, kl(v), l, 0.16 * a); scr(c, () => alongLane(c, kl(v), l, (v === 3 ? 0.06 : 0.13) * a)); continue; }
      alongLane(c, kl(v), l, a); if (eyes) { const X = X0 + (X1 - X0) * 0.85, Y = Y0 + (Y1 - Y0) * 0.85; D(c, 'keye', X, Y, b, 0.45 * z, 0.45 * z * eyes, 0.95 * a * veil(V, X, Y)); } } }
  // the shimmer: a stretch of the feather screened over itself, sliding along it (a peacock's feather turning colour)
  function shimmer(c, l, v, a, phase) { const u = ((h.now() * 0.35 + phase) % 0.82 + 0.82) % 0.82; c.globalCompositeOperation = 'screen'; alongLane(c, kl(v), l, a, 144, u, u + 0.18); c.globalCompositeOperation = 'source-over'; }

  // ---------------------------------------------------------------- warnings (ground pass, over the player's side)
  function warn(c, V, o, firstLeft) { const z = V.z, now = h.now();
    if (o.kind === 'dark') return dome(c, V, o);
    const v = hueOf(o), next = o.left <= (firstLeft.get(o.pat) ?? 0) + 0.3, soon = clamp(1 - o.left / 1.2), hz = o.left < 0.4 ? 7 : 2.5, pulse = 0.85 + 0.15 * Math.sin(now * TAU * hz), ph = ((o.x * 0.013 + o.y * 0.007) % 1 + 1) % 1;
    if (o.shape === 'lane') { const l = laneOf(o, V);
      if (!next) { alongLane(c, 'dveil', l, 0.35); alongLane(c, kl(v), l, 0.16); scr(c, () => alongLane(c, kl(v), l, v === 3 ? 0.06 : 0.13)); return; }
      alongLane(c, kl(v), l, (0.8 + 0.2 * soon) * pulse); shimmer(c, l, v, 0.55 + 0.25 * soon, ph); return; }
    if (o.shape === 'ring') { const R = ((o.r || 160) + (o.r0 || 0)) / 2, w = (o.r || 160) - (o.r0 || 0), gd = o.gap ? o.dir : null;
      if (!next) { ringOf(c, V, 'dveil', o.x, o.y, R, w, 0.35, gd, o.gap || 0, 30); ringOf(c, V, kl(v), o.x, o.y, R, w, 0.16, gd, o.gap || 0, 30); scr(c, () => ringOf(c, V, kl(v), o.x, o.y, R, w, v === 3 ? 0.06 : 0.13, gd, o.gap || 0, 30)); return; }
      ringOf(c, V, kl(v), o.x, o.y, R, w, (0.8 + 0.2 * soon) * pulse, gd, o.gap || 0, 30);
      c.globalCompositeOperation = 'screen'; ringOf(c, V, kl(v), o.x, o.y, R, w, (0.25 + 0.2 * soon) * (0.5 + 0.5 * Math.sin(now * 5 + ph * 6)), gd, o.gap || 0, 30); c.globalCompositeOperation = 'source-over'; return; }
    if (o.shape === 'cone') { const wings = o.pat === 'wingBeat' || o.pat === 'wingBeatBack'; fanOf(c, V, o, next ? (0.75 + 0.25 * soon) * pulse : 1, v, wings, 0, next); return; }
    // a circle: a feather's fall (featherRain), or 红光's warning closing on him
    const X = V.sx(o.x), Y = V.sy(o.y), r = o.r || 85;
    if (o.pat === 'redSwallow') { ringOf(c, V, kl(1), o.x, o.y, r * (1.25 - 0.25 * ease(o.p)), 40, 0.5 + 0.5 * o.p, null, 0, 28); return; }
    const vv = ((Math.round(o.x / 37) % 5) + 5) % 5;
    ringOf(c, V, kl(vv), o.x, o.y, r * 0.8, 30, next ? (0.7 + 0.3 * soon) * pulse : 0.2, null, 0, 14);
    if (next) { const k = (0.25 + 0.4 * o.p) * z; D(c, 'keye', X, Y, 0, k, k * V.KY, (0.5 + 0.4 * o.p) * veil(V, X, Y)); } }

  // 红光 standing: its floor round him and the dome he stands inside, following him; thin on the hero's side
  function dome(c, V, o) { const z = V.z, f = h.boss(), x = f ? f.x : o.x, y = f ? f.y : o.y, r = o.r || 260, X = V.sx(x), Y = V.sy(y), k = (r * 2 * z) / 280;
    const Gh = h.G() && h.G().hero, near = Gh && Math.hypot(Gh.x - x, Gh.y - y) < r * 1.1 ? 0.5 : 1;
    D(c, 'kdome', X, Y, h.now() * 0.3, k, k * V.KY, 0.4 * near); }
  function domeOver(c, V) { const z = V.z; for (const o of h.zones()) { if (o.kind !== 'dark') continue; const f = h.boss(), x = f ? f.x : o.x, y = f ? f.y : o.y, r = o.r || 260, X = V.sx(x), Y = V.sy(y), kv = (r * 2 * z) / 300, a = Math.min(1, (h.now() - o.born) / 0.25) * (o.left < 0.4 ? clamp(o.left / 0.4) : 1);
      // thinned when the hero fights inside it, so he and what is warned at his feet stay readable (as everything is near him)
      const Gh = h.G() && h.G().hero, near = Gh && Math.hypot(Gh.x - x, Gh.y - y) < r * 1.1 ? 0.4 : 1;
      D(c, 'kveil', X, Y + r * 0.45 * z * V.KY, 0, kv, kv * 0.9, 0.55 * a * near * (0.92 + 0.08 * Math.sin(h.now() * 3))); } }

  // ---------------------------------------------------------------- strikes
  function land(c, V, o, t, layer) { const z = V.z, over = layer === 'over', v = hueOf(o), fl = t < 0.1 ? 1 : Math.max(0, 1 - (t - 0.1) / 0.5);
    if (o.kind === 'dark') return;
    if (o.shape === 'lane') { const l = laneOf(o, V);
      if (!over) { alongLane(c, kl(v), l, fl); c.globalCompositeOperation = 'screen'; alongLane(c, kl(v), l, 0.85 * fl); c.globalCompositeOperation = 'source-over'; return; }
      // the eyes opening down its length, one after another (the great blade: a red streak only)
      if (o.pat !== 'greatBlade') for (let j = 0; j < 6; j++) { const q = 0.12 + j * 0.15, tj = t - j * 0.04; if (tj < 0) continue; const X = l.X0 + (l.X1 - l.X0) * q, Y = l.Y0 + (l.Y1 - l.Y0) * q, op = ease(tj / 0.15);
        D(c, 'keye', X, Y, 0, 0.5 * z, 0.5 * z * op * V.KY / 0.62, fl * veil(V, X, Y)); }
      return; }
    if (o.shape === 'ring') { if (over) return; const R = ((o.r || 160) + (o.r0 || 0)) / 2, w = (o.r || 160) - (o.r0 || 0), gd = o.gap ? o.dir : null;
      ringOf(c, V, kl(v), o.x, o.y, R * (1 + 0.08 * t), w, fl, gd, o.gap || 0, 30); c.globalCompositeOperation = 'screen'; ringOf(c, V, kl(v), o.x, o.y, R * (1 + 0.08 * t), w, 0.8 * fl, gd, o.gap || 0, 30); c.globalCompositeOperation = 'source-over'; return; }
    if (o.shape === 'cone') { const wings = o.pat === 'wingBeat' || o.pat === 'wingBeatBack';
      if (!over) { fanOf(c, V, o, fl, v, wings); c.globalCompositeOperation = 'screen'; fanOf(c, V, o, 0.7 * fl, v, wings); c.globalCompositeOperation = 'source-over'; }
      else fanOf(c, V, o, 0, v, wings, ease(t / 0.15) * fl);
      return; }
    // a feather falls like a blade and stands pinned a moment
    const X = V.sx(o.x), Y = V.sy(o.y), vv = ((Math.round(o.x / 37) % 5) + 5) % 5, drop = ease(t / 0.12);
    if (!over) { ringOf(c, V, kl(vv), o.x, o.y, (o.r || 85) * (0.8 + 0.3 * t), 30, fl, null, 0, 14); return; }
    const C = cell('kfeather'); if (C) D(c, 'kfeather', X, Y - 260 * z * (1 - drop), Math.PI / 2 + 0.25, 0.42 * z, 0.42 * z, Math.min(1, t / 0.05) * fl * veil(V, X, Y - 60 * z)); }

  // ---------------------------------------------------------------- what the lights took, swallowed shots, the seized hero
  function overDraw(c, V) { const z = V.z, now = h.now(), f = h.boss(), gr = h.grow(), H = V.hero;
    domeOver(c, V);
    // what the light took hangs behind him in an arc, in the order of the panel's row (the build's order), each the panel's seal
    // in a ring of the light that took it, its painting small behind; on its return it flies back to the hero
    if (warm.length) warmUp(c); if (warmCells) warmCellsNow(c);
    const G = h.G(), order = ((G && G.build && G.build.treasures) || []).map((x) => x.id), list = [];
    for (let i = 0; i < takenNow.length; i++) { const o = takenNow[i], tr = o.ret ? now - o.ret : 0; if (o.ret && tr > 0.6) { takenNow.splice(i--, 1); continue; } list.push(o); }
    list.sort((p, q) => { const a = order.indexOf(p.id), b = order.indexOf(q.id); return (a < 0 ? 99 : a) - (b < 0 ? 99 : b); });
    if (f) list.forEach((o, i) => { const tr = o.ret ? now - o.ret : 0, sp = (i - (list.length - 1) / 2), hx = f.x + sp * 120 * gr, hy = f.y, X0 = V.sx(hx), Y0 = V.sy(hy) - (175 + 18 * Math.abs(sp)) * gr * z, ta = ease((now - o.at) / 0.35);
      let X = V.sx(f.x) + (X0 - V.sx(f.x)) * ta, Y = V.sy(f.y) - 80 * z + (Y0 - V.sy(f.y) + 80 * z) * ta, a = 1;
      if (o.ret) { const q = ease(tr / 0.5); X += ((H ? H[0] : X) - X) * q; Y += ((H ? H[1] - 60 * z : Y) - Y) * q; a = 1 - clamp((tr - 0.4) / 0.2); }
      const v = EL[o.el] ?? 3, bob = Math.sin(now * 2 + i) * 6 * z;
      ringOf(c, { ...V, sx: (x) => X + (x - hx) * z, sy: (y) => Y + bob + (y - hy) * z * V.KY }, kl(v), hx, hy, 58, 30, 0.95 * a, null, 0, 20);
      const pn = PIC_OF[o.id], P = PICS && pn && PICS.img[pn];
      if (P) { const M = PICS.meta[pn], k = (88 * z) / Math.max(M.w, M.h); c.setTransform(k, 0, 0, k, X, Y + bob); c.globalAlpha = 0.55 * a; c.drawImage(P, -M.cx, -M.cy); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
      const S = sealOf(o.id);
      if (S) { const k = (56 * z) / S.width; c.setTransform(k, 0, 0, k, X, Y + bob); c.globalAlpha = 0.97 * a; c.drawImage(S, -S.width / 2, -S.height / 2); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; }
      else if (!P) D(c, 'keye', X, Y + bob, 0, 0.8 * z, 0.8 * z, 0.95 * a); });
    // each shot 红光 swallows sinks into it with a red flash
    for (let i = 0; i < swallows.length; i++) { const o = swallows[i], t = now - o.at; if (t > 0.45) { swallows.splice(i--, 1); continue; } const X = V.sx(o.x), Y = V.sy(o.y), q = t / 0.45;
      c.globalCompositeOperation = 'screen'; D(c, 'whalo_fire', X, Y, q, (0.3 + 0.2 * q) * z, (0.3 + 0.2 * q) * z, 0.9 * (1 - q)); c.globalCompositeOperation = 'source-over'; D(c, 'wcut_0', X, Y, 0.4 + q, 0.26 * z * (1 - q), 0.26 * z * (1 - q), 0.9 * (1 - q)); }
    // the peacock's fan opening (transform): feathers of the five lights sweep round from behind him across the arena, then go
    fanDraw(c, V); }
  function groundDraw(c, V) { const z = V.z, now = h.now(), H = V.hero; if (!H) return;
    // the seized hero: a ring of orpiment light round his feet while he is held (ground: never over him)
    for (let i = 0; i < seizes.length; i++) { const o = seizes[i], t = now - o.at; if (t > o.life + 0.2) { seizes.splice(i--, 1); continue; } const a = Math.min(1, t / 0.08) * (1 - clamp((t - o.life) / 0.2)), G = h.G(), hx = G && G.hero ? G.hero.x : 0, hy = G && G.hero ? G.hero.y : 0;
      ringOf(c, V, kl(2), hx, hy, 58 + 6 * Math.sin(t * 9), 28, a, null, 0, 18); } }
  function fanDraw(c, V) { const t = h.now() - fanAt; if (t < 0 || t > 1.8) return; const z = V.z, f = h.boss(), G = h.G(); if (!f) return;
    const toHero = G && G.hero ? Math.atan2(G.hero.y - f.y, G.hero.x - f.x) : 0, back = toHero + Math.PI, swept = ease(t / 0.9), out = 1 - clamp((t - 1.2) / 0.6), N = 46, bx = f.x, by = f.y;
    for (let j = 0; j < N; j++) { const fr = j / (N - 1); if (fr > swept) break; const b = back - Math.PI * 0.95 + fr * Math.PI * 1.9, v = Math.min(4, Math.floor(fr * 5)), L = 650 + 110 * Math.sin(j * 2.7),
        X0 = V.sx(bx), Y0 = V.sy(by) - 60 * z, X1 = V.sx(bx + Math.cos(b) * L), Y1 = V.sy(by + Math.sin(b) * L) - 60 * z, l = seg(X0, Y0, X1, Y1, 70 * z), a = 0.85 * out * veil(V, (X0 + X1) / 2, (Y0 + Y1) / 2);
      alongLane(c, kl(v), l, a); if (j % 3 === 0) { c.globalCompositeOperation = 'screen'; alongLane(c, kl(v), l, 0.3 * a); c.globalCompositeOperation = 'source-over'; } }
    for (let j = 0; j < 18; j++) { const fr = (j / 17) * swept, b = back - Math.PI * 0.95 + fr * Math.PI * 1.9, X = V.sx(bx + Math.cos(b) * 520), Y = V.sy(by + Math.sin(b) * 520) - 60 * z; D(c, 'keye', X, Y, b, 0.7 * z, 0.7 * z, 0.95 * out * veil(V, X, Y)); } }
  const fanOn = () => h.now() - fanAt < 1.8;

  // ---------------------------------------------------------------- the arena: the begin and each beat, five rings going out
  function beat(c, V, t, x, y, r) { if (t < 0 || t > 1.4) return; const q = ease(t / 1.1), a = 1 - clamp((t - 0.6) / 0.8);
    for (let v = 0; v < 5; v++) { const R = r * (0.15 + 0.85 * q) * (1 - v * 0.08); if (R < 20) continue; ringOf(c, V, kl(v), x, y, R, 40, 0.8 * a, null, 0, 36); } }

  // ---------------------------------------------------------------- his end: taken, not killed (ch. 71)
  // 准提道人's seven-treasure tree (七宝妙树) as light only: a branch comes down from the sky over him with seven treasures of light
  // along it (0 to 0.8 s), gold cords close round him and bind him (0.6 to 1.8 s), then a column of light carries the peacock off,
  // feathers going up with it (1.8 to 3 s)
  function fall(c, V, layer, t, x, y) { if (t < 0 || t > 3.4) return; const z = V.z, X = V.sx(x), Y = V.sy(y), gr = h.grow(), H = c.canvas.height;
    if (layer === 'ground') { const kr = (300 * z) / 280, a = clamp(t / 0.6) * (1 - clamp((t - 2.6) / 0.6)); c.globalCompositeOperation = 'screen'; D(c, 'whalo_gold', X, Y, t * 0.2, 1.4 * z, 1.4 * z * V.KY, 0.6 * a); c.globalCompositeOperation = 'source-over';
      // the cords' shadow ring on the ground, closing
      const close = ease(clamp((t - 0.6) / 1.2)); ringOf(c, V, 'dedge0', x, y, 260 - 140 * close, 40, 0.7 * a, null, 0, 30); return; }
    // the branch: a gold stroke from the top of the view down to him, its seven treasures (eyes of the five lights and two gold)
    // (a lead-white feather of light with its gold shaft: the tree's branch, its twigs the barbs) down to his chest
    // (figures-key sets u.chestAt, world units with pose and size, on the rider and the peacock: the branch ends there when it is set)
    // the rules let him go 0.6 s into the hold (figures-key then draws its own copy, out of reach here): the last chest point seen
    // is kept, and lifted as figures-key lifts him (0.37 of his height, 214 units in the duel, from 1.8 s to 3.0 s)
    // figures-key writes his chest to g.campaign.duel.chestAt every frame he is drawn, the held copy through the fall included
    // (it follows him: the bow, the rise): that first; else the last seen on the rules' unit, lifted as he is lifted
    const G = h.G(), dc = G && G.campaign && G.campaign.duel && G.campaign.duel.chestAt, fb = h.boss(); if (fb && fb.chestAt) lastChest = [fb.chestAt[0], fb.chestAt[1]]; else if (t < 0.05) lastChest = null;
    const rise = dc ? 0 : 0.37 * 214 * ease(clamp((t - 1.8) / 1.2)), ch = dc || lastChest; if (t < 0.05 || !chest0) chest0 = ch ? [ch[0], ch[1]] : null;
    // the cords go with his body: they move as his chest moves (the bow, the rise), or with the lift above when no chest is known
    const mx = ch && chest0 ? ch[0] - chest0[0] : 0, my = ch && chest0 ? ch[1] - rise - chest0[1] : -rise;
    const Xc = ch ? V.sx(ch[0]) + 30 * z : X, Yc = ch ? V.sy(ch[1] - rise) : Y - (110 * gr + rise) * z;
    const down = ease(t / 0.8), out = 1 - clamp((t - 2.6) / 0.6), Ytop = -40 * z, Yb = Ytop + (Yc - Ytop) * down;
    if (Yb > Ytop + 4) { const l = seg(Xc - 30 * z, Ytop, Xc - 30 * z, Yb, 70 * z); alongLane(c, kl(3), l, 0.95 * out); c.globalCompositeOperation = 'screen'; alongLane(c, kl(3), l, 0.5 * out); c.globalCompositeOperation = 'source-over'; }
    for (let j = 0; j < 7; j++) { const q = (j + 1) / 8; if (q > down) continue; const Xj = Xc - 30 * z + Math.sin(j * 2.1) * 40 * z, Yj = Ytop + (Yb - Ytop) * q; D(c, 'keye', Xj, Yj, j, 0.5 * z, 0.5 * z, 0.95 * out); }
    // the cords: rings of gold closing round his body at three heights
    if (t > 0.6) { const close = ease(clamp((t - 0.6) / 1.2)); for (let k = 0; k < 3; k++) { const R = (200 - 110 * close) * (1 - k * 0.15), Yk = y + my - (40 + k * 60) * gr;
      const Vk = { ...V, sx: (xx) => V.sx(xx + mx), sy: (yy) => V.sy(Yk) + (V.sy(yy) - V.sy(y)) }, ak = out * clamp((t - 0.6 - k * 0.12) / 0.2);
      // the cords laid thick: gold edge twice and the white feather's gold shaft, screened, so they bind him plainly
      ringOf(c, Vk, 'dedge', x, y, R, 44, ak, null, 0, 28); ringOf(c, Vk, kl(3), x, y, R, 26, 0.9 * ak, null, 0, 28); c.globalCompositeOperation = 'screen'; ringOf(c, Vk, 'dedge', x, y, R, 44, 0.7 * ak, null, 0, 28); c.globalCompositeOperation = 'source-over'; } }
    // carried off: a column of light and feathers going up (duel.js cuts the whole fall at the page's sky strip)
    if (t > 1.8) { const s = t - 1.8, a = Math.min(1, s / 0.25) * out;
      D(c, 'dpillar', X, Y, 0, 1.6 * z, 1.8 * z, 0.75 * a);
      for (let j = 0; j < 6; j++) { const q = ((s * 0.8 + j / 6) % 1), Yj = Y - (100 + 600 * q) * z, Xj = X + Math.sin(j * 2.3 + s * 3) * 50 * z; D(c, 'kfeather', Xj, Yj, -Math.PI / 2 + Math.sin(j) * 0.3, 0.35 * z, 0.35 * z, a * (1 - q)); } } }

  return { onEvent, reset, warn, land, overDraw, groundDraw, beat, fall, fanOn };
}
