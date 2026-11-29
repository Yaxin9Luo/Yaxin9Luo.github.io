// 土行孙's churned earth (render-spike, 2026-11-29, for figures-key: he walks on legs now and the earth heap is off his figure).
// Pictures of his own painting's earth (gen/earthpics.prep.mjs -> baked/earth/: the ochre-gold clods with ink curls), placed by the
// events figures-key's walk sends (art/index.js):
//   { type: 'footPlant', id, kind: 'tuxingsun', foot: 'N'|'F', x, y, len, v }   x, y the sole's middle on the ground (world units),
//   len the sole's length (world), v his speed (px/s); the feet alternate, about two a stride; after the last plant none come
// and the rules' { type: 'generalSkill', general: 'tuxingsun', shape 'bindOne' } (he goes into the ground and comes up from under an
// elite at e.x, e.y).
//   a step       a spray of clods thrown up where the boot plants, behind the boot (round 3, the lead: no front lip over the sole, so
//                no clod is ever painted over a soldier in front of him)
//   fast         a tall puff behind the boot (v > 260); a low wake along the way he came, from the last plant to this one: at his usual
//                pace (230 to 400) short-lived, earth settling two or three body lengths behind him; past 400 the long wake
//   slow (v < 40)  a smaller spray; and when the plants stop (0.45 s with none) a low mound settles where he stopped
//   his dig      the heap rising where he went in and sinking back; the heap bursting open where he comes up, clods thrown out
//   his staff    a small clod where its foot is (u.tipAt) as the near foot plants
//   const earth = createEarth(ctx); earth.onEvent(e, game); earth.drawGround(V, dt)   (all of it lies on the ground, under the figures)
const PICS = ['tx-spray-0', 'tx-clod-0', 'tx-puff-0', 'tx-puff-1', 'tx-mound', 'tx-wake', 'tx-heap'];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (t) => { const u = clamp(t); return u * u * (3 - 2 * u); };
// (round 1 in the game: his ordinary pace is 230 to 350 px/s, so a wake at 200 ran under nearly every step) a puff above 260, a wake
// above 300
// (round 3, the lead: at his usual pace the wake read as a line across the field) a short wake from 230, the long one past 400
const PUFF = 260, WAKE = 230, LONG = 400, SLOW = 40, STILL = 0.45;

export function createEarth(ctx) {
  let clock = 0, G = null, P = null, seed = 1;
  const marks = [], last = {};
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  fetch(new URL('../baked/earth/earth.json', import.meta.url).href).then((r) => r.json()).then(async (meta) => { const img = {};
    await Promise.all(PICS.map(async (n) => { if (!meta[n]) return; img[n] = await createImageBitmap(await (await fetch(new URL(`../baked/earth/${n}.webp`, import.meta.url).href)).blob()); if (ctx.prewarm) ctx.prewarm(img[n]); }));
    P = { meta, img }; }).catch((e) => console.warn('earth: the pictures did not load', e));
  // a picture by its foot (the anchor in earth.json) at device (X, Y), len device px wide, scaled ky upright, rotated rot
  function pic(n, X, Y, len, a, flip = 1, ky = 1, rot = 0) { const bm = P && P.img[n]; if (!bm || a <= 0.004 || len <= 0.5) return; const M = P.meta[n], k = len / M.w, cs = Math.cos(rot), sn = Math.sin(rot);
    ctx.setTransform(cs * k * flip, sn * k * flip, -sn * k * ky, cs * k * ky, X, Y); ctx.globalAlpha = Math.min(1, a); ctx.drawImage(bm, -M.cx, -M.cy); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; }
  const add = (m) => { marks.push(m); if (marks.length > 60) marks.shift(); };
  const unitOf = (id) => { const as = G && G.allies; if (as) for (const a of as) if (a.id === id) return a; return null; };

  function onEvent(e, game) { if (game) G = game;
    if (e.type === 'footPlant' && e.kind === 'tuxingsun') { const v = e.v || 0, len = e.len || 28, L = last[e.id], fl = rnd() < 0.5 ? -1 : 1;
      add({ k: v < SLOW ? 'step-slow' : 'step', x: e.x, y: e.y, len, at: clock, flip: fl, life: 1.1 });
      if (v > PUFF) { add({ k: 'puff', x: e.x - (L ? Math.sign(e.x - L.x) : 0) * len * 0.4, y: e.y, len, at: clock, flip: fl, n: rnd() < 0.5 ? 0 : 1, life: 0.9 });
        }
      if (v > WAKE && L && clock - L.at < 0.6 && Math.hypot(e.x - L.x, e.y - L.y) > 4) add({ k: 'wake', x0: L.x, y0: L.y, x1: e.x, y1: e.y, len, at: clock, life: v > LONG ? 0.8 : 0.4, a: v > LONG ? 0.5 : 0.42 });
      if (e.foot === 'N') { const u = unitOf(e.id), tp = u && u.tipAt; if (tp) add({ k: 'clod', x: tp[0], y: tp[1], len, at: clock, flip: fl, life: 0.7 }); }
      last[e.id] = { x: e.x, y: e.y, at: clock, len, settled: false }; return; }
    if (e.type === 'generalSkill' && e.general === 'tuxingsun' && (e.shape === 'bindOne' || e.skill === 'bindOne' || e.id === 'bindingRope')) {
      // where he went in: his last plant if it is recent, else where he stood a moment ago is unknown and only the coming up is drawn
      let L = null; for (const k of Object.keys(last)) if (!L || last[k].at > L.at) L = last[k];
      if (L && clock - L.at < 1.5 && Math.hypot(L.x - e.x, L.y - e.y) > 60) add({ k: 'heapIn', x: L.x, y: L.y, len: L.len, at: clock, life: 1.4 });
      if (typeof e.x === 'number') add({ k: 'heapOut', x: e.x, y: e.y, len: (L && L.len) || 28, at: clock + 0.1, life: 1.9 });
      for (const k of Object.keys(last)) last[k].settled = true; }
  }

  function draw(V, layer) { if (!P) return; const z = V.z, KY = V.KY || 0.62;
    // the earth settles where he stopped
    if (layer === 'ground') for (const k of Object.keys(last)) { const L = last[k]; if (!L.settled && clock - L.at > STILL) { L.settled = true; add({ k: 'mound', x: L.x, y: L.y, len: L.len, at: clock, flip: rnd() < 0.5 ? -1 : 1, life: 1.8 }); } }
    for (let i = 0; i < marks.length; i++) { const m = marks[i], t = clock - m.at; if (t > m.life) { marks.splice(i--, 1); continue; } if (t < 0) continue;
      const out = 1 - clamp((t - m.life * 0.55) / (m.life * 0.45));
      if (m.k === 'step' || m.k === 'step-slow') { const X = V.sx(m.x), Y = V.sy(m.y), w = m.len * (m.k === 'step' ? 2.6 : 1.9) * z, up = 0.55 + 0.45 * ease(t / 0.12), sink = clamp((t - 0.5) / 0.6) * 0.3, ky = up * (1 - sink), Yk = Y + sink * w * 0.08;
        if (layer === 'ground') pic('tx-spray-0', X, Yk, w, 0.95 * out, m.flip, ky); continue; }
      if (m.k === 'puff') { if (layer !== 'ground') continue; const X = V.sx(m.x), Y = V.sy(m.y), w = m.len * 1.5 * z, ky = 0.35 + 0.65 * ease(t / 0.18); pic(`tx-puff-${m.n}`, X, Y - ease(t / 0.9) * 6 * z, w, 0.9 * out, m.flip, ky); continue; }
      if (m.k === 'wake') { if (layer !== 'ground') continue; const X0 = V.sx(m.x0), Y0 = V.sy(m.y0), X1 = V.sx(m.x1), Y1 = V.sy(m.y1), d = Math.hypot(X1 - X0, Y1 - Y0); if (d < 2) continue;
        // (round 2: at his top speeds the wakes joined into one bright line, a rope of gold) fainter and shorter-lived
        const rot = Math.atan2(Y1 - Y0, X1 - X0), fl = X1 < X0 ? -1 : 1, r2 = fl < 0 ? rot - Math.PI : rot, ky = 0.6 + 0.4 * ease(t / 0.15);
        pic('tx-wake', (X0 + X1) / 2, (Y0 + Y1) / 2, Math.max(d * 1.1, m.len * 3 * z), m.a * out, fl, ky, r2); continue; }
      if (m.k === 'clod') { if (layer !== 'ground') continue; const X = V.sx(m.x), Y = V.sy(m.y), w = m.len * 0.6 * z; pic('tx-clod-0', X, Y, w, 0.9 * out, m.flip, 0.5 + 0.5 * ease(t / 0.1)); continue; }
      if (m.k === 'mound') { const X = V.sx(m.x), Y = V.sy(m.y), w = m.len * 2.4 * z, ky = 0.85 - 0.25 * ease((t - 0.3) / 1.2);
        if (layer === 'ground') pic('tx-mound', X, Y, w, 0.9 * out, m.flip, ky); continue; }
      if (m.k === 'heapIn' || m.k === 'heapOut') { const X = V.sx(m.x), Y = V.sy(m.y), w = Math.max(m.len * 3.4, 90) * z, inn = m.k === 'heapIn';
        // in: it rises round him as he goes down and sinks back; out: it bursts up past full height, settles, and clods are thrown out
        const ky = inn ? ease(t / 0.15) * (1 - 0.7 * ease((t - 0.5) / 0.9)) : (t < 0.12 ? 1.15 * ease(t / 0.12) : 1.15 - 0.15 * ease((t - 0.12) / 0.3)) * (1 - 0.4 * ease((t - 1) / 0.9));
        if (layer === 'ground') { pic('tx-heap', X, Y, w, 0.95 * out, 1, ky);
          if (!inn) for (let j = 0; j < 2; j++) { const s = j ? 1 : -1, q = ease(t / 0.5); pic(`tx-puff-${j}`, X + s * w * (0.25 + 0.2 * q), Y - w * 0.12 * Math.sin(Math.PI * clamp(t / 0.9)), w * 0.3, 0.9 * (1 - clamp((t - 0.4) / 0.5)), s, 0.6 + 0.4 * q); } } } }
  }
  return {
    onEvent,
    drawGround(V, dt) { clock += dt; draw(V, 'ground'); },
    reset() { marks.length = 0; for (const k of Object.keys(last)) delete last[k]; },
    get live() { return marks.length > 0; },
  };
}
