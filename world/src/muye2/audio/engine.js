// The sound of Muye: a Zhou court orchestra going to war, all synthesized (instruments.js renders each sound once into
// a buffer; this plays them). Same calls as the first audio.js, so main.js works unchanged, plus `event(e, hero)`: one
// entry for the sim's whole stream, which voices what the page does not and gives the page's own calls their context
// (where on the screen a cast is, which general takes his true form, that a pickup was the antidote).
//
//   cast bus   treasures, squads, generals' feats, spoils (under the budget) ─┐
//   sfx bus    pickups, the offer, the hero ──────────────────────────────────┤
//   alert bus  warnings, hurt, afflictions, arrivals (never budgeted or ducked) ┼─ pre ─ glue ─ limiter ─ out (volume, on/off)
//   moment bus true forms, evolutions, spoils, stretch calls ─────────────────┤
//   music bus  the score (ducked under great moments and under hurt) ─ trim ──┘
//   every bus sends a share to one hall (a convolution reverb): the music and the bells most.
//
// Pitch: everything pitched sits in one pentatonic collection (C D E G A). The music changes tonic and mode by stretch
// inside it, so a treasure's note, which never changes, is always in tune with whatever is playing.
//
// The treasures fire by themselves, about 70 times a second in a maxed build, so their voices go through a budget:
// at most CAST_VOICES at once, the same treasure not again within 90 ms, fainter the more there have been this second.
import {createBank} from './bank.js';
import {RATE, HELD, BREATH, keyOf} from './instruments.js';
import {createMusic} from './music.js';
import {DUELS, STRETCH_DUEL, NEXT_DUEL} from './duels.js';

const CAST_VOICES = 6, SPOIL_SOURCES = 6, VOICES = 48, MUSIC_VOICES = 64, MUSIC_GAIN = .2, DUEL_GAIN = .16, HALL_GAIN = 1.6, BLOWS_GAIN = .6, CAST_GAIN = .6, PAUSED_DB = -9;
const ELEMENTS = ['fire', 'water', 'wood', 'metal', 'earth'];
const PENT = [0, 2, 4, 7, 9];
/** The frequency of pentatonic index i, where 0 is C3 (130.81 Hz), 5 is C4, -5 is C2. */
export const pent = i => 130.8128 * Math.pow(2, (12 * Math.floor(i / 5) + PENT[((i % 5) + 5) % 5]) / 12);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DRY = {}, NO_BANK = {stats: {}, want() {}, get: () => null, room: null};      // for the throwaway instance that lists the sounds

/** `context`: an OfflineAudioContext to render into (the listening page's measurements); none in the game.
    `bank`: a bank to share between instances (the listening page makes one per render); else each makes its own. */
export function createSound({context = null, bank: shared = null} = {}) {
  const offline = !!context, bank = shared || createBank({sync: offline});
  let ctx = null, out = null, buses = null, trim = null, room = null, roomBig = null, on = true, volume = .8, music = null, paused = false;
  let dropped = 0, voices = 0, musicVoices = 0, castVoices = 0, spoilSources = 0, density = 0, densityAt = 0, kills = 0, killsAt = 0, crowdAt = -9;
  let collect = null, fakeT = 0;                       // the dry run that lists every sound the game will ask for
  let cur = null;                                       // the event being handled, for the page's own calls that follow it
  const lastCast = new Map(), live = new Map(), prepared = new Set(), duelSets = new Map(); let duelKind = null;         // live: the bosses on the field, id -> tier
  const level = () => on ? volume : 0;
  const now = () => collect ? fakeT : ctx.currentTime;
  const alive = () => !!(ctx || collect);

  /* ---------- the context and the graph, built ahead ----------
     Making the first AudioContext of a page costs about 200 ms on its thread (the browser starts its audio), and the
     graph 20 ms more, mostly the halls' convolvers. So after the page has loaded, in idle time, the graph is built in
     steps (warm): the context, then the mixer, then the halls, one task each. A gesture's ensure() only resumes it (and
     finishes any step left, if the gesture came first). An ensure() with no gesture (the staged start) does not block:
     it starts the steps, and `ready` resolves when they are done. */
  let ac = null, stepI = 0, warming = false, readyDone = null;
  const ready = new Promise(r => { readyDone = r; });
  const g = {};      // the graph's nodes between steps
  const STEPS = [
    () => {      // 1. the context (the cost is here, once)
      if (offline) { ac = context; return; }
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); if (!AC) throw new Error('no Web Audio');
      try { ac = new AC({latencyHint: 'interactive', sampleRate: RATE}); } catch { ac = new AC(); }
    },
    () => {      // 2. the mixer: out, glue, limiter, the buses and their sends, the notches, the halls' convolvers (empty)
      out = ac.createGain(); out.gain.value = level();
      // glue: a gentle compressor that holds the whole together; then a fast limiter that only stops overs
      const glue = ac.createDynamicsCompressor(); glue.threshold.value = -18; glue.knee.value = 12; glue.ratio.value = 2.5; glue.attack.value = .01; glue.release.value = .25;
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -1.5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08;
      const pre = ac.createGain(); pre.gain.value = .45;
      pre.connect(glue); glue.connect(lim); lim.connect(out); out.connect(ac.destination);
      room = ac.createConvolver(); room.normalize = false;
      const roomOut = ac.createGain(); roomOut.gain.value = 1.6; room.connect(roomOut); roomOut.connect(pre);
      // the duel's own hall, larger: only the boss themes send to it
      roomBig = ac.createConvolver(); roomBig.normalize = false;
      const bigOut = ac.createGain(); bigOut.gain.value = HALL_GAIN; roomBig.connect(bigOut); bigOut.connect(pre);
      trim = ac.createGain(); trim.gain.value = paused ? Math.pow(10, PAUSED_DB / 20) : 1; trim.connect(pre);
      const bus = (gn, send, to = pre) => { const b = ac.createGain(); b.gain.value = gn; b.connect(to); const s = ac.createGain(); s.gain.value = send; b.connect(s); s.connect(room); return b; };
      // the duel's music keeps a notch at the warning's knock (1.4 kHz) so a warning cuts through the fullest theme
      const notch = ac.createBiquadFilter(); notch.type = 'peaking'; notch.frequency.value = 1400; notch.Q.value = 1.1; notch.gain.value = -6; notch.connect(trim);
      // a boss's attacks: their own bus, with the same notch at the warning's knock, and a short dip under each warning
      const notchB = ac.createBiquadFilter(); notchB.type = 'peaking'; notchB.frequency.value = 1400; notchB.Q.value = 1.1; notchB.gain.value = -8; notchB.connect(pre);
      g.buses = {cast: bus(CAST_GAIN, .18), sfx: bus(.8, .12), alert: bus(1.4, .06), music: bus(MUSIC_GAIN, .35, trim), moment: bus(.6, .3), duel: bus(DUEL_GAIN, .08, notch), blows: bus(BLOWS_GAIN, .22, notchB)};
      { const sd = ac.createGain(); sd.gain.value = .35; g.buses.duel.connect(sd); sd.connect(roomBig); } g.buses.duelHall = bigOut;
    },
    () => {      // 3. the halls' impulse responses (from the bank's worker; if they have not come yet, they go in when they do)
      const ir = ([L, R]) => { const b = ac.createBuffer(2, L.length, RATE); b.copyToChannel(L, 0); b.copyToChannel(R, 1); return b; };
      const hallIn = () => { if (!room.buffer && bank.room) room.buffer = ir(bank.room); if (!roomBig.buffer && bank.roomBig && bank.roomBig.length) roomBig.buffer = ir(bank.roomBig); };
      if (bank.room) hallIn(); else bank.onReady = () => hallIn();
    },
  ];
  const USABLE = 2;      // after the context and the mixer the graph can play; the halls (step 3) join when they come
  function step() {
    if (stepI >= STEPS.length) return;
    try { STEPS[stepI++](); } catch { stepI = STEPS.length; warming = false; readyDone(false); return; }      // no Web Audio: the game goes on silent
    if (stepI === USABLE && !ctx) {      // usable: the engine may play
      ctx = ac; buses = g.buses;
      if (wanted) { const w = wanted; wanted = null; music.play(w.cue); if (w.boss) music.boss(w.boss); }
      readyDone(true);
    }
    if (stepI === STEPS.length) warming = false;
  }
  /** The next step in idle time, but never later than STEP_MS: a page whose frames are all busy (a staged start warming
      its art) still gets its sound ready. Whichever comes first runs it, once. */
  const STEP_MS = 300;
  const idle = f => { let done = false; const once = () => { if (!done) { done = true; f(); } }; if (typeof requestIdleCallback === 'function') requestIdleCallback(once, {timeout: STEP_MS - 50}); setTimeout(once, STEP_MS); };
  /** Builds the graph ahead, one step per idle task. Safe to call more than once. */
  function warm() {
    if (warming || offline || stepI >= STEPS.length) return ready; warming = true;
    const next = () => { if (!warming) return; step(); if (warming && stepI < STEPS.length) idle(next); };
    idle(next); return ready;
  }
  const gestureNow = () => typeof navigator !== 'undefined' && navigator.userActivation ? navigator.userActivation.isActive : true;
  function ensure() {
    if (!ctx || stepI < STEPS.length) {
      if (offline || gestureNow()) { while (stepI < STEPS.length) step(); }      // a gesture: finish here (it can resume the context only if it exists)
      else if (!ctx) { warm(); return false; }      // no gesture (a staged start): build in steps; ready says when
      if (!ctx) return false;
    }
    if (ctx.state === 'suspended' && ctx.resume && !offline) ctx.resume();
    return true;
  }
  let wanted = null;      // a cue asked for before the first gesture made the context: it starts on ensure()

  /** Plays a rendered sound. `at` seconds from now (or `when`, absolute), `rate` its playback rate, `gain` linear,
      `pan` -1..1, `bus` the bus name, `kind` 'cast' | 'spoil' for the budgets. Returns the source, or null if dropped. */
  function play(name, arg, {gain = .5, rate = 1, at = 0, when = null, pan = 0, bus = 'sfx', kind = '', len = null, bend = 0} = {}) {
    let rel = .08;
    if (BREATH.has(name) && Array.isArray(arg)) {      // a breath held for `d` s: one of the HELD lengths, cut to d
      const d = arg[1], D = HELD.find(x => x >= d - .02) ?? HELD[HELD.length - 1];
      if (D - d > .05) { len = len ?? d; rel = .3; }
      arg = name === 'horn' ? [arg[0], D, (arg[2] ?? 1) < .9 ? .8 : 1] : [arg[0], D];
    }
    if (collect) { collect.push([name, arg]); return null; }
    const mus = bus === 'music' || bus === 'duel';
    if (!ctx || !on) return null;
    if (mus ? musicVoices >= MUSIC_VOICES : voices >= VOICES) { if (mus) dropped++; return null; }
    const b = bank.get(ctx, name, arg); if (!b) return null;
    const t = when ?? now() + at, src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = b; src.playbackRate.value = rate;
    if (bend) { src.playbackRate.setValueAtTime(rate, t); src.playbackRate.exponentialRampToValueAtTime(rate * Math.pow(2, bend / 12), t + Math.min(1.5, b.duration * .8)); }
    g.gain.value = gain;
    let node = g;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); node = p; }
    src.connect(g); node.connect(buses[bus] || buses.sfx);
    if (mus) musicVoices++; else voices++; if (kind === 'cast') castVoices++; if (kind === 'spoil') spoilSources++;
    src.onended = () => { if (mus) musicVoices--; else voices--; if (kind === 'cast') castVoices--; if (kind === 'spoil') spoilSources--; node.disconnect(); if (node !== g) g.disconnect(); };
    src.start(t); if (len) { g.gain.setValueAtTime(gain, t + len); g.gain.exponentialRampToValueAtTime(.0005, t + len + rel); src.stop(t + len + rel + .02); }
    return src;
  }
  /** Turns a bus down by `db` for `hold` seconds, then back over `back`: the music under great moments and hurt, the casts under hurt. */
  function duckBus(name, base, db, hold, back) {
    if (!ctx) return; const g = buses[name].gain, t = now(), low = base * Math.pow(10, -db / 20);
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(low, t + .04); g.setValueAtTime(low, t + hold); g.linearRampToValueAtTime(base, t + hold + back);
  }
  const duck = (db = 6, hold = .5, back = .6) => { duckBus('music', MUSIC_GAIN, db, hold, back); duckBus('duel', DUEL_GAIN, db, hold, back); };
  /** Under a warning the duel's theme steps back a moment (the field's music is quiet enough not to need it). */
  const duckDuel = (db, hold, back) => { if (music && music.duelState) { duckBus('duel', DUEL_GAIN, db, hold, back); duckBus('duelHall', HALL_GAIN, db, hold, back); } };      // the hall's tail too: it is most of the wash
  const duckCasts = (db, hold, back) => duckBus('cast', CAST_GAIN, db, hold, back);
  const vary = (v, by = .04) => v * (1 + (Math.random() - .5) * 2 * by);
  // a pitch of its own for every treasure: its id picks one of eight notes of the collection, C4 to E5
  const degree = id => { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0; return Math.abs(h) % 8; };
  /** The page's call that follows an event takes that event's context, once. */
  const takeCur = test => { if (cur && !cur.used && test(cur.e)) { cur.used = true; return cur; } return null; };

  /** The five elements' voices. k: strength after the budget's ducking; d: the note (index from C4); big: evolved or true form. */
  const VOICE = {
    // fire: a roar of air rising, embers in it, a small bell on its note
    fire(k, d, big, o) { play(big ? 'fireBig' : 'fire', undefined, {gain: .3 * k, rate: vary(1, .06), ...o}); play('bell', pent(5 + d) * 2, {gain: .07 * k, at: .03, ...o}); },
    // water: a drop, and a 瑟 string plucked on its note
    water(k, d, big, o) { play('drop', pent(5 + d), {gain: .22 * k, ...o}); play('se', pent(5 + d), {gain: .26 * k, at: .01, ...o}); if (big) play('se', pent(10 + d), {gain: .16 * k, at: .09, ...o}); },
    // wood: the 柷 box, a dry knock tuned to its note, twice when evolved
    wood(k, d, big, o) { play('wood', pent(5 + d), {gain: .4 * k, ...o}); if (big) play('wood', pent(7 + d), {gain: .28 * k, at: .075, ...o}); },
    // metal: a bell of the 编钟 on its note
    metal(k, d, big, o) { play('bell', pent(10 + d), {gain: .22 * k, ...o}); if (big) play('bell', pent(5 + d), {gain: .18 * k, at: .02, ...o}); },
    // earth: a stone chime low on its note, over a thud
    earth(k, d, big, o) { play('chime', pent(d), {gain: .3 * k, ...o}); play('drumSoft', 70, {gain: .3 * k, ...o}); if (big) play('rumble', undefined, {gain: .2 * k, ...o}); },
  };
  const voice = el => VOICE[el] || VOICE.earth;
  const castOpts = {bus: 'cast', kind: 'cast'};

  /* ---------- the spoils: each its own working ---------- */
  const SPOIL = {
    qingyunSword: (k, o) => { play('shing', undefined, {gain: .3 * k, ...o}); play('wind', undefined, {gain: .2 * k, rate: 1.4, ...o}); },                 // a black wind of blades
    hunyuanUmbrella: (k, o) => { play('wood', pent(2), {gain: .2 * k, ...o}); play('harm', pent(12), {gain: .14 * k, ...o}); },                             // a shot swallowed; light returned
    jadePipa: (k, o) => { [0, 2, 4, 7].forEach((d, i) => play('se', pent(7 + d), {gain: .2 * k, at: i * .035, ...o})); play('fire', undefined, {gain: .2 * k, at: .1, ...o}); },   // the lute strummed: wind and fire
    marten: (k, o) => { play('tear', undefined, {gain: .22 * k, rate: 1.6, ...o}); play('wood', pent(14), {gain: .16 * k, ...o}); },                         // a quick bite
    callName: (k, o) => { play('horn', [pent(2), .35, .8], {gain: .18 * k, ...o}); play('drum', 80, {gain: .2 * k, at: .3, ...o}); },                       // his name called; he falls
    goldWhips: (k, o) => { play('shing', undefined, {gain: .3 * k, rate: .7, ...o}); play('bell', pent(8), {gain: .25 * k, at: .05, ...o}); play('bell', pent(10), {gain: .2 * k, at: .14, ...o}); },
    bloodBlade: (k, o) => { play('shing', undefined, {gain: .3 * k, rate: .85, ...o}); play('tear', undefined, {gain: .18 * k, at: .05, ...o}); },
    yellowBreath: (k, o) => { play('wind', undefined, {gain: .18 * k, rate: .7, ...o}); play('chime', pent(-1), {gain: .2 * k, ...o}); },
    plague: (k, o) => { play('wind', undefined, {gain: .2 * k, rate: .55, ...o}); play('harm', pent(6), {gain: .12 * k, bend: -1, ...o}); },
    goldenCrown: (k, o) => { [0, 1, 2, 3, 4].forEach((d, i) => play('chime', pent(12 + d), {gain: .12 * k, at: i * .03, ...o})); play('bell', pent(10), {gain: .2 * k, ...o}); },
    boneBanner: (k, o) => { play('zheng', 300, {gain: .18 * k, rate: .7, ...o}); play('wind', undefined, {gain: .18 * k, rate: .5, ...o}); },
    earthTravel: (k, o) => { play('rumble', undefined, {gain: .45 * k, ...o}); play('drum', 55, {gain: .4 * k, ...o}); },
    fiveLights: (k, o) => { [0, 1, 2, 3, 4].forEach((d, i) => play('bell', pent(8 + d), {gain: .14 * k, at: i * .05, ...o})); play('whoosh', undefined, {gain: .2 * k, ...o}); },
    changeForm: (k, o) => { play('chime', pent(0), {gain: .35 * k, ...o}); play('drum', 52, {gain: .35 * k, ...o}); },                                         // turned to stone
  };

  /** A true form, the great image: the ground gives (a deep drum and the lowest bell), a run of stone chimes climbs, the
      bells answer as a chord, horns hold under it, and the element's voice crowns it. The music bows out for 1.6 s. */
  function trueFormDefault(element) {
    duck(9, 1.6, 1.4);
    play('drum', 52, {gain: .6, bus: 'moment'}); play('drum', 52, {gain: .45, at: .32, bus: 'moment'}); play('rumble', undefined, {gain: .35, bus: 'moment'});
    play('bellDark', pent(-5), {gain: .45, at: .02, bus: 'moment'});
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((d, i) => play('chime', pent(8 + d), {gain: .1 + i * .01, at: .1 + i * .045, bus: 'moment'}));
    [[0, .5], [3, .55], [5, .6], [7, .65], [10, .7]].forEach(([d, at]) => play('bell', pent(d), {gain: .22, at, bus: 'moment'}));
    play('horn', [pent(-5), 1.6, 1], {gain: .3, at: .45, bus: 'moment'}); play('horn', [pent(-2), 1.4, .9], {gain: .22, at: .5, bus: 'moment'});
    voice(element)(1.3, 5, true, {bus: 'moment', at: .5});
  }
  /** A general's own true form, where one is written: FEATS[general](element) plays instead of the common one. */
  const FEATS = {
    /** 杨戬, 天眼照妖: the ground gives as in every true form, then his third eye opens: a harmonic rising out of silence,
        the bells fanning upward like the light from his brow, a held low bell under them, the horn last. */
    yangjian(element) {
      duck(9, 1.8, 1.4);
      play('drum', 52, {gain: .55, bus: 'moment'}); play('bellDark', pent(-5), {gain: .42, at: .02, bus: 'moment'}); play('rumble', undefined, {gain: .3, bus: 'moment'});
      play('harm', pent(12), {gain: .3, at: .35, bus: 'moment', bend: 2}); play('harm', pent(14), {gain: .2, at: .5, bus: 'moment', bend: 2});
      [5, 7, 8, 10, 12, 13, 15].forEach((d, i) => play('bell', pent(d), {gain: .14 + i * .012, at: .55 + i * .07, bus: 'moment'}));
      play('horn', [pent(-5), 1.6, 1], {gain: .28, at: .9, bus: 'moment'}); play('horn', [pent(-2), 1.4, .9], {gain: .2, at: .95, bus: 'moment'});
      voice(element)(1.1, 5, true, {bus: 'moment', at: 1});
    },
  };
  /** 天眼's gaze each time it opens (every 5 s): a rising harmonic, a soft bell, a breath of light. Under the cast budget. */
  const gaze = (k, o) => { play('harm', pent(12), {gain: .2 * k, bend: 2, ...o}); play('bell', pent(13), {gain: .12 * k, at: .05, ...o}); play('whoosh', undefined, {gain: .1 * k, rate: .6, ...o}); };

  /** 闻仲's attacks, voiced as they land (the warning has already knocked). Each is short and placed in stereo; the
      repeated ones are rate-limited so a sweep of lanes or a storm of nine strikes is a pattern, not a wall. */
  const blowAt = new Map(), riders = []; let fiveBand = 0, hillK = 0, staffK = 0;
  const once = (key, gap) => { const t = now(), last = blowAt.get(key) ?? -9; if (t - last < gap) return false; blowAt.set(key, t); return true; };
  const BLOWS_WZ = {
    // 雷部: the rows land in two waves (two claps); the last storm's nine strikes crack one after another
    thunderRows: pan => { if (once('rows', .25)) { play('clap', undefined, {bus: 'blows', gain: .55, pan: pan * .5}); duckDuel(4, .5, .8); } },
    thunderStorm: pan => { if (once('storm', .12)) play('clap', undefined, {bus: 'blows', gain: .38, rate: vary(1, .12), pan}); },
    // 雌雄鞭: each whip falls where its ring was
    pairedWhips: pan => { if (once('whip', .07)) play('whip', undefined, {bus: 'blows', gain: .85, rate: vary(1, .06), pan}); },
    threeWhips: pan => { if (once('whip', .07)) play('whip', undefined, {bus: 'blows', gain: .85, rate: vary(1, .06), pan}); },
    goldWall: (pan, e) => { if (e.shape === 'wall' || e.shape === 'ring') { play('bellDark', pent(1), {bus: 'blows', gain: .3, pan}); play('rumble', undefined, {bus: 'blows', gain: .2, pan}); } else if (once('wallSlam', .3)) { play('whip', undefined, {bus: 'blows', gain: .5, rate: .8, pan}); play('drum', 52, {bus: 'blows', gain: .45, pan}); } },
    // 墨麒麟: the charge down the lane, and back
    // (墨麒麟's charge is voiced from its warning: see CHARGES)
    // his four generals ride across, one after another, each with his own weapon
    fourGenerals: pan => {
      const who = riders.shift() || '';
      play('gallop', undefined, {bus: 'blows', gain: .28, rate: 1.15, pan, len: .5});
      if (who === 'dengzhong') { play('whoosh', undefined, {bus: 'blows', gain: .25, rate: .7, pan}); play('clash', 900, {bus: 'blows', gain: .3, at: .08, pan}); }          // the axe cleaves
      else if (who === 'xinhuan') { play('wind', undefined, {bus: 'blows', gain: .3, rate: 1.6, pan}); play('whoosh', undefined, {bus: 'blows', gain: .2, rate: 1.4, at: .1, pan}); }      // wings
      else if (who === 'zhangjie') { play('shing', undefined, {bus: 'blows', gain: .3, pan}); play('wood', 300, {bus: 'blows', gain: .2, at: .05, pan}); }           // the spear's thrust
      else { play('wind', undefined, {bus: 'blows', gain: .25, rate: .8, pan}); play('drum', 80, {bus: 'blows', gain: .3, pan}); }                                  // 陶荣's banner
    },
    // 绝龙岭: fire columns rise band by band
    dragonPillars: pan => { if (once('pillar', .2)) play('pillar', undefined, {bus: 'blows', gain: .42, rate: vary(1, .05), pan}); },
    // his third eye's light, lane by lane
    thirdEye: pan => { if (once('eye', .2)) { play('harm', pent(13), {bus: 'blows', gain: .12, pan}); play('shing', undefined, {bus: 'blows', gain: .1, rate: .7, pan}); } },
  };
  /** 孔宣's lights and his true form, voiced as they land. Each light its own sound; the fan's five lanes climb the
      five-lights motif of his theme (D E G A B). */
  const mf = m => 440 * Math.pow(2, (m - 69) / 12), FAN5 = [74, 76, 79, 81, 83];      // below the warning's knock: chimes up at 1.2–2 kHz masked it
  const BLOWS_KX = {
    // the great blade on the red horse: a gallop down the lane, the blade's arc at its end
    // (the great blade's charge is voiced from its warning: see CHARGES)
    // the five lights roll out in banded rings: five chimes climbing over a low rush
    // the first band: five chimes climbing over a low rush; each later band of the same cast: one chime, a step higher
    fiveLights: pan => {
      const t = now(), fresh = t - (blowAt.get('kxFiveCast') ?? -9) > 2; blowAt.set('kxFiveCast', t);
      if (fresh) { fiveBand = 0; FAN5.forEach((m, i) => play('chime', mf(m), {bus: 'blows', gain: .13, at: i * .06, pan})); play('whoosh', undefined, {bus: 'blows', gain: .2, rate: .6, pan}); }
      else if (once('kxFive', .15)) play('chime', mf(FAN5[Math.min(4, ++fiveBand)]), {bus: 'blows', gain: .12, pan});
    },
    // the red light swallows: a low bronze bending down under a drawn-in breath (each shot it takes: see 'taken')
    redSwallow: pan => { if (once('kxRed', .5)) { play('bellDark', pent(-3), {bus: 'blows', gain: .32, pan, bend: -3}); play('whoosh', undefined, {bus: 'blows', gain: .22, rate: .4, pan}); } },
    // the yellow light brushes down: a broad, heavy stroke from above
    yellowSeize: pan => { if (once('kxYellow', .4)) { play('wind', undefined, {bus: 'blows', gain: .35, rate: .6, pan}); play('drum', 52, {bus: 'blows', gain: .42, pan}); play('harm', mf(79), {bus: 'blows', gain: .14, pan}); } },
    // the white light sweeps the army aside: a bright sweep and the ground shaking under the thrown
    whiteBrush: pan => { if (once('kxWhite', .4)) { play('shing', undefined, {bus: 'blows', gain: .32, rate: .6, pan}); play('wind', undefined, {bus: 'blows', gain: .25, rate: 1.2, pan}); play('rumble', undefined, {bus: 'blows', gain: .25, pan}); } },
    // one light swept at the hero
    lightSweep: pan => { if (once('kxBeam', .3)) { play('harm', mf(83), {bus: 'blows', gain: .18, pan, bend: -2}); play('shing', undefined, {bus: 'blows', gain: .2, rate: .8, pan}); } },
    // the peacock's tail: five lanes, each a step up the motif
    tailFan: (pan, e) => { if (once('kxFan' + (e.order ?? 0), .3)) { play('chime', mf(FAN5[Math.min(4, e.order ?? 0)]), {bus: 'blows', gain: .2, pan}); play('whoosh', undefined, {bus: 'blows', gain: .14, rate: 1.1, pan}); } },
    // a rain of feathers: thin blades falling, one after another
    // a rain of feathers (all land at once): a flurry of four thin blades across the field
    featherRain: () => { if (once('kxFeather', .5)) [[0, -.6], [.07, .4], [.15, -.2], [.24, .7]].forEach(([at, p]) => play('shing', undefined, {bus: 'blows', gain: .22, rate: vary(1.4, .1), at, pan: p})); },
    // the wings beat, and beat again: a great push of air with a thud in it
    wingBeat: pan => { if (once('kxWing', .3)) { play('wind', undefined, {bus: 'blows', gain: .4, rate: .5, pan}); play('whoosh', undefined, {bus: 'blows', gain: .3, rate: .4, pan}); play('drumSoft', 70, {bus: 'blows', gain: .35, pan}); } },
    wingBeatBack: pan => { if (once('kxWing', .3)) { play('wind', undefined, {bus: 'blows', gain: .4, rate: .55, pan}); play('whoosh', undefined, {bus: 'blows', gain: .3, rate: .45, pan}); play('drumSoft', 70, {bus: 'blows', gain: .35, pan}); } },
  };
  /** A boss's charge down a lane sends no event when it starts, only its warning, which gives the wind-up (`time`):
      the charge is voiced from the warning, that long ahead. */
  const CHARGES = {
    qilinRush: (pan, at) => { if (once('qilin', .5)) play('gallop', undefined, {bus: 'blows', gain: .8, pan, at}); },
    qilinReturn: (pan, at) => { if (once('qilin', .5)) play('gallop', undefined, {bus: 'blows', gain: .8, rate: 1.05, pan, at}); },
    // 袁洪's iron staff on the white horse: the gallop, then the long bar's blow at the charge's end
    ironStaff: (pan, at) => { if (once('yhStaff', .5)) { play('gallop', undefined, {bus: 'blows', gain: .6, rate: .95, pan, at}); play('whoosh', undefined, {bus: 'blows', gain: .28, rate: .45, at: at + .45, pan}); play('clash', 480, {bus: 'blows', gain: .34, at: at + .55, pan}); play('drum', 52, {bus: 'blows', gain: .4, at: at + .55, pan}); } },
    greatBlade: (pan, at) => { if (once('kxBlade', .5)) { play('gallop', undefined, {bus: 'blows', gain: .6, rate: 1.1, pan, at}); play('shing', undefined, {bus: 'blows', gain: .3, rate: .55, at: at + .5, pan}); play('clash', 700, {bus: 'blows', gain: .3, at: at + .55, pan}); } },
  };
  /** 八九玄功's shadow apes: he and two shadows strike the same way at once, three lanes that all hurt. Each warning is
      voiced at its strike, placed where it comes from, at its own pitch (him lowest), so three read as three. */
  let apeN = 0, apeAt = -9;
  const apeStrike = (e, hero) => {
    const t = now(); if (t - apeAt > .4) apeN = 0; apeAt = t; const k = apeN++; if (k > 2) return;
    const x = e.who === 'ape' && e.fromX != null ? e.fromX : e.x, pan = hero && x != null ? clamp((x - hero.x) / 420, -1, 1) * .7 : 0;
    const at = Math.max(0, e.time || 0), body = e.who !== 'ape', f = body ? 160 : [260, 330][k % 2];
    play('tramp', undefined, {bus: 'blows', gain: body ? .3 : .22, rate: body ? 1 : 1.25, pan, at: Math.max(0, at - .25)});
    play('whoosh', undefined, {bus: 'blows', gain: .22, rate: body ? .55 : .8, pan, at});
    play('wood', f, {bus: 'blows', gain: body ? .32 : .26, pan, at: at + .05});
    if (body) play('clash', 480, {bus: 'blows', gain: .26, pan, at: at + .08});
  };
  const CHARGE_OF = {qilinRush: 'wenzhong', qilinReturn: 'wenzhong', greatBlade: 'kongxuan', ironStaff: 'yuanhong'};
  /** 袁洪's attacks (duel-events.md, final and tuned). In his theme's mode, E Phrygian: the half-step E–F is in his white air too. */
  const BLOWS_YH = {
    // the staff swept round him: iron through the air, round and back, and the ring's blow
    staffRing: pan => { if (once('yhRing', .4)) { play('whoosh', undefined, {bus: 'blows', gain: .26, rate: .55, pan: -.5}); play('whoosh', undefined, {bus: 'blows', gain: .26, rate: .6, at: .12, pan: .5}); play('clash', 600, {bus: 'blows', gain: .3, at: .2, pan}); play('drum', 70, {bus: 'blows', gain: .35, at: .2, pan}); } },
    // he becomes white air (随刀化一道白气): lane by lane, a breath of white wind, each a step up the mode
    // white air rolls across the arena in rows, two beats (order 0, then 1): one strike per beat, E then F, his half-step
    // (a land carries no order: the second beat is the strike within 1.6 s of the first)
    whiteQi: pan => { if (!once('yhQi', .4)) return; const t = now(), o = t - (blowAt.get('yhQiBeat') ?? -9) < 1.6 ? 1 : 0; blowAt.set('yhQiBeat', o ? -9 : t);
      play('wind', undefined, {bus: 'blows', gain: .3, rate: 1.1, pan: pan * .5}); play('whoosh', undefined, {bus: 'blows', gain: .22, rate: .5, pan: pan * .5}); play('harm', mf(o ? 65 : 64), {bus: 'blows', gain: .14}); },
    // the staff falls twice while he charges (two circles, order 0 and 1): two iron blows
    // (the two circles land together: both blows, at most two a cast)
    staffBlows: pan => { const t = now(); if (t - (blowAt.get('yhBlowCast') ?? -9) > .5) staffK = 0; blowAt.set('yhBlowCast', t); if (staffK++ >= 2) return;
      play('clash', 480, {bus: 'blows', gain: .3, pan}); play('drum', 70, {bus: 'blows', gain: .36, pan}); play('whoosh', undefined, {bus: 'blows', gain: .14, rate: .45, pan}); },
    // he is gone on a clear wind, and five blows fall round the hero: one flurry of five
    clearWind: () => { if (once('yhWind', .6)) [[0, -.6], [.08, .6], [.17, -.2], [.25, .3], [.34, 0]].forEach(([at, p], i) => { play('drum', 80, {bus: 'blows', gain: .32 - i * .02, at, pan: p}); play('whoosh', undefined, {bus: 'blows', gain: .12, rate: 1.3, at, pan: p}); }); },
    // 思山即山: a painted mountain rises where the circle lands (its lasting ground hurts but has no sound of its own)
    // (four circles land in one step: four mountains rise one after another, each a little higher)
    mountainsRise: pan => {
      const t = now(); if (t - (blowAt.get('yhHillCast') ?? -9) > 1) hillK = 0; blowAt.set('yhHillCast', t); const k = hillK++; if (k > 3) return;
      const at = k * .16; play('rumble', undefined, {bus: 'blows', gain: .28, rate: .8 + k * .08, pan, at}); play('drum', 52, {bus: 'blows', gain: .34, pan, at}); play('harm', mf([52, 55, 57, 59][k]), {bus: 'blows', gain: .11, pan, at});
    },
    // 思水即水: painted rivers rush across the arena (two waves, as the rows land)
    riversRun: pan => { if (once('yhRiver', .25)) { play('whoosh', undefined, {bus: 'blows', gain: .3, rate: .45, pan}); [220, 185, 150].forEach((f, i) => play('drop', f, {bus: 'blows', gain: .16, at: .05 + i * .07, pan})); play('wind', undefined, {bus: 'blows', gain: .2, rate: .7, pan}); } },
  };
  /** 纣王's attacks (duel-events.md, 纣王 FINAL). His blade and whip are bronze and iron, low; his foxes come on a demon
      wind, each with her own blade; the souls of the 虿盆 are thin and cold; in the tower his yang breath climbs A minor. */
  const SNOW = [83, 81, 79, 77, 76, 74, 72], foxWho = [], FOXES = ['daji', 'ximei', 'wanggui'];      // snow falls down G Mixolydian, B to C
  const BLOWS_ZW = {
    // 金背刀「刀擺似飛龍」: a heavy arc and the gold back's ring
    goldBlade: pan => { if (once('zwBlade', .4)) { play('whoosh', undefined, {bus: 'blows', gain: .3, rate: .45, pan}); play('shing', undefined, {bus: 'blows', gain: .2, rate: .5, at: .06, pan}); play('clash', 560, {bus: 'blows', gain: .32, at: .1, pan}); play('drum', 52, {bus: 'blows', gain: .38, at: .1, pan}); } },
    // 「喝聲：『著！』」: a shout, two low brass blasts on the great drum
    unhorsingShout: pan => { if (once('zwShout', .6)) { play('horn', [mf(43), .3, 1.4], {bus: 'blows', gain: .2, pan}); play('horn', [mf(50), .3, 1.3], {bus: 'blows', gain: .14, pan}); play('drum', 52, {bus: 'blows', gain: .4, pan}); play('rumble', undefined, {bus: 'blows', gain: .16, pan}); } },
    // 竹節鋼鞭: each of the two whips falls with its joints knocking
    bambooWhip: pan => { if (once('zwWhip', .07)) { play('whip', undefined, {bus: 'blows', gain: .7, rate: .8, pan}); play('wood', 380, {bus: 'blows', gain: .2, at: .03, pan}); play('wood', 300, {bus: 'blows', gain: .16, at: .07, pan}); } },
    // 托梁換柱: a palace beam brought down (the pillar it leaves stands silent)
    pillar: pan => { if (once('zwBeam', .4)) { play('wood', 110, {bus: 'blows', gain: .42, pan}); play('drumMass', 40, {bus: 'blows', gain: .45, pan}); play('rumble', undefined, {bus: 'blows', gain: .28, pan}); play('clash', 300, {bus: 'blows', gain: .18, at: .05, pan}); } },
    // 摘星楼一摔: the thrown guard comes down (his flight is voiced from the warning: see zwThrow)
    towerThrow: pan => { if (once('zwThrown', .4)) { play('drum', 52, {bus: 'blows', gain: .45, pan}); play('tramp', undefined, {bus: 'blows', gain: .3, rate: .8, pan}); play('clash', 900, {bus: 'blows', gain: .18, at: .02, pan}); play('rumble', undefined, {bus: 'blows', gain: .2, pan}); } },
    // his foxes ride their lanes on the demon wind, each with the weapon in her painting (her kind from the lane's warning),
    // placed at her own lane: 妲己 one sword; 胡喜媚 her feather fan's stroke; 王贵人, the 玉石琵琶精, one plucked string,
    // B5, sharp and cold: the one pitched sound among his blows
    foxBlades: (pan, e) => { const o = e.order ?? 0; if (!once('zwFox' + o, .3)) return; const who = foxWho[o];
      play('wind', undefined, {bus: 'blows', gain: .26, rate: 1.5, pan});
      if (who === 'ximei') { play('whoosh', undefined, {bus: 'blows', gain: .26, rate: .9, pan}); play('paper', undefined, {bus: 'blows', gain: .2, rate: .8, at: .04, pan}); }
      else if (who === 'wanggui') { play('se', mf(83), {bus: 'blows', gain: .24, pan}); play('harm', mf(95), {bus: 'blows', gain: .05, pan}); }
      else play('shing', undefined, {bus: 'blows', gain: .24, rate: 1.25, pan}); },
    // 日月龍鳳旗: the banners sweep across in two ranks: a flap and a drum, the second rank a fourth up
    dragonBanners: (pan, e) => { if (once('zwBanner' + (e.order ?? 0), .3)) { play('wind', undefined, {bus: 'blows', gain: .3, rate: .7, pan}); play('drum', 70, {bus: 'blows', gain: .34, pan}); play('harm', mf(e.order ? 67 : 62), {bus: 'blows', gain: .1, pan}); } },
    // 「如雪片」: seven lanes of blade-light, each a step lower, like snow coming down
    snowBlades: (pan, e) => { const o = Math.min(6, e.order ?? 0); if (once('zwSnow' + o, .3)) { play('chime', mf(SNOW[o]), {bus: 'blows', gain: .16, pan}); play('shing', undefined, {bus: 'blows', gain: .16, rate: 1.5, pan}); } },
    // he cuts outward through the ring of riders: hooves and a blade on each band, each band a little higher
    ringOfRiders: (pan, e) => { const o = Math.min(3, e.order ?? 0); if (once('zwRing' + o, .3)) { play('gallop', undefined, {bus: 'blows', gain: .36, rate: 1.1, pan, len: .4}); play('clash', [500, 600, 700, 800][o], {bus: 'blows', gain: .42, pan}); } },
    // a wronged soul rises at the arena's edge (each 0.15 s after the last): thin and cold
    wrongedSouls: pan => { if (once('zwSoul', .1)) play('soul', undefined, {bus: 'blows', gain: .1, rate: vary(1, .08), pan}); },
    // 陽氣沖出: band after band of yang light, climbing A C E A; the first on a low bronze
    yangQi: (pan, e) => { const o = Math.min(3, e.order ?? 0); if (!once('zwYang' + o, .3)) return; if (!o) { play('bellDark', mf(45), {bus: 'blows', gain: .2, pan}); play('drumMass', 40, {bus: 'blows', gain: .28, pan}); }
      play('harm', mf([57, 60, 64, 69][o]), {bus: 'blows', gain: .08, pan, bend: 1}); play('whoosh', undefined, {bus: 'blows', gain: .12, rate: .5, pan}); },
    // the tower burning: rows of fire, burning beams and embers
    towerFire: pan => { if (once('zwFire', .3)) { play('fireBig', undefined, {bus: 'blows', gain: .28, pan}); play('tear', undefined, {bus: 'blows', gain: .14, rate: .7, pan}); play('drum', 60, {bus: 'blows', gain: .34, pan}); } },
  };
  /** 纣王's warnings that are voiced from the warning itself: 一刀抵三 (a guard: no land, the three weapons ring off his
      blade as it closes) and the guard he hurls (seized and flung in an arc from where he stands, landing at `time`). */
  const zwWarn = (e, hero) => {
    const at = Math.max(0, e.time || 0);
    if (e.kind === 'holdThree') { if (once('zwHold', 1)) [[700, 0], [900, .12], [1150, .24]].forEach(([f, d]) => play('clash', f, {bus: 'blows', gain: .5, at: at + d})); return; }
    if (e.kind === 'towerThrow') { if (!once('zwThrow', .5)) return; const x = e.fromX ?? e.x, pan = hero && x != null ? clamp((x - hero.x) / 420, -1, 1) * .7 : 0;
      play('groan', undefined, {bus: 'blows', gain: .14, rate: 1.4, pan, at: Math.max(0, at - .9)}); play('whoosh', undefined, {bus: 'blows', gain: .26, rate: .55, pan, at: Math.max(0, at - .5)}); return; }
    if (e.kind === 'foxBlades') foxWho[e.order ?? 0] = e.who;
  };
  /** A soul clings to him (he slows): a soul sinking and a low bending tone. A soul scattered by his yang breath: a flick of light. */
  const soulCling = pan => { if (once('zwCling', .3)) { play('soul', undefined, {bus: 'blows', gain: .2, rate: .7, pan}); play('harm', mf(52), {bus: 'blows', gain: .12, pan, bend: -3}); play('drumSoft', 70, {bus: 'blows', gain: .2, pan}); } };
  const soulGone = pan => { if (once('zwGone', .08)) { play('harm', mf(76), {bus: 'blows', gain: .1, pan, bend: 3}); play('whoosh', undefined, {bus: 'blows', gain: .1, rate: 1.6, pan}); } };
  /** A soul's cold, every 0.5 s while the hero stands in it: a thin falling tone, no duck (like a hill's burn). */
  const soulSting = () => { if (once('soulSting', .45)) { play('harm', mf(76), {gain: .14, bus: 'alert', bend: -4}); play('drumSoft', 70, {gain: .18, bus: 'alert'}); } };
  /** Whose attacks are whose: each duel's memory set carries only its own boss's. */
  const BLOWS_BY = {wenzhong: BLOWS_WZ, kongxuan: BLOWS_KX, yuanhong: BLOWS_YH, zhouwang: BLOWS_ZW}, BLOWS = Object.assign({}, ...Object.values(BLOWS_BY));
  /** A shot swallowed (孔宣's red light, or 混元伞): a small dark gulp, at most eight a second. */
  const gulp = pan => { if (once('gulp', .12)) { play('drop', 180, {bus: 'blows', gain: .2, rate: vary(1, .1), pan}); play('thup', undefined, {gain: .1, rate: .6, pan}); } };

  let streak = 0, streakAt = -9, pickAt = -9, killAt = -9, warnAt = -9, trampleAt = -9, blockAt = -9, namedAt = -9, wardAt = -9, sortieAt = -9, stride = 0;
  let downBig = new Set(), stretchNo = 0;
  const bossTier = () => { let best = null; const rank = {small: 1, big: 2, final: 3}; for (const t of live.values()) if (!best || rank[t] > rank[best]) best = t; return best; };
  const setBoss = () => { if (!music) return; const t = bossTier(); if (ctx) music.boss(t); else if (wanted) wanted.boss = t; };
  const cue = name => { if (!music) return; if (ctx) music.play(name); else wanted = {cue: name, boss: null}; };

  const api = {
    ensure,
    /** Builds the context and graph ahead (in idle time); the page may call it, it is also started after load. */
    warm,
    /** Resolves (true; false if there is no Web Audio) when the graph is built: a staged start may wait on it. */
    get ready() { return ready; },
    get ctx() { return ctx; }, get buses() { return buses; }, get bank() { return bank; }, play, duck, pent,
    get on() { return on; },
    get started() { return !!ctx; },
    get offline() { return offline; },
    /** For checks: what the budget and the bank are doing. */
    get mix() { return {dropped, voices, musicVoices, castVoices, spoilSources, density: +density.toFixed(2), rendered: bank.stats.rendered, late: bank.stats.late, ready: bank.stats.ready, worker: bank.stats.worker, cue: music ? music.cue : null}; },
    get music() { return music; },
    toggle() { on = !on; if (out) out.gain.value = level(); return on; },
    setVolume(v) { volume = clamp(v, 0, 1); if (out) out.gain.value = level(); },
    /** Every sound the game can ask for, as [name, arg]. Listed by a dry run on a throwaway instance: the run moves
        the clock and the repeat guards, and would leave them set in this one. */
    wanted(part = 'all') { return createSound({context: DRY, bank: NO_BANK}).dryRun(part); },
    /** The sounds only a duel's boss uses (none the field shares): what is rendered for his stretch and freed after. */
    duelSet(id) { if (!duelSets.has(id)) { const field = new Set(api.wanted('field').map(([n, a]) => keyOf(n, a))); duelSets.set(id, api.wanted(id).filter(([n, a]) => !field.has(keyOf(n, a)))); } return duelSets.get(id); },
    /** Renders a duel's sounds ahead (his stretch has begun). */
    prepareDuel(id) { if (!DUELS[id] || prepared.has(id)) return; prepared.add(id); bank.want(api.duelSet(id)); },
    /** Frees a duel's sounds (he has fallen, or the run is over). */
    freeDuel(id) {
      if (!prepared.has(id)) return; prepared.delete(id);
      const keep = new Set([...prepared].flatMap(o => api.duelSet(o).map(([n, a]) => keyOf(n, a))));      // a sound another prepared duel shares stays
      bank.free(api.duelSet(id).map(([n, a]) => keyOf(n, a)).filter(k => !keep.has(k)));
    },
    /** The dry run itself: every voice once (or over its range), the clock jumping between calls, nothing played. */
    dryRun(part = 'all') {
      const list = []; collect = list; fakeT = 100; const step = () => { fakeT += 10; };
      const field = part === 'all' || part === 'field', duel = part === 'all' || !!DUELS[part];
      try {
        if (duel) {
          const mine = part === 'all' ? BLOWS : BLOWS_BY[part] || {};
          for (const id in mine) for (const shape of ['wall', 'circle']) for (const order of [0, 1, 2, 3, 4, 5, 6]) { step(); riders.length = 0; riders.push('dengzhong'); blowAt.clear(); mine[id](0, {shape, order}); }
          for (const id in CHARGES) if (part === 'all' || CHARGE_OF[id] === part) { step(); blowAt.clear(); CHARGES[id](0, 0); }
          if (mine.fourGenerals) for (const w of ['xinhuan', 'zhangjie', 'taorong']) { step(); riders.length = 0; riders.push(w); mine.fourGenerals(0, {}); }
          if (part === 'all' || part === 'wenzhong') { step(); api.fallPillars(); }
          if (part === 'all' || part === 'yuanhong') { for (let k = 0; k < 4; k++) { step(); blowAt.set('yhHillCast', fakeT); hillK = k; BLOWS_YH.mountainsRise(0); } for (const who of ['', 'ape', 'ape']) { step(); apeAt = -9; apeN = who ? 1 : 0; apeStrike({who, fromX: 0, x: 0, time: 0}, null); } step(); apeN = 2; apeStrike({who: 'ape', time: 0}, null); }
          if (part === 'all' || part === 'zhouwang') { for (const kind of ['holdThree', 'towerThrow']) { step(); blowAt.clear(); zwWarn({kind, time: 1}, null); } for (const who of FOXES) { step(); blowAt.clear(); foxWho[0] = who; BLOWS_ZW.foxBlades(0, {order: 0}); } foxWho.length = 0; for (const c of [soulCling, soulGone, soulSting, () => api.towerFall()]) { step(); c(0); } }
        }
        music.wanted(part === 'all' ? 'all' : field ? 'field' : part);
        if (!field) return list;
        for (const el of ELEMENTS) for (let d = 0; d < 8; d++) for (const big of [false, true]) VOICE[el](1, d, big, {});
        for (const el of ELEMENTS) for (const big of [false, true]) VOICE[el](1, 3, big, {}), VOICE[el](1, 5, big, {}), VOICE[el](1, 0, big, {});
        for (const id in SPOIL) SPOIL[id](1, {});
        for (let i = 0; i < 16; i++) { fakeT += .1; api.pickup(i % 3); }
        const calls = [() => api.peach(), () => voiceAntidote(), () => api.lodestone(), () => api.chest(), () => api.levelUp(), () => api.slip(), () => api.reroll(), () => api.banish(), () => api.refuse(true),
          () => api.withdraw(), () => api.spoil(false), () => api.spoil(true), () => api.named(true), () => api.named(false), () => api.resonance(), () => api.elite(), () => api.boss(),
          () => api.encircle(true), () => api.warn(), () => api.hurt(), () => api.block(), () => api.dash(), () => api.cry(true), () => api.cry(false), () => api.trample(), () => api.kill(true), () => api.kill(false),
          () => api.fall(), () => api.hooves(400, 300, .1), () => api.bossPhase(), () => api.enrage(), () => api.gateOpen(false), () => api.gateOpen(true), () => api.merge('fire'),
          () => api.guards(), () => api.landmark(), () => api.rear(), () => api.unhorsed(), () => api.remount(), () => api.transform('wind'), () => api.transform('stone'), () => api.transform('back'), () => api.transform(null), () => api.burrow(), () => api.emerge(),
          () => api.meishan(), () => api.lastWave(), () => api.kinWard(false), () => api.kinWard(true), () => api.rout(), () => api.host(), () => api.sortie(), () => api.hostReserve(), () => api.lastGuard(), () => api.lightReturned(), () => api.stagger(), () => api.shrug(), () => api.phaseGate(), () => gaze(1, {}), () => gulp(0), () => api.peacock(), () => api.peachAppears(), () => api.peachHero(), () => api.peachTaunt(), () => play('se', mf(76), {gain: .12, bend: -5})];
        for (const el of ELEMENTS) calls.push(() => FEATS.yangjian(el));
        for (const el of ELEMENTS) calls.push(() => api.take(el), () => api.evolve(el), () => api.skill('x' + el, el, 5), () => api.general(el, false), () => api.general(el, true), () => trueFormDefault(el), () => api.merge(el));
        for (const i of [0, 1, 2]) calls.push(() => stretchCall(i));
        for (const tier of ['small', 'big', 'final']) calls.push(() => bossDownCall(tier));
        for (const k of ['bleed', 'held', 'soulLost', 'glare', 'dazzle', 'lightTaken', 'cured', 'freed']) calls.push(() => api.afflict(k));
        for (const c of calls) { step(); c(); }
      } finally { collect = null; }
      return list;
    },
    /** Starts rendering the bank (in the game, at once, in a worker). */
    prewarm() { bank.want(api.wanted('field')); return bank.stats; },

    /* ---------- the one entry for the sim's stream ---------- */
    /** Every event of the sim, before the page's own handling. `hero`: for the stereo place of what is heard. */
    event(e, hero) {
      const pan = hero && e.x != null ? clamp((e.x - hero.x) / 420, -1, 1) * .7 : 0;
      cur = {e, pan, used: false};
      switch (e.type) {
        case 'kill': if (alive()) { const t = now(); kills = kills * Math.exp(-(t - killsAt) * .5) + 1; killsAt = t; } if (live.delete(e.id)) setBoss(); return;      // a boss killed outside the campaign's rules sends no bossDown
        case 'spoilStrike': api.spoilStrike(e.id, pan); return;
        case 'warn': if (e.kind === 'fourGenerals' && e.who) { riders.push(e.who); if (riders.length > 8) riders.shift(); } if (CHARGES[e.kind]) CHARGES[e.kind](pan, Math.max(0, e.time || 0)); if (e.kind === 'apeShadows') apeStrike(e, hero); if (e.by === 'zhouwang') zwWarn(e, hero); return;
        case 'bleed': case 'held': case 'soulLost': case 'glare': case 'dazzle': case 'lightTaken': case 'cured': case 'freed': api.afflict(e.type); return;
        case 'lightReturned': api.lightReturned(); return;
        case 'stretch': stretchNo = e.index || 0; stretchCall(stretchNo); if (STRETCH_DUEL[stretchNo]) api.prepareDuel(STRETCH_DUEL[stretchNo]); return;
        case 'march': live.clear(); api.march(); return;
        case 'marchEnd': if (e.rest > 0) api.rest(true); return;
        case 'rest': api.rest(true); return;
        case 'restEnd': api.rest(false); return;
        case 'arrive': case 'boss': if (e.tier === 'small' || e.tier === 'big' || e.tier === 'final') { live.set(e.id ?? e.kind, e.tier); setBoss(); } return;
        case 'bossDown': live.delete(e.id ?? e.kind); if (e.tier === 'big') downBig.add(e.kind); bossDownCall(e.tier); return;
        case 'bossPhase': api.bossPhase(); return;
        case 'enrage': api.enrage(); return;
        case 'spoil': api.spoil(e.tier === 'big'); return;
        case 'gateOpen': api.gateOpen(downBig.has('yuanhong')); return;
        case 'guards': api.guards(); return;
        case 'landmark': api.landmark(pan); return;
        case 'rear': case 'drum': api.rear(pan); return;
        case 'unhorsed': api.unhorsed(); return;
        case 'remount': api.remount(); return;
        case 'transform': api.transform(e.form, pan); return;
        case 'burrow': api.burrow(pan); return;
        case 'emerge': api.emerge(pan); return;
        case 'rout': api.rout(); return;
        // a stage-final boss's duel (duel-events.md): his theme, phases 0..2 here as 1..3; his fall
        case 'duelBegin': duelKind = e.kind; bank.hold = true; api.prepareDuel(e.kind); api.duel(e.kind); return;
        case 'duelPhase': api.duelPhase(e.last ? 4 : (e.phase || 0) + 1); return;      // 纣王's last beat at 10% (`last`): his fourth loop
        case 'towerFall': api.towerFall(pan); return;
        case 'soulCling': soulCling(pan); return;
        case 'soulGone': soulGone(pan); return;
        case 'duelFall': api.duelEnd(); if (duelKind === 'wenzhong') api.fallPillars(); return;      // 绝龙岭 is his alone
        case 'duelEnd': { bank.hold = false; const k = e.kind || duelKind; if (NEXT_DUEL[k]) api.prepareDuel(NEXT_DUEL[k]); api.freeDuel(k); return; }
        case 'land': if (e.side === 'shang' && e.id && BLOWS[e.id]) BLOWS[e.id](pan, e); return;
        case 'taken': gulp(pan); return;
        // 袁洪's peach (山河社稷图): it appears; the hero takes it (a reward and an opening) or he does (a taunt, never a mend)
        case 'peach': api.peachAppears(pan); return;
        case 'peachTaken': if (e.by === 'hero') api.peachHero(); else api.peachTaunt(pan); return;
        case 'peachGone': play('se', mf(76), {gain: .12, pan, bend: -5}); return;      // nobody took it: the string slides down, quietly
        case 'stagger': api.stagger(pan); return;
        case 'shrug': api.shrug(pan); return;
        case 'phaseGate': api.phaseGate(pan); return;
        case 'wardBroken': api.kinWard(true); return;
        // the finale (finale-events.md): 梅山七怪 land with 袁洪; the last common host; his kin's ward; 朝歌's gate; 纣王's sortie
        case 'meishan': api.meishan(); return;
        case 'lastWave': api.lastWave(); return;
        case 'kinWard': api.kinWard(e.share >= 1 || !(e.by && e.by.length)); return;
        case 'host': api.host(); return;
        case 'sortie': api.sortie(pan); return;
        case 'hostReserve': api.hostReserve(); return;
        case 'lastGuard': api.lastGuard(); return;
        default: return;
      }
    },
    /** How full the field is: the page's foe count, each frame or a few times a second. The music's layers follow it. */
    crowd(n) { if (!music) return; crowdAt = alive() ? now() : 0; music.setIntensity(clamp(n / 200, 0, 1)); },
    /** The pause sheet is up: the music steps back; it comes forward again on resume. */
    pause(p) { paused = !!p; if (trim && ctx) { const t = now(), g = trim.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(p ? Math.pow(10, PAUSED_DB / 20) : 1, t + .3); } },
    /** The run is left (back to the camp): the music stops. */
    leave() { bank.hold = false; live.clear(); downBig = new Set(); wanted = null; if (music) music.stop(); for (const id of [...prepared]) api.freeDuel(id); },

    /* ---------- the build ---------- */
    cast(id, element, evolved, pan = 0) {
      if (!alive()) return false;
      const c = takeCur(e => (e.type === 'cast' && e.id === id) || (e.type === 'generalSkill' && e.general === id)); if (c) pan = c.pan;
      const eye = c && c.e.type === 'generalSkill' && c.e.id === 'heavenEye';
      const t = now(), since = t - (lastCast.get(id) ?? -9);
      density *= Math.exp(-(t - densityAt) * 1.2); densityAt = t; density += 1;
      if (since < .09 || castVoices >= CAST_VOICES) return false;
      lastCast.set(id, t);
      const duckK = Math.min(1, .45 + since / .45 * .55), thin = 1 / (1 + Math.max(0, density - 3) / 5);
      if (eye) gaze(duckK * thin, {...castOpts, pan}); else voice(element)(duckK * thin, degree(id), !!evolved, {...castOpts, pan});
      return true;
    },
    /** A boss's spoil works. Its own budget, and no spoil twice within 0.25 s. */
    spoilStrike(id, pan = 0) {
      if (!alive()) return false; const t = now(), key = 'spoil:' + id;
      if (t - (lastCast.get(key) ?? -9) < .25 || spoilSources >= SPOIL_SOURCES) return false;
      lastCast.set(key, t); const thin = 1 / (1 + Math.max(0, density - 3) / 6);
      (SPOIL[id] || SPOIL.changeForm)(thin, {bus: 'cast', kind: 'spoil', pan}); return true;
    },
    skill(id, element, rank = 2) {
      if (!alive()) return false;
      const c = takeCur(e => e.type === 'squadSkill' && e.troop === id), pan = c ? c.pan : 0;
      const t = now(), key = 'skill:' + id;
      if (t - (lastCast.get(key) ?? -9) < .33 || castVoices >= CAST_VOICES) return false;
      lastCast.set(key, t); const thin = 1 / (1 + Math.max(0, density - 3) / 5), o = {...castOpts, pan};
      for (const at of [0, .09]) play('drum', 80, {gain: .26 * thin, at, ...o, rate: vary(1, .03)});
      voice(element)(thin, degree(id), rank >= 4, o);
      if (rank >= 5) play('bell', pent(15), {gain: .1 * thin, at: .1, ...o});
      return true;
    },
    resonance() { play('chime', pent(10), {gain: .16}); play('chime', pent(13), {gain: .14, at: .12}); },
    evolve(element) {
      if (takeCur(e => e.type === 'merge')) return api.merge(element);
      duck(5, .8, 1);
      play('drum', 52, {gain: .45, bus: 'moment'}); [0, 2, 4].forEach((d, i) => play('bell', pent(5 + d), {gain: .22, at: .04 + i * .09, bus: 'moment'}));
      play('bell', pent(-5), {gain: .3, bus: 'moment'}); [12, 14, 16].forEach((d, i) => play('chime', pent(d), {gain: .12, at: .35 + i * .08, bus: 'moment'}));
      voice(element)(1.2, 0, true, {bus: 'moment'});
    },
    /** 合璧: two evolved treasures become one. The evolution's figure twice, the second a fifth higher, on one drum. */
    merge(element) {
      duck(7, 1.1, 1.1);
      play('drum', 52, {gain: .5, bus: 'moment'}); play('drum', 52, {gain: .4, at: .28, bus: 'moment'}); play('bellDark', pent(-5), {gain: .35, bus: 'moment'});
      [0, 2, 4].forEach((d, i) => play('bell', pent(5 + d), {gain: .2, at: .04 + i * .08, bus: 'moment'}));
      [3, 5, 7].forEach((d, i) => play('bell', pent(5 + d), {gain: .2, at: .32 + i * .08, bus: 'moment'}));
      [12, 13, 14, 15, 17].forEach((d, i) => play('chime', pent(d), {gain: .11, at: .6 + i * .06, bus: 'moment'}));
      voice(element)(1.2, 3, true, {bus: 'moment', at: .3});
    },
    general(element, back) {
      const k = back ? .55 : 1;
      play('horn', [pent(-2), .45, .8], {gain: .32 * k, bus: 'moment'}); play('horn', [pent(1), .9, .9], {gain: .34 * k, at: .42, bus: 'moment'});
      if (!back) { play('drum', 52, {gain: .4, at: .42, bus: 'moment'}); voice(element)(1, 3, true, {bus: 'moment', at: .45}); }
    },
    /** A general withdraws: the 钲 that calls men back (鸣金收兵). */
    withdraw() { play('zheng', 520, {gain: .35}); play('zheng', 520, {gain: .22, at: .28}); },
    trueForm(element) {
      if (takeCur(e => e.type === 'spoil')) return;            // the page's old call for a spoil: the event has voiced it
      const c = takeCur(e => e.type === 'trueForm'), feat = c && FEATS[c.e.general];
      if (feat) feat(element); else trueFormDefault(element);
    },
    /** A boss's spoil is the hero's (the herald scroll unrolls): paper, a deep bell, the bells descending as it opens, a
        great drum under its last fold; horns for a great boss's. */
    spoil(big) {
      duck(8, big ? 2.4 : 1.8, 1.2);
      play('paper', undefined, {gain: .25, rate: .5, bus: 'moment'}); play('wind', undefined, {gain: .15, bus: 'moment'});
      play('bellDark', pent(-5), {gain: .45, at: .05, bus: 'moment'});
      [12, 10, 9, 7, 5].forEach((d, i) => play('bell', pent(d), {gain: .2, at: .25 + i * .12, bus: 'moment'}));
      play('drum', 52, {gain: .5, at: .9, bus: 'moment'});
      if (big) { play('horn', [pent(-3), 1.8, 1], {gain: .3, at: .9, bus: 'moment'}); play('horn', [pent(0), 1.6, 1], {gain: .25, at: 1.0, bus: 'moment'}); }
    },

    /* ---------- pickups and the offer ---------- */
    pickup(size = 0) {
      if (!alive()) return; const t = now(); if (t - pickAt < .045) return;
      streak = t - streakAt < .34 ? Math.min(streak + 1, 14) : 0; streakAt = pickAt = t;
      play('chime', pent(10 + (streak % 10)), {gain: (.07 + size * .03) / (1 + density / 10), len: .25 + size * .1});
    },
    peach() { if (takeCur(e => e.type === 'pickup' && e.kind === 'antidote')) return voiceAntidote(); play('harm', pent(10), {gain: .15}); play('harm', pent(12), {gain: .13, at: .12}); play('xun', [pent(8), .35], {gain: .06, at: .05}); },
    lodestone() { for (let i = 0; i < 8; i++) play('chime', pent(9 + i), {gain: .12, at: i * .04, len: .5}); },
    chest() { play('wood', 300, {gain: .4}); play('drum', 80, {gain: .25}); [12, 14, 15, 17].forEach((d, i) => play('bell', pent(d), {gain: .14, at: .1 + i * .07})); },
    levelUp() { [5, 7, 8, 10].forEach((d, i) => play('bell', pent(d) * 2, {gain: .16, at: i * .07})); play('drum', 80, {gain: .2, at: .21}); },
    slip() { play('paper', undefined, {gain: .18, rate: vary(1, .1)}); },
    take(element) { voice(element)(1.1, 5, true, {bus: 'sfx'}); play('drum', 80, {gain: .32}); },
    reroll() { for (let i = 0; i < 3; i++) play('paper', undefined, {gain: .14, rate: 1.1 - i * .1, at: i * .06}); },
    banish() { play('whoosh', undefined, {gain: .2, rate: .6}); play('wood', 150, {gain: .3, at: .05}); },
    refuse(force) { if (!force && takeCur(e => e.type === 'lightTaken')) return; play('wood', 180, {gain: .3}); },

    /* ---------- arrivals and the campaign ---------- */
    /** A named foe arrives: three strokes of the great drum, quickening; a low horn that bends down; the lowest bell.
        Once in 2.5 s, so a host that lands together (梅山七怪) is announced once. */
    named(last) {
      if (!alive()) return; const t = now(); if (t - namedAt < 2.5) return; namedAt = t;
      duck(6, 1.8, 1);
      [0, .42, .7].forEach((at, i) => play('drum', 52, {gain: .55 + i * .05, at, bus: 'moment'}));
      play('horn', [last ? pent(-4) : pent(-3), 1.5, .9], {gain: .32, at: .95, bus: 'moment', bend: -1.5});
      play('bellDark', last ? pent(-6) : pent(-5), {gain: .4, at: .95, bus: 'moment'});
    },
    elite() { play('horn', [pent(-3), .8, .7], {gain: .28, bus: 'alert'}); },
    boss() { play('horn', [pent(-4), 1, .8], {gain: .3, bus: 'alert'}); play('horn', [pent(-1), 1.4, .9], {gain: .3, at: .6, bus: 'alert'}); play('drum', 52, {gain: .5, at: .6, bus: 'alert'}); },
    stretch: i => stretchCall(i),
    march() { cue('march'); },
    rest(r) { if (!music) return; if (r) { live.clear(); cue('rest'); } else { cue(music.stretchCue); setBoss(); } },
    bossArrives(tier) { live.set('page:' + tier, tier); setBoss(); },
    /** A stage-final boss's duel: his theme's entrance, then phase 1; a held beat into each next phase; his fall. */
    duel(id) { if (music && ctx) music.duel(id); },
    duelPhase(n) { if (music && ctx) music.duelPhase(n); },
    duelEnd() { if (music && ctx) music.duelEnd(); },
    /** A peach appears in the painted world: a bright sign, a 瑟 string and a high bell, from where it hangs. */
    peachAppears(pan = 0) { play('se', mf(76), {gain: .22, pan}); play('bell', mf(88), {gain: .12, at: .08, pan}); play('chime', mf(81), {gain: .1, at: .16, pan}); },
    /** The hero takes it first: a reward and the opening it gives, harmonics rising over a drum. */
    peachHero() { play('harm', mf(76), {gain: .12, bus: 'moment'}); play('harm', mf(83), {gain: .1, at: .1, bus: 'moment'}); play('bell', mf(88), {gain: .09, at: .18, bus: 'moment'}); play('drum', 80, {gain: .19, at: .05, bus: 'moment'}); play('drum', 52, {gain: .18, at: .3, bus: 'moment'}); },
    /** He gets there first: a short mocking chatter and a horn bent up, nothing more. */
    peachTaunt(pan = 0) { for (let i = 0; i < 5; i++) play('wood', [520, 640, 560, 700, 600][i], {gain: .16, at: i * .06, pan}); play('horn', [mf(52), .5, .9], {gain: .14, at: .3, pan, bend: 4}); },
    /** His fall (绝龙岭): his qilin collapses at 0.7 s; 云中子's fire pillars rise round him one by one and close on him; his soul goes up. */
    /** 摘星楼塌倒，如天崩地裂 (towerFall, 3.5 s into his fall): the great beams give one after another, the bronze and the
        massed drums, the tower's fire roaring up, the ground shaking a long while. */
    towerFall(pan = 0) {
      duck(6, 1.2, 1.2);
      play('clash', 250, {gain: .32, pan, bus: 'moment'}); play('drumMass', 36, {gain: .7, bus: 'moment'}); play('nao', 46, {gain: .4, bus: 'moment'});
      [140, 110, 90, 72].forEach((f, i) => play('wood', f, {gain: .36 - i * .04, at: .12 + i * .17, pan: pan + (i % 2 ? .2 : -.2), bus: 'moment'}));
      play('rumble', undefined, {gain: .45, bus: 'moment'}); play('rumble', undefined, {gain: .35, rate: .7, at: .5, bus: 'moment'});
      play('fireBig', undefined, {gain: .32, at: .2, pan, bus: 'moment'}); play('pillar', undefined, {gain: .3, at: .3, pan, bus: 'moment'});
      play('drumMass', 40, {gain: .5, at: .9, bus: 'moment'});
    },
    fallPillars() {
      // 0.7 s in, the 墨麒麟 goes down under him: a heavy body on the ground, a skid of dust
      play('drum', 52, {gain: .5, at: .7, bus: 'moment'}); play('drumSoft', 70, {gain: .35, at: .74, bus: 'moment'}); play('rumble', undefined, {gain: .3, at: .7, bus: 'moment'}); play('whoosh', undefined, {gain: .16, rate: .45, at: .75, bus: 'moment'});
      [0, .35, .7, 1.05].forEach((at, i) => play('pillar', undefined, {gain: .34, at, pan: [-.5, .5, -.25, .25][i], bus: 'moment'}));
      play('fireBig', undefined, {gain: .35, at: 1.6, bus: 'moment'}); play('drum', 52, {gain: .4, at: 1.6, bus: 'moment'});
      play('soul', undefined, {gain: .22, at: 1.9, bus: 'moment'});
    },
    /** The page's duel title card: 'sweep' (0 ms), 'name' (550), 'seal' (950), 'clear' (2000) after duelBegin. The
        entrance has its strokes at those moments already; a card that comes at another time moves them to it. */
    duelCard(moment, kind) { if (music && ctx) music.duelCard(moment, kind); },
    /** His poise breaks: a great bronze struck and a drum, he reels. */
    stagger(pan = 0) { play('clash', 900, {gain: .4, pan, bus: 'alert'}); play('drum', 52, {gain: .45, pan, bus: 'alert'}); play('bell', pent(1), {gain: .2, at: .04, pan, bus: 'alert', bend: -2}); },
    /** Control reached him and did nothing: a dull knock, a short ring (the sim sends at most one a second). */
    shrug(pan = 0) { play('wood', 160, {gain: .22, pan}); play('clash', 700, {gain: .1, rate: .7, pan}); },
    /** A blow is turned aside at a phase line: a low bell bending, a breath. */
    phaseGate(pan = 0) { play('bellDark', pent(-3), {gain: .25, pan, bend: -2}); play('whoosh', undefined, {gain: .12, rate: .5, pan}); },
    bossDown: tier => bossDownCall(tier),
    bossPhase() { if (music && music.duelState) return;      // in a duel the theme's held beat is the phase's sound
      play('drum', 52, {gain: .5, bus: 'alert'}); play('drum', 52, {gain: .4, at: .12, bus: 'alert'}); play('bellDark', pent(-4), {gain: .35, at: .12, bus: 'alert'}); if (music) music.lift(); },
    enrage() { drumRoll(); play('horn', [pent(1), .6, 1], {gain: .25, at: .5, bus: 'alert'}); play('horn', [pent(4), .8, 1], {gain: .3, at: .3, bus: 'alert'}); if (music) music.lift(); },
    /** Hemmed in. The page also calls it after a boss's phase or rage: then the event has voiced it already. */
    encircle(force) { if (!force && takeCur(e => e.type === 'bossPhase' || e.type === 'enrage')) return; drumRoll(); play('horn', [pent(1), .6, 1], {gain: .25, at: .5, bus: 'alert'}); },
    /** A gate opens: a rumble, the bar's knock, a drum. 朝歌's own gate, after 袁洪 falls, is the great one: it groans
        open between three strokes of the great drum, slowing, and the lowest bell. */
    gateOpen(great) {
      if (!great) { play('rumble', undefined, {gain: .4}); play('wood', 90, {gain: .35, at: .1}); play('drum', 52, {gain: .35, at: .3}); return; }
      duck(10, 3, 1.5);
      play('groan', undefined, {gain: .42, bus: 'moment'}); play('wood', 90, {gain: .4, bus: 'moment'});
      [0, .7, 1.6].forEach((at, i) => play('drum', 52, {gain: .5 - i * .05, at, bus: 'moment'}));
      play('bellDark', pent(-6), {gain: .45, at: 1.6, bus: 'moment'}); play('horn', [pent(-3), 2, .7], {gain: .26, at: 1.7, bus: 'moment', bend: -1});
    },
    /** Zhou's guard changes: a drum roll and the horn call. */
    guards() { drumRoll(.7); play('horn', [pent(-2), .5, .9], {gain: .26, at: .5, bus: 'moment'}); play('horn', [pent(1), .9, 1], {gain: .28, at: .9, bus: 'moment'}); },
    landmark(pan = 0) { play('bell', pent(12), {gain: .14, pan}); play('bell', pent(14), {gain: .1, at: .12, pan}); },
    rear(pan = 0) { play('drum', 80, {gain: .3, pan, bus: 'alert'}); play('drum', 80, {gain: .22, at: .07, pan, bus: 'alert'}); },
    /** The remnant routs (after 闻仲, after 袁洪): the 钲 calls Shang back (鸣金收兵, struck three times as in a defeat, but
        theirs), then Zhou's drums quicken after them and the horn rises: the field is won. */
    rout() {
      duck(6, 1.6, 1);
      [0, .45, .9].forEach((at, i) => play('zheng', 520, {gain: .32 - i * .05, at, bus: 'moment'}));
      [1.2, 1.45, 1.62, 1.75, 1.85, 1.93, 2].forEach((at, i) => play('drum', 80, {gain: .22 + i * .04, at, bus: 'moment'}));
      play('drum', 52, {gain: .5, at: 2.1, bus: 'moment'}); play('horn', [pent(1), .6, 1], {gain: .26, at: 2.1, bus: 'moment'}); play('horn', [pent(3), 1.4, 1], {gain: .28, at: 2.6, bus: 'moment'});
    },
    /** 梅山七怪 land with 袁洪 (after his own arrival's drums): the demons' roar, low horns bending against each other over a
        rumble, and the lowest bell. */
    meishan() {
      duck(8, 2.5, 1.5); play('rumble', undefined, {gain: .3, at: .25, bus: 'moment'});
      [[-5, 0], [-4, .03], [-2, .06]].forEach(([d, det], i) => play('horn', [pent(d) * (1 + det), 2.2, .8], {gain: .16, at: .3 + i * .12, bus: 'moment', bend: -2}));
      play('bellDark', pent(-7), {gain: .38, at: 1.6, bus: 'moment'});
    },
    /** The Shang on the field are the last of their host: the Shang horn, once, low, and a great drum. */
    lastWave() { play('horn', [pent(-4), 1.6, .8], {gain: .24, at: .2, bus: 'moment', bend: -1}); play('drum', 52, {gain: .45, at: .2, bus: 'moment'}); },
    /** 袁洪's kin ward him: raised, a low beating hum; broken (the last demon falls), a bell bending down and stone chimes. */
    kinWard(broken) {
      if (!broken) { if (!alive() || now() - wardAt < 4) return; wardAt = now(); play('harm', pent(-1), {gain: .2, bus: 'alert'}); play('harm', pent(-1) * 1.02, {gain: .16, bus: 'alert'}); return; }
      play('bell', pent(5), {gain: .3, bus: 'alert', bend: -5}); [12, 10, 8].forEach((d, i) => play('chime', pent(d), {gain: .14, at: .15 + i * .07, bus: 'alert'}));
    },
    /** 纣王's host comes through the gate: the Shang horns, then the last cue. */
    host() { duck(8, 1.5, 1); play('horn', [pent(-4), 1.4, 1], {gain: .26, bus: 'moment'}); play('horn', [pent(-1), 1.8, 1], {gain: .24, at: .5, bus: 'moment'}); play('drum', 52, {gain: .48, at: .5, bus: 'moment'}); live.set('host', 'final'); setBoss(); },
    /** The second rank of the guard steps out of the gate: a drum roll and the Shang horn. */
    hostReserve() { drumRoll(.8); play('horn', [pent(-4), 1.2, .9], {gain: .24, at: .5, bus: 'moment'}); },
    /** A rank of the guard comes through: feet on the earth, at most six ranks a second. */
    sortie(pan = 0) { if (!alive()) return; const t = now(); if (t - sortieAt < .18) return; sortieAt = t; play('tramp', undefined, {gain: .16, rate: vary(1, .08), pan}); },
    /** The last of the guard falls: 纣王 stands alone. A low bell, a drum, the music lifts. */
    lastGuard() { play('drum', 52, {gain: .6, bus: 'moment'}); play('bellDark', pent(-6), {gain: .45, at: .05, bus: 'moment'}); [10, 9, 7, 5].forEach((d, i) => play('bell', pent(d), {gain: .18, at: .3 + i * .1, bus: 'moment'})); if (music) music.lift(); },

    /* ---------- danger ---------- */
    /** A telegraph on the ground: two hard knocks of wood, high, where nothing else in the mix sits. */
    warn() { if (!alive() || now() - warnAt < .33) return; const c = takeCur(e => e.type === 'warn'), pan = c ? c.pan * .6 : 0; warnAt = now(); duckDuel(12, .28, .35); if (buses) duckBus('blows', BLOWS_GAIN, 14, .28, .35); for (const at of [0, .11]) play('wood', 1400, {gain: .9, at, pan, bus: 'alert'}); },
    hurt() {
      if (takeCur(e => e.type === 'hurt' && e.pattern === 'wrongedSouls')) { soulSting(); return; }      // a soul's cold, every 0.5 s: no duck
      if (takeCur(e => e.type === 'hurt' && e.pattern === 'hill')) { if (once('hillBurn', .45)) { play('tear', undefined, {gain: .14, rate: .7, bus: 'alert'}); play('drumSoft', 70, {gain: .22, bus: 'alert'}); } return; }      // a hill's ground, every 0.5 s: a short burn, no duck
      duck(6, .25, .4); duckCasts(5, .25, .35); duckDuel(14, .28, .45); if (buses) duckBus('blows', BLOWS_GAIN, 8, .25, .35);      // in a duel, a hit stops the theme for a breath
      const k = music && music.duelState ? 1.4 : 1;      // in a duel the theme is fuller: a hit lands about 3 dB harder
      play('drum', 70, {gain: .75 * k, bus: 'alert', rate: vary(1)}); play('tear', undefined, {gain: .22 * k, rate: .6, bus: 'alert'});
      play('chime', pent(4) * 1.059, {gain: .2 * k, bus: 'alert', len: .3}); play('chime', pent(4), {gain: .2 * k, bus: 'alert', len: .3});      // a minor second: a wince
    },
    block() { if (!alive() || now() - blockAt < .12) return; blockAt = now(); play('clash', 1300, {gain: .45, rate: vary(1, .08)}); },
    /** The afflictions, one sound each, on the alert bus: what has happened to the hero must be heard. */
    afflict(kind) {
      const A = {
        bleed: () => { play('tear', undefined, {gain: .3, bus: 'alert'}); [0, .12, .3].forEach((at, i) => play('drop', 500 - i * 60, {gain: .18, at: .1 + at, bus: 'alert'})); },
        held: () => { play('wood', 220, {gain: .35, bus: 'alert'}); play('qinSlideDown', pent(-3), {gain: .4, bus: 'alert', len: .8}); },
        soulLost: () => { play('harm', pent(12), {gain: .25, bus: 'alert', bend: -5}); play('harm', pent(12) * 1.03, {gain: .2, bus: 'alert', bend: -6}); play('zheng', 400, {gain: .12, rate: .6, bus: 'alert'}); },
        glare: () => { [0, 1, 2, 3].forEach((d, i) => play('chime', pent(14 + d), {gain: .14, at: i * .02, bus: 'alert'})); play('shing', undefined, {gain: .25, rate: 1.2, bus: 'alert'}); },
        lightTaken: () => { play('bell', pent(10), {gain: .3, bus: 'alert', bend: -7}); play('whoosh', undefined, {gain: .2, rate: .5, bus: 'alert'}); },
        cured: () => { play('harm', pent(10), {gain: .25}); play('harm', pent(13), {gain: .2, at: .1}); },
        freed: () => { play('qinSlideUp', pent(1), {gain: .3, len: .7}); },
      };
      A.dazzle = A.glare;
      (A[kind] || A.held)();
    },
    lightReturned() { play('bell', pent(6), {gain: .26, bend: 7}); play('chime', pent(13), {gain: .12, at: .3}); },
    unhorsed() { play('drum', 70, {gain: .5, bus: 'alert'}); play('tear', undefined, {gain: .16, rate: .45, bus: 'alert'}); play('horn', [pent(2), .4, .5], {gain: .14, at: .1, bus: 'alert', bend: -3}); },
    remount() { play('horn', [pent(3), .35, .9], {gain: .16}); for (let i = 0; i < 3; i++) play('hoof', 140, {gain: .14, at: .05 + i * .08}); },
    /** A boss turns to wind, to stone, or back; goes under the earth; comes up. */
    /** 孔宣 shows his true form, the peacock (in his last held beat): the five lights fan open on the chimes, low, a
        harmonic rising over them, the bronze under it. */
    peacock(pan = 0) { [74, 76, 79, 81, 83].forEach((m, i) => play('chime', 440 * Math.pow(2, (m - 69) / 12), {gain: .14, at: i * .08, pan, bus: 'moment'})); play('harm', pent(7), {gain: .2, at: .1, pan, bus: 'moment', bend: 2}); play('whoosh', undefined, {gain: .22, rate: .5, pan, bus: 'moment'}); play('bellDark', pent(1), {gain: .3, pan, bus: 'moment'}); },
    transform(form, pan = 0) { if (form === 'peacock') return api.peacock(pan); if (form == null) { play('clash', 500, {gain: .24, rate: .8, pan, bus: 'alert'}); play('rumble', undefined, {gain: .2, rate: 1.4, pan, bus: 'alert'}); return; }      // the stone gives him back: it cracks
      if (form === 'wind') play('wind', undefined, {gain: .3, rate: 1.2, pan, bus: 'alert'}); else if (form === 'stone') { play('chime', pent(-1), {gain: .35, pan, bus: 'alert'}); play('drumSoft', 70, {gain: .3, pan, bus: 'alert'}); } else play('whoosh', undefined, {gain: .24, rate: .8, pan, bus: 'alert'}); },
    burrow(pan = 0) { play('rumble', undefined, {gain: .35, pan, bus: 'alert'}); },
    emerge(pan = 0) { play('rumble', undefined, {gain: .3, rate: 1.3, pan, bus: 'alert'}); play('drum', 52, {gain: .45, pan, bus: 'alert'}); },
    fall() { duck(12, 2, 2); play('drum', 52, {gain: .6, bus: 'alert'}); play('bellDark', pent(-6), {gain: .45, at: .1, bus: 'alert'}); play('horn', [pent(-3), 2, .8], {gain: .3, at: .4, bus: 'alert', bend: -3}); },
    won() { live.clear(); if (music && ctx) music.play('won'); },
    lost() { live.clear(); if (music && ctx) music.play('lost'); for (const id of [...prepared]) api.freeDuel(id); },

    /* ---------- the hero ---------- */
    dash() { play('whoosh', undefined, {gain: .3}); for (let i = 0; i < 4; i++) play('hoof', 140, {gain: .18, at: .02 + i * .06, rate: vary(1, .1)}); },
    cry(start) { if (start) { play('horn', [pent(0), .3, .9], {gain: .15}); play('horn', [pent(3), .5, 1], {gain: .16, at: .18}); } else play('horn', [pent(1), .5, .5], {gain: .08, bend: -2}); },
    trample() { if (!alive() || now() - trampleAt < .07) return; trampleAt = now(); play('drum', 70, {gain: .25, rate: vary(1, .1)}); },
    /** A foe falls: a short low thup, at most twelve a second, fainter when many treasures sound. An elite: a drum and a bell. */
    kill(elite) {
      if (!alive()) return; if (elite) { play('drum', 52, {gain: .4}); play('bell', pent(3), {gain: .1}); return; }
      if (now() - killAt < .085) return; killAt = now(); play('thup', undefined, {gain: .16 / (1 + density / 6), rate: vary(1, .2)});
    },
    /** Hoofbeats that follow the horse: `speed` in px/s against `top`. Also where the music learns how busy the field is, if the page does not say. */
    hooves(speed, top, dt) {
      if (!alive()) return;
      if (music && ctx && now() - crowdAt > 2) { const t = now(); music.setIntensity(clamp(kills * Math.exp(-(t - killsAt) * .5) / 30 + (live.size ? .3 : 0), 0, 1)); }
      if (speed < 30) return;
      const frac = Math.min(1, speed / top), before = stride, after = before + speed * dt / (110 + 120 * frac); stride = after;
      for (const b of frac < .5 ? [0, .5] : [0, .14, .28, .46]) if (Math.floor(before - b) !== Math.floor(after - b)) play('hoof', 140, {gain: .05 + frac * .06, rate: vary(1, .12)});
    },
    afflictions: ['bleed', 'held', 'soulLost', 'glare', 'dazzle', 'lightTaken', 'cured', 'freed'],
  };
  /** The antidote is taken (bleeding stops at once): a cool rising harmonic and a 埙 note, distinct from the peach. */
  function voiceAntidote() { play('harm', pent(8), {gain: .16}); play('harm', pent(11), {gain: .14, at: .1}); play('xun', [pent(13), .4], {gain: .07, at: .06}); }
  function drumRoll(k = 1) { for (let i = 0; i < 6; i++) play('drum', 80, {gain: (.25 + i * .04) * k, at: i * .09, bus: 'alert'}); }
  /** A stretch begins: a drum roll, the great drum, horns, a low bell on the stretch's tonic; its music starts. */
  function stretchCall(i) {
    duck(6, 2, 1);
    [0, .18, .3, .4, .48, .55].forEach((at, k) => play('drum', 80, {gain: .2 + k * .05, at, bus: 'moment'}));
    play('drum', 52, {gain: .6, at: .62, bus: 'moment'}); play('horn', [pent(-3), .5, .9], {gain: .32, at: .62, bus: 'moment'}); play('horn', [pent(1), 1.5, 1], {gain: .34, at: 1.1, bus: 'moment'});
    play('bell', pent(-5 + [4, 1, 3][i % 3]), {gain: .35, at: .62, bus: 'moment'});
    if (!collect) { if (i === 0) { live.clear(); downBig = new Set(); } cue(['xiqi', 'dongzheng', 'zhaoge'][i] || 'zhaoge'); }
  }
  /** A boss falls: the low bell, a drum, the chimes descending; horns for a great one. 纣王's fall is the victory's. */
  function bossDownCall(tier) {
    if (!collect) setBoss();
    if (tier === 'final' || (!collect && music && music.duelState)) return;      // a duel boss's fall is his theme's
    duck(8, 1.4, 1.2);
    play('bellDark', pent(-5), {gain: .5, bus: 'moment'}); play('drum', 52, {gain: .55, bus: 'moment'});
    [12, 11, 10, 9, 8, 7].forEach((d, i) => play('chime', pent(d), {gain: .13, at: .2 + i * .07, bus: 'moment'}));
    if (tier !== 'small') { play('horn', [pent(0), 1.2, 1], {gain: .3, at: .3, bus: 'moment'}); play('horn', [pent(3), 1.6, 1], {gain: .28, at: .9, bus: 'moment'}); }
  }
  music = createMusic(api);
  if (!offline && !shared) api.prewarm();      // in the game: the bank renders from page load, in a worker, long before the first gesture
  if (!offline && !shared && typeof window !== 'undefined' && typeof document !== 'undefined') { const go = () => warm(); if (document.readyState === 'complete') go(); else window.addEventListener('load', go, {once: true}); }      // and the graph in idle time after load
  return api;
}
