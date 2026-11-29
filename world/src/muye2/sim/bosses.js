// The named foes: their warned patterns, and what they loose. Owner: rules·campaign (A).

import {TAU, setState, rand} from './core.js';
import {addZone, hurtAlly} from './harm.js';
import {startLane} from './foes.js';
import {BY, CAMPAIGN} from '../content.js';

/** How much longer a ring round `f` is warned for a hero this near him: who rides round or through the boss needs it (SPEC 1.15). */
function ringClose(f, h) {
  const C = CAMPAIGN.ringClose, d = Math.hypot(h.x - f.x, h.y - f.y);
  return C.add * Math.min(1, Math.max(0, (C.none - d) / (C.none - C.full)));
}
const LIGHT_ELS = ['wood', 'fire', 'earth', 'metal', 'water'];      // as sim/field.js's ELS
/** The ground a pattern covers: the duel's arena, or a circle of the duel's size round the hero outside one. */
function arenaOf(g) { const d = g.campaign && g.campaign.duel; return d ? d : {x: g.hero.x, y: g.hero.y, r: CAMPAIGN.duel.r}; }
/** 纣王's foxes still standing beside him (his retinue that does not ward him), in the row's order. */
export function foxesOf(g, f) { return g.foes.filter(o => o.retinue === f.id && o.state !== 'dead' && !o.flee && !BY.foe[o.kind].guard); }
/** Whether a pattern can be cast now: `foxes` needs a fox standing (with all three down it is gone: the lead, 2026-11-29). */
export function canCast(g, f, A) { return !(A.foxes && !foxesOf(g, f).length); }
/** A named foe begins one of his patterns: the ground is marked for `warn` seconds, then it strikes. */
export function startPattern(g, f, A) {
  if (A.then && f.duelFoe) { f.comboK = BY.foe[f.kind].patterns.findIndex(p => p.id === A.then); f.comboT = A.thenAfter || .5; }      // a follow-up where the dodge lands
  if (A.shape === 'lane' && A.chargeSpeed) { startLane(g, f, A); return; }
  const h = g.hero, k = f.dmg / BY.foe[f.kind].dmg, dir = Math.atan2(h.y - f.y, h.x - f.x);
  // a light that takes an element shows which before it strikes: each lane or band its own, in the order the lights go (孔宣's duel)
  let lightI = 0;
  const lightEl = () => f.duelFoe && A.effect === 'light' ? LIGHT_ELS[(g.lightN + lightI++) % LIGHT_ELS.length] : null;
  const warn = (z, more) => { z.k = k; z.lightEl = lightEl(); if (z.lightEl) more = {...more, element: z.lightEl}; z.order = more && more.order || 0; z.pattern = A.id; z.dmg = (A.dmg || 0) * k; z.P = A; z.great = !!A.great; g.events.push({type: 'warn', kind: A.id, shape: z.shape, by: f.kind, id: f.id, time: z.life, x: z.x, y: z.y, hidden: f.glareT > 0 && !(f.eyeUntil > g.t), ...more}); return z; };
  // 张奎 goes under the earth and comes up where the blow falls; 袁洪 goes on the wind and comes back beside the hero
  if (A.burrow) { f.under = true; f.ex = h.x; f.ey = h.y; setState(f, 'under'); g.events.push({type: 'burrow', id: f.id, x: f.x, y: f.y}); }
  if (A.vanish) { f.gone = true; setState(f, 'gone'); g.events.push({type: 'transform', id: f.id, form: 'wind', time: A.warn, x: f.x, y: f.y}); }
  switch (A.shape) {
    case 'lane': {                                          // a blast down a lane: he stands
      const z = addZone(g, 'warn', 'shang', f.kind, f.x, f.y, 0, A.warn);
      z.shape = 'lane'; z.dir = dir; z.len = A.length; z.w = A.width;
      warn(z, {dir, length: A.length, width: A.width});
      break;
    }
    case 'sweep': {                                         // 闻仲's third eye: lanes out from him, each a little later and further round
      const a0 = dir - (A.count - 1) / 2 * A.step;
      for (let i = 0; i < A.count; i++) {
        const z = addZone(g, 'warn', 'shang', f.kind, f.x, f.y, 0, A.warn + i * A.gap), d = a0 + i * A.step;
        z.shape = 'lane'; z.dir = d; z.len = A.length; z.w = A.width;
        warn(z, {dir: d, length: A.length, width: A.width, order: i});
      }
      break;
    }
    case 'rows': {                                          // the 雷部's rows straight across the arena (or round the hero): the odd ones, then the even
      const C = arenaOf(g), w = 2 * C.r / A.count, across = A.dir ?? (rand(g) < .5 ? 0 : Math.PI / 2),      // (`dir`: always that way)
        c = Math.cos(across), sn = Math.sin(across);
      for (let i = 0; i < A.count; i++) {
        const off = -C.r + (i + .5) * w, x = C.x - c * C.r - sn * off, y = C.y - sn * C.r + c * off;
        const z = addZone(g, 'warn', 'shang', f.kind, x, y, 0, A.warn + (i % 2) * A.gap);
        z.shape = 'lane'; z.dir = across; z.len = 2 * C.r; z.w = w;
        warn(z, {dir: across, length: 2 * C.r, width: w, order: i % 2});
      }
      break;
    }
    case 'four': {                                          // 邓忠, 辛环, 张节, 陶荣 ride across side by side, with gaps between them
      // (纣王's foxes: a lane for each fox still standing, `who` her kind and `unit` her id)
      const C = arenaOf(g), side = dir + Math.PI / 2, c = Math.cos(dir), sn = Math.sin(dir), pc = Math.cos(side), ps = Math.sin(side);
      const riders = A.foxes ? foxesOf(g, f) : null, n = riders ? riders.length : A.count;
      const on = Math.floor(rand(g) * n);                     // one of them rides at the hero, which one is not known
      for (let i = 0; i < n; i++) {
        const off = (i - on) * A.spacing, x = h.x - c * C.r + pc * off, y = h.y - sn * C.r + ps * off;
        const z = addZone(g, 'warn', 'shang', f.kind, x, y, 0, A.warn + i * A.gap);
        z.shape = 'lane'; z.dir = dir; z.len = 2 * C.r; z.w = A.width;
        warn(z, {dir, length: 2 * C.r, width: A.width, order: i, who: riders ? riders[i].kind : A.who ? A.who[i % A.who.length] : '', ...(riders ? {unit: riders[i].id} : {})});
      }
      break;
    }
    case 'apes': {                                          // 袁洪's 八九玄功: two shadow apes at the arena's edge and he: three lanes through the hero, all strike
      const C = arenaOf(g), a0 = Math.atan2(f.y - C.y, f.x - C.x);
      const from = [[f.x, f.y, ''], ...[1, -1].map(sg => [C.x + Math.cos(a0 + sg * A.spread) * C.r * .95, C.y + Math.sin(a0 + sg * A.spread) * C.r * .95, 'ape'])];
      from.forEach(([x, y, who], i) => {
        const d2 = Math.atan2(h.y - y, h.x - x), z = addZone(g, 'warn', 'shang', f.kind, x, y, 0, A.warn + i * A.gap);
        z.shape = 'lane'; z.dir = d2; z.len = 2 * C.r; z.w = A.width;
        warn(z, {dir: d2, length: 2 * C.r, width: A.width, order: i, who, fromX: x, fromY: y});
      });
      break;
    }
    case 'peach': {                                         // 山河社稷图: a peach appears; whoever reaches it first takes it (campaign.js)
      const C = arenaOf(g), du = g.campaign.duel;
      if (!du) break;
      let x = 0, y = 0;
      for (let k = 0; k < 12; k++) { const a = rand(g) * TAU, q = (.35 + .45 * rand(g)) * C.r; x = C.x + Math.cos(a) * q; y = C.y + Math.sin(a) * q; if (Math.hypot(x - h.x, y - h.y) > A.near && Math.hypot(x - f.x, y - f.y) > A.near) break; }
      du.peach = {x, y, t: 0, life: A.life};
      g.events.push({type: 'peach', id: f.id, x, y, time: A.life});
      break;
    }
    case 'wings': {                                         // 孔宣 as the peacock: two wide cones beat out from him, on either side (`axis` 0) or before and behind (1)
      for (const side of A.axis ? [0, Math.PI] : [Math.PI / 2, -Math.PI / 2]) {
        const z = addZone(g, 'warn', 'shang', f.kind, f.x, f.y, A.radius, A.warn);
        z.shape = 'cone'; z.dir = dir + side; z.angle = A.angle;
        warn(z, {dir: z.dir, angle: A.angle, radius: A.radius});
      }
      break;
    }
    case 'cone': {
      const z = addZone(g, 'warn', 'shang', f.kind, f.x, f.y, A.radius, A.warn);
      z.shape = 'cone'; z.dir = dir; z.angle = A.angle;
      warn(z, {dir, angle: A.angle, radius: A.radius});
      break;
    }
    case 'circles': {
      // the first where the hero is; with `ahead`, the second where he is going; the rest scattered round him
      for (let i = 0; i < A.count; i++) {
        let x = h.x, y = h.y;
        // the second where he is going; if he stands, between him and the one who strikes: the ways out are away
        // (`lead`: where his speed and his turning will have carried him by then, this share of the way)
        if (i === 1 && A.ahead) {
          if (h.moving && A.lead) {
            const v = Math.max(Math.hypot(h.vx, h.vy), A.ahead / (A.warn * A.lead)), T = A.warn * A.lead, w = h.turn, c = h.course;
            if (Math.abs(w) < .05) { x += Math.cos(c) * v * T; y += Math.sin(c) * v * T; }
            else { x += v / w * (Math.sin(c + w * T) - Math.sin(c)); y -= v / w * (Math.cos(c + w * T) - Math.cos(c)); }
          } else { const a = h.moving ? h.head : dir + Math.PI; x += Math.cos(a) * A.ahead; y += Math.sin(a) * A.ahead; }
        }
        else if (i > 0) { const near = A.radius * (A.near || 1.6), a = rand(g) * TAU, d = near + rand(g) * (A.scatter - near); x += Math.cos(a) * d; y += Math.sin(a) * d; }
        // (纣王's throw: the man he hurls, `who` his kind, from where he stands)
        warn(addZone(g, 'warn', 'shang', f.kind, x, y, A.radius, A.warn), {radius: A.radius, order: i, ...(A.thrown ? {who: A.thrown[Math.floor(rand(g) * A.thrown.length)], fromX: f.x, fromY: f.y} : {})});
      }
      break;
    }
    case 'souls': {                                         // 虿盆's wronged souls: they rise at the arena's edge and drift straight across, the first through the hero
      const C = arenaOf(g), last = BY.foe[f.kind].duel && BY.foe[f.kind].duel.last, n = A.count + (f.lastStand && last ? last.souls : 0);
      for (let i = 0; i < n; i++) {
        const a = rand(g) * TAU, x = C.x + Math.cos(a) * C.r * .92, y = C.y + Math.sin(a) * C.r * .92;
        const off = i ? A.aim * (rand(g) * 2 - 1) : 0, ta = Math.atan2(h.y - y, h.x - x), tx = h.x - Math.sin(ta) * off, ty = h.y + Math.cos(ta) * off;
        const d2 = Math.atan2(ty - y, tx - x), life = 2 * C.r * .92 / A.speed;
        const z = addZone(g, 'warn', 'shang', f.kind, x, y, A.radius, A.warn + i * .15);
        z.vx = Math.cos(d2) * A.speed; z.vy = Math.sin(d2) * A.speed; z.drift = life;
        warn(z, {radius: A.radius, order: i, dir: d2, speed: A.speed, life});
      }
      break;
    }
    case 'ring': {
      // `through`: the band is laid through the place the hero is in, as wide as the row's
      const w = A.r - A.r0, r0 = A.through ? Math.max(BY.foe[f.kind].r + 20, Math.hypot(h.x - f.x, h.y - f.y) - w / 2) : A.r0;
      const z = addZone(g, 'warn', 'shang', f.kind, f.x, f.y, r0 + w, A.warn + ringClose(f, h));
      z.shape = 'ring'; z.r0 = r0;
      warn(z, {radius: r0 + w, inner: r0});
      break;
    }
    case 'rings': {                                         // band after band, each further out and a little later
      // the bands are open on the far side from the hero: who rides in through the boss comes out where none falls
      const late = ringClose(f, h), far = Math.atan2(f.y - h.y, f.x - h.x), gap = CAMPAIGN.ringClose.gap;
      A.bands.forEach((b, i) => {
        const z = addZone(g, 'warn', 'shang', f.kind, f.x, f.y, b[1], A.warn + late + i * A.gap);
        z.shape = 'ring'; z.r0 = b[0]; z.dir = far; z.gap = gap;
        warn(z, {radius: b[1], inner: b[0], order: i, gapDir: far, gap});
      });
      break;
    }
    case 'dark': case 'wall': {
      const z = A.shape === 'dark' ? addZone(g, 'warn', 'shang', f.kind, f.x, f.y, A.radius, A.warn) : addZone(g, 'warn', 'shang', f.kind, h.x, h.y, A.r, A.warn);
      z.P = A;
      if (A.shape === 'dark') z.unit = f; else { z.shape = 'ring'; z.r0 = A.r0; }
      warn(z, A.shape === 'dark' ? {radius: A.radius, life: A.life} : {radius: A.r, inner: A.r0, life: A.life});
      z.dmg = 0;
      break;
    }
    case 'guard': {
      f.cutDmg = (A.cut || 0) * k;
      // 一刀抵三: he takes a guard; for `life` s blows are turned aside (sim/harm.js). PLACEHOLDER: the closing cut at
      // the nearest general comes in M2.
      f.guardT = A.warn + A.life;
      g.events.push({type: 'warn', kind: A.id, shape: 'guard', by: f.kind, id: f.id, time: A.warn, life: A.life, x: f.x, y: f.y});
      break;
    }
    case 'glare': {                                         // 火灵圣母's 金霞冠: her own warnings are hard to see for a while
      f.glareT = A.warn + A.life;
      g.events.push({type: 'glare', id: f.id, time: f.glareT, x: f.x, y: f.y});
      break;
    }
    case 'stone': {                                         // 袁洪 turns to stone under the blade
      f.guardT = A.warn + A.life; f.stoned = true;
      g.events.push({type: 'transform', id: f.id, form: 'stone', time: f.guardT, x: f.x, y: f.y});
      break;
    }
    case 'summon': {
      f.summonN = A.count || 1;
      f.summon = A.kind;
      g.events.push({type: 'warn', kind: A.id, shape: 'summon', by: f.kind, id: f.id, time: A.warn, x: f.x, y: f.y});
      break;
    }
  }
  const own = BY.foe[f.kind].duel;
  f.act = 'slam'; f.actT = f.duelFoe ? Math.min(A.warn, own && own.layer || CAMPAIGN.duel.layer) : A.warn;      // in a duel he stands only so long: his next warning may begin under this one (1.17)
  setState(f, 'windup');
}
/** A duel's follow-up laid while he is still on a charge: the ground is warned, and his charge runs on (1.17). */
export function castOver(g, f, k) {
  const A = BY.foe[f.kind].patterns[k], act = f.act, actT = f.actT, state = f.state, stateT = f.stateT;
  f.pcd[k] = A.cd * f.cdK; if (f.used) f.used[k] = g.t;
  startPattern(g, f, A);
  f.act = act; f.actT = actT; f.state = state; f.stateT = stateT;
}

/** A named foe's turn when he is free to act: the first of his patterns that is ready and in reach begins. Returns true when he stands for it. */
export function stepNamed(g, f, row, d, dt) {
  const pats = row.patterns;
  for (let k = 0; k < pats.length; k++) f.pcd[k] -= dt;
  for (let k = pats.length - 1; k >= 0; k--) {
    const A = pats[k];
    if (f.pcd[k] > 0 || (d > A.within && f.forced !== k) || (A.from && f.phase < A.from) || (A.shape === 'summon' && !A.count && g.foes.some(o => o.kind === A.kind && o.state !== 'dead')) || !canCast(g, f, A)) continue;
    f.forced = -1; f.pcd[k] = A.cd * f.cdK; if (f.used) f.used[k] = g.t; else if (f.duelFoe) { f.used = pats.map(() => -1e9); f.used[k] = g.t; } startPattern(g, f, A);
    return true;
  }
  return false;
}

/** The marten eats soldiers: the nearest one, a bite at a time; with none left it comes for the hero. Returns true while it has prey (it does its own walking). */
export function stepMarten(g, f, row, dt) {
  let prey = null, bd = Infinity;
  for (const a of g.allies) {
    if (a.kind === 'general' || a.state === 'dead' || a.mvT > 0) continue;
    const pd = (a.x - f.x) * (a.x - f.x) + (a.y - f.y) * (a.y - f.y);
    if (pd < bd) { bd = pd; prey = a; }
  }
  if (!prey) return false;
  const pd = Math.sqrt(bd) || 1, sp = f.speed * g.haste * (f.slow > 0 ? 1 - f.slow : 1);
  if (pd > f.r + prey.r) { f.x += (prey.x - f.x) / pd * sp * dt; f.y += (prey.y - f.y) / pd * sp * dt; setState(f, 'walk'); }
  else if (f.cd <= 0) { f.cd = row.between; setState(f, 'attack'); g.events.push({type: 'bite', x: prey.x, y: prey.y, id: f.id, target: prey.id}); hurtAlly(g, prey, row.bite, f.kind); }
  f.facing = prey.x >= f.x ? 1 : -1;
  return true;
}

/** The end of 一刀抵三's guard: a heavy cut at the nearest general or soldier (SPEC 1.11 `cut`). */
export function guardCut(g, f) {
  let best = null, bd = 400 * 400;
  for (const a of g.allies) {
    if (a.state === 'dead' || a.state === 'away' || a.mvT > 0) continue;
    const d = (a.x - f.x) * (a.x - f.x) + (a.y - f.y) * (a.y - f.y);
    if (d < bd) { bd = d; best = a; }
  }
  if (!best) return;
  g.events.push({type: 'cut', id: f.id, target: best.id, x: best.x, y: best.y});
  hurtAlly(g, best, f.cutDmg, f.kind);
}
