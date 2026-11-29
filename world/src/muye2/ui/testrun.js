// A developer's test entry (the user, 2026-11-29: "我想直接进入最终单挑去玩"): ?boss=… starts a run a few seconds before a
// stage-final boss, with a build fit for that time, so his fight is played by hand at once. Nothing links to it; the page
// only reads the URL. The rules stage the field and the build (sim.stageBoss); such a run saves nothing (main.js).
//   ?boss=wenzhong|kongxuan|yuanhong|zhouwang   (or 闻仲 孔宣 袁洪 纣王, or 1 2 3 4)
//   &build=run|top|weak                         (run by default: a planner's build at that time)
//   &god=1                                      (the hero cannot fall; off by default: the real fight)
//   &duel=1                                     (袁洪, later 纣王: straight into his duel, the lead-in skipped by the rules'
//                                                stageBoss; without it his lead-in is played, as in a run)
//   &form=base                                  (the staged generals in their base forms, no true form)
//   &lead=N                                     (he comes N s after the start, 5 by default, a calm stretch first; 3-120)
//   &seed=…                                     (as for any run)

const BOSSES = ['wenzhong', 'kongxuan', 'yuanhong', 'zhouwang'];
const ALIAS = {闻仲: 'wenzhong', 孔宣: 'kongxuan', 袁洪: 'yuanhong', 纣王: 'zhouwang', 1: 'wenzhong', 2: 'kongxuan', 3: 'yuanhong', 4: 'zhouwang'};
export const TEST_BUILDS = ['run', 'top', 'weak'];
/** The bosses whose fight has a lead-in before his duel (his six and the last host; 纣王's guard): &duel=1 can skip it. */
export const LEAD_IN = ['yuanhong', 'zhouwang'];
/** The options stageBoss takes from a test run (only those the URL set). */
export const stageOpts = r => { const o = {}; if (r.duel) o.duel = true; if (r.form) o.form = r.form; if (r.lead) o.lead = r.lead; return Object.keys(o).length ? o : undefined; };

/** The test run a URL asks for, or null: {boss, build, god, duel, form, lead}. `params`: a URLSearchParams. */
export function testRunFrom(params) {
  const raw = (params.get('boss') || '').trim(), key = raw.toLowerCase();
  const boss = BOSSES.includes(key) ? key : ALIAS[raw] || null;
  if (!boss) return null;
  const b = (params.get('build') || '').trim().toLowerCase();
  const lead = Number(params.get('lead'));
  return {boss, build: TEST_BUILDS.includes(b) ? b : 'run', god: params.get('god') === '1', duel: params.get('duel') === '1',
    form: params.get('form') === 'base' ? 'base' : null, lead: Number.isFinite(lead) && lead > 0 ? Math.min(120, Math.max(3, lead)) : null};
}

/** Before a staged run's clock starts: wait for the art to have his scene laid and its images on the GPU (art.warmed(game),
    from the scenes), so nothing large uploads as he lands (render-spike measured +149 / +293 ms under load), and for the
    sound's graph to be built (audio.ready; false with no Web Audio). Frames keep drawing while it waits; a failed load cannot
    hang the start: after `ms` it goes on anyway. Resolves to 'warmed' (all it waited on is in), 'timeout', or 'none'
    (neither the art nor the audio had anything to wait on). */
export const PREPARE_MS = 10000;      // the longest a staged start waits: under load 10 the art came at 4.3 s (figures-key, 2026-11-29)
export function prepare(art, game, ms = PREPARE_MS, audio = null) {
  const waits = [];
  try { const p = art && typeof art.warmed === 'function' ? art.warmed(game) : null; if (p && typeof p.then === 'function') waits.push(p); } catch { /* no wait for the art */ }
  try { const p = audio && audio.ready; if (p && typeof p.then === 'function') waits.push(p); } catch { /* no wait for the sound */ }
  if (!waits.length) return Promise.resolve('none');
  const each = waits.map(p => p.then(() => 0, () => 0));      // a failed load lets the run go on
  return Promise.race([Promise.all(each).then(() => 'warmed'), new Promise(r => setTimeout(() => r('timeout'), ms))]);
}
