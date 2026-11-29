// The page's names (src/muye2/ui/names.js): every id a thing can be known by in a run, in every form, has a name in
// both languages: never empty, never an id, never the English one on the Chinese page (user's play, 2026-11-26: an
// evolved or joined treasure showed under an English name and then a raw id in the build panel).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/muye2/sim.js';
import {wordsOf, maxOf} from '../src/muye2/ui/names.js';

const C = sim.CONTENT, UNKNOWN = '\u0000unknown';
const IDS = new Set();
for (const rows of Object.values(C)) for (const r of rows) {
  IDS.add(r.id);
  for (const f of [r.evolved, r.blessed, r.trueForm, r.skill]) if (f && f.id) IDS.add(f.id);
}
const HAN = /[㐀-鿿]/;

/** Every (kind, id, level) the page asks a name for: each row at each level and one past (its last form), and each last form by its own id. */
function asks() {
  const out = [];
  const levels = (kind, id) => { for (let l = 1; l <= maxOf(sim, kind) + 1; l++) out.push([kind, id, l]); };
  for (const r of C.treasures) { levels('treasure', r.id); if (r.evolved) out.push(['treasure', r.evolved.id, 1]); }
  for (const r of C.weapons) { levels('weapon', r.id); if (r.evolved) out.push(['weapon', r.evolved.id, 1]); }
  for (const r of C.troops) { levels('troop', r.id); if (r.blessed && r.blessed.id) out.push(['troop', r.blessed.id, 1]); }
  for (const r of C.generals) { levels('general', r.id); if (r.trueForm && r.trueForm.id) out.push(['general', r.trueForm.id, 1]); }
  for (const r of C.arts) levels('art', r.id);
  for (const r of C.formations) levels('formation', r.id);
  // a 合璧 pair: on its slip (kind merge) and in the build, where it is one treasure entry under the merge's id
  for (const r of C.merges) out.push(['merge', r.id, 1], ['treasure', r.id, maxOf(sim, 'treasure') + 1]);
  for (const r of C.spoils) out.push(['spoil', r.id, 1]);
  return out;
}

test('names: every id in CONTENT, in every form, has its own name in zh and en, never an id and never empty', () => {
  const bad = [];
  for (const lang of ['zh', 'en']) {
    const c = {sim, lang, t: {peach: ['peach', 'mend'], unknownThing: UNKNOWN}};
    for (const [kind, id, level] of asks()) {
      const w = wordsOf(c, kind, id, level), where = `${lang} ${kind} ${id} level ${level}`;
      if (!w.name || w.name === UNKNOWN) bad.push(`${where}: no name`);
      else if (IDS.has(w.name)) bad.push(`${where}: named by an id "${w.name}"`);
      else if (lang === 'zh' && !HAN.test(w.name)) bad.push(`${where}: not Chinese "${w.name}"`);
    }
  }
  assert.deepEqual(bad, []);
});

test('names: a last form is called by its own name, by its base id one past the top level and by its own id alike', () => {
  const c = {sim, lang: 'zh', t: {peach: ['桃', ''], unknownThing: UNKNOWN}}, top = k => maxOf(sim, k) + 1;
  for (const r of C.treasures) if (r.evolved) {
    assert.equal(wordsOf(c, 'treasure', r.id, top('treasure')).name, r.evolved.name.zh, r.id);
    assert.equal(wordsOf(c, 'treasure', r.evolved.id, 1).name, r.evolved.name.zh, r.evolved.id);
  }
  for (const r of C.weapons) if (r.evolved) assert.equal(wordsOf(c, 'weapon', r.evolved.id, 1).name, r.evolved.name.zh, r.evolved.id);
  for (const r of C.merges) { const w = wordsOf(c, 'treasure', r.id, top('treasure')); assert.equal(w.name, r.name.zh, r.id); assert.ok(w.merged && w.element, `${r.id}: a pair, in its first part's element`); }
  for (const r of C.generals) if (r.trueForm && r.trueForm.title) assert.equal(wordsOf(c, 'general', r.id, top('general')).name, r.trueForm.title.zh, r.id);
  assert.equal(wordsOf(c, 'treasure', 'noSuchThing', 1).name, UNKNOWN, 'an id the tables lack is never shown as itself');
});

// Both pages carry every element main.js looks up each frame (a page without `#remain` once threw on every frame,
// 2026-11-26): the finale's chip and ward, and a duel's card, phase, poise strip and fall stamp (SPEC-CAMPAIGN 1.17).
test('both campaign pages carry the markup the page reads every frame', async () => {
  const {readFile} = await import('node:fs/promises');
  for (const page of ['muye.html', 'muye-next.html']) {
    const html = await readFile(new URL(`../${page}`, import.meta.url), 'utf8');
    for (const sel of ['id="remain"', 'class="bward"', 'id="duelcard"', 'class="dfig"', 'class="dname"', 'class="dseal"', 'class="bphase"', 'class="poise"', 'class="pfill"', 'class="pnote"', 'class="bfallen"'])
      assert.ok(html.includes(sel), `${page} lacks ${sel}`);
    assert.ok(/<div class="who">[^]*?class="bphase"[^]*?<\/div><canvas/.test(html), `${page}: the phase stands in the bar's top row`);
  }
});

// A duel's title card plays whole however the field goes as he lands (the lead's second joint look, 2026-11-27: with a
// join's ceremony or an offer just before 闻仲 landed, the card ran out on the wall clock unseen, in two runs of three).
test('a duel card keeps its own clock: it waits for a still field, plays over an offer, tells each moment once', async () => {
  const {newCard, startCard, stepCard, cardShowing, cardQuiet, CARD_MS, CARD_QUIET, CARD_BEATS} = await import('../src/muye2/ui/duelcard.js');
  const c = startCard(newCard()), told = [];
  const frame = (o) => told.push(...stepCard(c, {dt: 1 / 60, moved: false, offer: false, playing: true, held: false, ...o}));
  frame({});      // the frame he lands: the first moment at once
  assert.deepEqual(told, ['sweep']);
  for (let i = 0; i < 600; i++) frame({});      // ten seconds of a still field (a ceremony's hold, slow frames): the card waits
  assert.ok(cardShowing(c) && c.t === 0, 'a still field does not run the card out');
  for (let i = 0; i < 600; i++) frame({playing: false, moved: true});      // paused
  for (let i = 0; i < 600; i++) frame({held: true, moved: true});          // held for stills
  assert.equal(c.t, 0);
  for (let i = 0; i < 60; i++) frame({offer: true});      // an offer opened as he landed: the card plays over it (the offer waits)
  assert.ok(cardShowing(c) && c.t > 900 && c.t < 1100);
  while (cardShowing(c)) frame({moved: true});
  assert.deepEqual(told, CARD_BEATS.map(b => b[0]), 'every moment once, in order');
  assert.ok(cardQuiet(c), 'banners still wait just after the card');
  for (let i = 0; i < Math.ceil(CARD_QUIET / (1000 / 60)) + 2; i++) frame({moved: true});
  assert.ok(!cardQuiet(c) && !cardShowing(c), 'and then the page speaks again');
  assert.equal(CARD_MS, 2500);
  const big = startCard(newCard()); stepCard(big, {dt: 5, moved: true, offer: false, playing: true, held: false});
  assert.ok(big.t <= 100, 'one long frame does not skip the card');
});

// The developer's test entry (the user, 2026-11-29: straight to a stage-final boss): every way of naming a boss in the URL
// is read, and each boss with each build reaches his fight within 10 s of game time (闻仲 and 孔宣 their duels, 袁洪 his
// landing with the six, 纣王 his sortie). The page's half (no page error) is checked in a muted browser run.
test('?boss= reads every name and each staged boss reaches his fight within 10 s', async () => {
  const {testRunFrom} = await import('../src/muye2/ui/testrun.js');
  const read = q => testRunFrom(new URLSearchParams(q));
  for (const [q, boss] of [['boss=wenzhong', 'wenzhong'], ['boss=闻仲', 'wenzhong'], ['boss=1', 'wenzhong'], ['boss=KongXuan', 'kongxuan'], ['boss=孔宣', 'kongxuan'], ['boss=2', 'kongxuan'], ['boss=袁洪', 'yuanhong'], ['boss=3', 'yuanhong'], ['boss=zhouwang', 'zhouwang'], ['boss=纣王', 'zhouwang'], ['boss=4', 'zhouwang']])
    assert.equal(read(q).boss, boss, q);
  assert.equal(read('x=1'), null); assert.equal(read('boss=nobody'), null); assert.equal(read('boss=5'), null);
  assert.deepEqual(read('boss=1'), {boss: 'wenzhong', build: 'run', god: false, duel: false, form: null, lead: null});
  assert.deepEqual(read('boss=2&build=top&god=1'), {boss: 'kongxuan', build: 'top', god: true, duel: false, form: null, lead: null});
  { const {stageOpts} = await import('../src/muye2/ui/testrun.js');
    assert.equal(stageOpts(read('boss=2')), undefined);
    assert.deepEqual(stageOpts(read('boss=kongxuan&build=top&form=base&lead=15')), {form: 'base', lead: 15});
    assert.deepEqual(stageOpts(read('boss=3&duel=1&lead=999')), {duel: true, lead: 120}); assert.equal(read('boss=3&lead=x').lead, null); assert.equal(read('boss=3&form=odd').form, null); }
  assert.equal(read('boss=yuanhong&duel=1').duel, true); assert.equal(read('boss=3&duel=0').duel, false);
  assert.equal(read('boss=3&build=odd').build, 'run');
  assert.ok(typeof sim.stageBoss === 'function', 'the rules stage the fight');
  const FIGHT = {wenzhong: e => e.type === 'duelBegin', kongxuan: e => e.type === 'duelBegin', yuanhong: e => e.type === 'meishan', zhouwang: e => e.type === 'sortie'};
  for (const boss of Object.keys(FIGHT)) for (const build of ['run', 'top', 'weak']) {
    const g = sim.createGame(7, {}); sim.stageBoss(g, boss, build);
    let at = -1; const t0 = g.t;
    for (let i = 0; i < 60 * 10 && at < 0; i++) { sim.step(g, {dx: 0, dy: 0}, 1 / 60); if (g.events.some(FIGHT[boss])) at = g.t - t0; g.events.length = 0; if (g.phase === 'offer') { g.phase = 'fight'; g.offer = null; } }
    assert.ok(at >= 0 && at <= 10, `${boss} ${build}: his fight began ${at < 0 ? 'not at all' : `after ${at.toFixed(1)} s`}`);
  }
});

// &duel=1 (the page's stageOpts) puts 袁洪 and 纣王 straight into their duels: with each build his duel begins within 10 s
// of game time, his bar is the one bar, and (纣王) no guard comes out of the gate while his foxes stay (duel-events.md).
test('?boss=…&duel=1 reaches 袁洪\'s and 纣王\'s duels within 10 s', async () => {
  const {testRunFrom, stageOpts} = await import('../src/muye2/ui/testrun.js');
  for (const boss of ['yuanhong', 'zhouwang']) for (const build of ['run', 'top', 'weak']) {
    const r = testRunFrom(new URLSearchParams(`boss=${boss}&build=${build}&duel=1`)), g = sim.createGame(7, {});
    const staged = sim.stageBoss(g, r.boss, r.build, stageOpts(r)) || {};
    assert.equal(staged.duel, true, `${boss} ${build}: staged straight into the duel`);
    let at = -1, guards = 0; const t0 = g.t;
    for (let i = 0; i < 60 * 10 && at < 0; i++) { sim.step(g, {dx: 0, dy: 0}, 1 / 60); if (g.events.some(e => e.type === 'duelBegin')) at = g.t - t0; guards += g.events.filter(e => e.type === 'host' || e.type === 'sortie' || e.type === 'hostReserve').length; g.events.length = 0; if (g.phase === 'offer') { g.phase = 'fight'; g.offer = null; } }
    assert.ok(at >= 0 && at <= 10, `${boss} ${build}: his duel began ${at < 0 ? 'not at all' : `after ${at.toFixed(1)} s`}`);
    const u = g.foes.find(f => f.kind === boss); assert.equal(g.campaign.bar, u.id, `${boss} ${build}: his bar is the one bar`);
    if (boss === 'zhouwang') { assert.equal(guards, 0, `纣王 ${build}: no guard comes out`); assert.equal(g.campaign.toCome, 0);
      assert.equal(g.foes.filter(f => f.retinue === u.id && f.hp > 0 && f.state !== 'dead' && ['daji', 'ximei', 'wanggui'].includes(f.kind)).length, 3, `纣王 ${build}: his three foxes stay`); }
  }
});

// The bars never read pixels back inside a frame (render-spike's trace, 2026-11-29: boxOf drew a boss's sheet into a canvas
// and called getImageData on his first bar, 30-880 ms as he entered). A frame of bars.draw over a small boss and a great one,
// with sheets the bars must measure themselves, makes no getImageData call; the measure goes to a worker or is not made.
test('bars.draw makes no getImageData call', async () => {
  const reads = [];
  const ctx2d = () => new Proxy({}, {get: (o, k) => k === 'getImageData' ? (...a) => { reads.push(a); return {data: new Uint8ClampedArray(4 * a[2] * a[3])}; } : k === 'measureText' ? () => ({width: 10}) : k === 'createLinearGradient' ? () => ({addColorStop() {}}) : k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; }});
  const canvas = () => { const c = {width: 300, height: 30, getContext: () => c.ctx || (c.ctx = ctx2d()), getBoundingClientRect: () => ({left: 400, top: 100, right: 1040, bottom: 140, width: 640, height: 28})}; return c; };
  const had = globalThis.document; globalThis.document = {createElement: () => canvas()};
  try {
    const {createBars} = await import('../src/muye2/ui/bars.js');
    const topCanvas = canvas(), top = {querySelector: () => topCanvas, classList: {add() {}, remove() {}, toggle() {}, contains: () => false}, getBoundingClientRect: () => topCanvas.getBoundingClientRect()};
    const bars = createBars({canvas: canvas(), top});
    bars.resize(1440, 900, 1);
    const sheet = {img: {}, k: 1, frames: {idle: [[0, 0, 120, 174, 0, 170]]}};
    const art = {sprites: {get: () => sheet}, live: new Set()};
    const foe = (id, kind, tier) => ({id, kind, tier, named: true, boss: true, hp: 50, maxHp: 100, x: 0, y: 0, px: 0, py: 0, state: 'walk'});
    const game = {foes: [foe(1, 'zhangguifang', 'small'), foe(2, 'wenzhong', 'big')], zones: []};
    for (let i = 0; i < 3; i++) bars.draw(game, art, {cam: {x: 0, y: 0, zoom: 1}, ky: .62, alpha: 1}, 1 / 60, 2);
    bars.topOverWarning(game, {cam: {x: 0, y: 0, zoom: 1}, ky: .62, alpha: 1, art});
    if (bars.warmBox) bars.warmBox(art, 'kongxuan');
    assert.equal(reads.length, 0, `getImageData was called ${reads.length} times inside the frame`);
  } finally { globalThis.document = had; }
});

// A staged start's clock waits for its art (the scenes' art.warmed(game), 2026-11-29: under load his arena's images were
// uploaded just after he landed): the wait ends when the art says so, cannot hang on a load that never ends, and is no wait at
// all for an art without warmed().
test('a staged run waits for its art, never forever', async () => {
  const {prepare, PREPARE_MS} = await import('../src/muye2/ui/testrun.js');
  assert.equal(PREPARE_MS, 10000, 'a loaded machine has ten seconds before the clock goes on without the art');
  let asked = null; const g = {t: 595};
  const ready = {warmed: game => { asked = game; return new Promise(r => setTimeout(r, 30)); }};
  const t0 = Date.now(); assert.equal(await prepare(ready, g, 2000), 'warmed'); assert.equal(asked, g, 'asked of this run'); assert.ok(Date.now() - t0 < 1000);
  const never = {warmed: () => new Promise(() => {})}, t1 = Date.now();
  assert.equal(await prepare(never, g, 120), 'timeout'); assert.ok(Date.now() - t1 >= 100, 'it waited its time');
  assert.equal(await prepare({warmed: () => Promise.reject(new Error('failed load'))}, g, 2000), 'warmed', 'a failed load lets the run go on');
  assert.equal(await prepare({warmed: () => { throw new Error('x'); }}, g), 'none');
  assert.equal(await prepare({}, g), 'none'); assert.equal(await prepare(null, g), 'none');
  // the sound's graph too (audio.ready): both are waited for, under the same time-out
  let soundIn = false; const sound = {ready: new Promise(r => setTimeout(() => { soundIn = true; r(true); }, 80))};
  assert.equal(await prepare(ready, g, 2000, sound), 'warmed'); assert.ok(soundIn, 'it waited for the sound as well');
  assert.equal(await prepare(ready, g, 120, {ready: new Promise(() => {})}), 'timeout', 'a sound that never builds cannot hang it');
  assert.equal(await prepare(null, g, 2000, {ready: Promise.resolve(false)}), 'warmed', 'no Web Audio: ready says false, the run goes on');
});
