// A general is never drawn as the code cartoon while the generated key figures are in use (tester 2026-11-26: 雷震子's true
// form showed the code puppet after its atlas failed to load). generalFigureKey picks his figure; KEY_FIGURES must hold a
// figure and a true form for every general the rules have, so "known" covers them all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { generalFigureKey, KEY_FIGURES } from '../src/muye2/art/puppets/imagegen/figures.js';
import { CONTENT } from '../src/muye2/content.js';

const IDS = CONTENT.generals.map((g) => g.id);
const known = (k) => k in KEY_FIGURES;
const loaded = (...keys) => (k) => keys.includes(k);

test('every general has a generated figure and a generated true form', () => {
  assert.ok(IDS.length >= 10);
  for (const id of IDS) { assert.ok(KEY_FIGURES['zhou:' + id], id); assert.ok(KEY_FIGURES['zhou:' + id + '-true'], id + '-true'); }
});

test('the figure a general is drawn with, in every case of what has loaded', () => {
  for (const id of IDS) {
    const b = 'zhou:' + id, t = b + '-true', base = { kind: 'general', general: id }, tf = { ...base, trueForm: true };
    assert.equal(generalFigureKey(base, loaded(b, t), known), b);
    assert.equal(generalFigureKey(tf, loaded(b, t), known), t);
    assert.equal(generalFigureKey(tf, loaded(b), known), b, 'true form failed: his own generated figure');
    assert.equal(generalFigureKey(base, loaded(t), known), '-', 'base failed: nothing, not the cartoon');
    assert.equal(generalFigureKey(tf, loaded(), known), '-', 'nothing loaded: nothing, not the cartoon');
  }
});

test('no key figures at all (the fallback puppets): the code puppets stand in', () => {
  assert.equal(generalFigureKey({ kind: 'general', general: 'leizhenzi', trueForm: true }, null, null), '');
  assert.equal(generalFigureKey({ kind: 'general', general: 'leizhenzi' }, () => false, () => false), '');
  assert.equal(generalFigureKey({ kind: 'spears' }, () => true, known), '');
});

// The figures' warm-up before a staged start's release (art/warmqueue.js, art.warmed): a second ask during the same hold must not
// strand the first caller (render-spike, 2026-11-29: its probe's extra art.warmed() sent the page's prepare() to its 10 s time-out).
import { createWarmQueue } from '../src/muye2/art/warmqueue.js';
const settled = (p) => Promise.race([p.then(() => true), new Promise((r) => setTimeout(() => r(false), 20))]);

test('two asks during one hold share one record and both resolve when it is done', async () => {
  const q = createWarmQueue(() => 0), g = { t: 5 };
  const a = q.ask(g, [['zhou:spears', '3']], ['hero:wuwang']), b = q.ask(g, [['zhou:chariots', '4'], ['zhou:spears', '3']], ['shang:kongxuan']);
  assert.equal(a, b, 'the same promise');
  assert.deepEqual(q.pending.jobs, [['zhou:spears', '3'], ['zhou:chariots', '4']], 'the second ask\'s new jobs joined, no duplicates');
  assert.deepEqual(q.pending.keys, ['hero:wuwang', 'shang:kongxuan']);
  assert.equal(await settled(a), false, 'pending until done');
  q.done(); assert.equal(await settled(a), true); assert.equal(await settled(b), true); assert.equal(q.pending, null);
});

test('an ask for another game resolves the pending one (superseded) and starts afresh', async () => {
  const q = createWarmQueue(() => 0), g1 = { t: 5 }, g2 = { t: 0 };
  const a = q.ask(g1, [['zhou:spears', '3']]), b = q.ask(g2, [['shang:spear', '']]);
  assert.notEqual(a, b);
  assert.equal(await settled(a), true, 'the first caller is not stranded'); assert.equal((await a).superseded, true);
  assert.equal(q.pending.game, g2); assert.deepEqual(q.pending.jobs, [['shang:spear', '']]); assert.equal(q.pending.held, 0);
  assert.equal(await settled(b), false); q.done(); assert.equal(await settled(b), true);
});

test('an ask after the record was done starts afresh; add() queues a sheet found missing during the hold', async () => {
  const q = createWarmQueue(() => 0), g = { t: 5 };
  const a = q.ask(g, []); q.add(['zhou:archers', '2']); q.add(['zhou:archers', '2']); assert.deepEqual(q.pending.jobs, [['zhou:archers', '2']]);
  q.done(); assert.equal(await settled(a), true);
  const b = q.ask(g, [['hero', '']]); assert.notEqual(a, b); assert.equal(await settled(b), false); q.add(['x', '']); q.done(); assert.equal(await settled(b), true);
  q.add(['y', '']); assert.equal(q.pending, null, 'add() with nothing pending does nothing');
});
