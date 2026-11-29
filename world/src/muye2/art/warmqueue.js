// The figures' warm-up before a staged start lets its clock go (art/index.js figsReady, folded into art.warmed): one pending record
// per game. A second ask for the same game while it is pending adds its jobs and keys to that record and gets the same promise; an
// ask for another game first resolves the pending one (marked superseded, so its caller is never stranded), then starts afresh;
// an ask after the record was done starts afresh. The art module works the record off a step a frame and calls done().
//   jobs: [[sheet key, variant]] to cut; keys: live key figures to upload. Pure: no DOM, so tests can drive it.
export function createWarmQueue(clock = () => performance.now()) {
  let cur = null;
  const addJob = (r, j) => { if (!r.jobs.some((q) => q[0] === j[0] && q[1] === j[1])) r.jobs.push(j); };
  return {
    /** the pending record, or null */
    get pending() { return cur; },
    ask(game, jobs = [], keys = []) {
      if (cur && cur.game === game) { for (const j of jobs) addJob(cur, j); for (const k of keys) if (!cur.keys.includes(k)) cur.keys.push(k); return cur.promise; }
      if (cur) { const old = cur; cur = null; old.resolve({ ms: Math.round(clock() - old.t0), superseded: true }); }
      let resolve; const promise = new Promise((r) => (resolve = r));
      cur = { game, jobs: [], keys: [...keys], resolve, promise, t0: clock(), held: (game && game.t) || 0 }; for (const j of jobs) addJob(cur, j);
      return promise;
    },
    /** a sheet found missing while the clock is held: cut it before the release */
    add(job) { if (cur) addJob(cur, job); },
    /** all of the pending record is cut and uploaded: its promise resolves */
    done() { const r = cur; cur = null; if (r) r.resolve({ ms: Math.round(clock() - r.t0) }); },
  };
}
