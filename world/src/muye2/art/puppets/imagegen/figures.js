// Key figures from generated art (hero, generals, bosses): image parts cut by lab/game-studies/imagegen/cut.py,
// packed in one atlas per figure, jointed and posed with the same engine as the code-drawn puppets (../engine.js).
// A figure is two puppets: the mount (root: body) and the rider (root: torso), the rider seated on the mount's
// saddle point in every frame. Units are atlas pixels; a kind's `scale` turns them into game pixels.
//
//   const figs = await loadKeyFigures();                 // fetches the atlases
//   figs.draw(ctx, 'shang:zhouwang', 'move', i, x, y, { flip, px })   // same contract as the code cutters
//   figs.count('shang:zhouwang', 'move')
import { apply } from '../engine.js';
import { mountPose, weaponBeat, lerpPose, trail, WEAPON_TIME } from './motion.js';

const BASE = import.meta.url.replace(/[?#].*$/, '').replace(/[^/]*$/, '');   // the folder of this file (Vite rewrites new URL('./', …) without the slash)
const D2R = Math.PI / 180;
const REACH_AT = 126;   // the hero's height when his weapon parts were cut to the rules' reach (rigs/wuwang-motion.json)

// ---- per figure: file, game height of the rider's head above the ground (px at game size), timing hints.
// Sizes (user's revision of 2026-11-25; H agreed with the mass session) in H = a rank-1 foot soldier's head top above his feet, 62 px at zoom 1
// (weapons, back-banners, plumes above the crown and halos not counted; KEY_FIGURES height is measured the same way): generals and the hero on
// foot 1.35H (84), the hero and mounted generals and officers 1.8H (112), small bosses 1.5H on foot (93) / 2.0H mounted (124), the three great
// ones 2.3H (143), 纣王 2.6H (161); 土行孙 stays short (71). 法相 and book giants only exceed it.
export const KEY_FIGURES = {
  // end 'tower' (the rules' duelFall how 'tower'): from his fall he is drawn as his held end figure, endFig
  'shang:zhouwang': { file: 'zhouwang', height: 161, duel: 1.5, riderLive: true, moves: 'zw', end: 'tower', endFig: 'shang:zhouwang-end', side: 'shang', shadow: [42, 8, 0.45], attack: { up: [-100, 40], hit: [34, 84], fol: [20, 70] } },
  // attack2: the far arm's angle (arm2) at gather, blow and follow-through, for a figure who strikes with both hands (闻仲's 雌雄鞭)
  // eye: the pattern whose warning and blow open the eye painted on his brow (the part eyeOpen; shut otherwise; art/index.js passes o.eye)
  // duel: how much larger a stage-final boss is drawn in his own duel's arena (art/index.js duelGrow; shadow and pose scale with him)
  // 纣王's end (the user's choice, 11-29): robed and crowned, kneeling on the gilded dais, the 碧圭 in both hands; a held figure (heldPose)
  'shang:zhouwang-end': { file: 'zhouwang-end', height: 130, side: 'shang', foot: true, held: true, shadow: [40, 7, 0.4] },
  'shang:wenzhong': { file: 'wenzhong', height: 143, duel: 1.5, side: 'shang', shadow: [39, 7, 0.42], attack: { up: [-70, 20], hit: [30, 50], fol: [18, 36] }, attack2: [-35, 65, 40], eye: 'thirdEye' },
  'zhou:jiangziya': { file: 'jiangziya', height: 112, side: 'zhou', mounted: true, blow: { up: [-80, 15], hit: [20, 45], back: 15, fwd: 15 }, shadow: [32, 6, 0.4], attack: { up: [-55, -25], hit: [14, 22], fol: [8, 12] } },
  'shang:zhangguifang': { file: 'zhangguifang', height: 124, side: 'shang', shadow: [33, 6, 0.4], attack: { up: [-35, 62], hit: [30, 86], fol: [22, 80] } },
  'shang:dengzhong': { file: 'dengzhong', height: 124, side: 'shang', shadow: [35, 7, 0.4] },
  'shang:zhangjie': { file: 'zhangjie', height: 124, side: 'shang', shadow: [35, 6, 0.4], attack: { up: [-35, 62], hit: [30, 86], fol: [22, 80] } },
  'shang:taorong': { file: 'taorong', height: 124, side: 'shang', shadow: [35, 6, 0.4] },
  'shang:moliqing': { file: 'moliqing', height: 93, side: 'shang', foot: true, shadow: [17, 4, 0.4], attack: { up: [-35, 62], hit: [38, 88], fol: [26, 84] } },
  'shang:molihai': { file: 'molihai', height: 93, side: 'shang', foot: true, shadow: [18, 4, 0.4], attack: { up: [-35, 62], hit: [38, 88], fol: [26, 84] } },
  'shang:molishou': { file: 'molishou', height: 93, side: 'shang', foot: true, shadow: [18, 4, 0.4], attack: { up: [-70, 10], hit: [40, 46], fol: [26, 34] } },
  'shang:molihong': { file: 'molihong', height: 93, side: 'shang', foot: true, shadow: [17, 4, 0.4], attack: { up: [-50, -10], hit: [30, 30], fol: [18, 20] } },
  'shang:xinhuan': { file: 'xinhuan', height: 93, side: 'shang', foot: true, hover: 19, shadow: [17, 4, 0.25], attack: { up: [-80, 10], hit: [40, 50], fol: [26, 36] } },
  'zhou:nezha': { file: 'nezha', height: 84, side: 'zhou', foot: true, wheels: { r: 33 }, hover: 7, shadow: [20, 4, 0.35], attack: { up: [-40, 40], hit: [36, 60], fol: [24, 50] } },
  'zhou:leizhenzi': { file: 'leizhenzi', height: 84, side: 'zhou', foot: true, wings: true, hover: 19, shadow: [17, 4, 0.25], attack: { up: [-70, 20], hit: [44, 60], fol: [28, 44] } },
  'zhou:tuxingsun': { file: 'tuxingsun', height: 71, side: 'zhou', foot: true, legs: true, freeArm: true, staff: [1.6, 305.2], earth: true, shadow: [19, 5, 0.3] },
  'zhou:dengchanyu': { file: 'dengchanyu', height: 112, side: 'zhou', mounted: true, shadow: [30, 6, 0.4], attack: { up: [-70, -10], hit: [22, 10], fol: [12, 6] } },
  'zhou:yangjian': { file: 'yangjian', height: 103, side: 'zhou', foot: true, legs: true, freeArm: true, capeMax: 9, shadow: [30, 5, 0.35], level: ['hound'], roll: { hound: [1.2, 0] }, limits: { head: [-3, 3], arm: [-6, 8], cloak: [-3, 4] }, attack: { up: [-6, 0], hit: [8, 0], fol: [4, 0] } },
  'zhou:huangfeihu': { file: 'huangfeihu', height: 112, side: 'zhou', mounted: true, shadow: [32, 6, 0.4], attack: { up: [-40, 55], hit: [30, 60], fol: [22, 55] } },
  'zhou:zhenglun': { file: 'zhenglun', height: 112, side: 'zhou', mounted: true, blow: { up: [-90, -30], hit: [15, 60], back: 15, fwd: 15, twice: 0.36 }, shadow: [32, 6, 0.4], attack: { up: [-70, 10], hit: [36, 50], fol: [22, 36] } },
  'zhou:longji': { file: 'longji', height: 112, side: 'zhou', mounted: true, birdMount: { swing: 22, step: 0.55 }, blow: { up: [-80, -40], hit: [20, 50], back: 14, fwd: 14 }, shadow: [28, 5, 0.3], attack: { up: [-50, -20], hit: [24, 10], fol: [14, 6] } },
  'zhou:huangtianhua': { file: 'huangtianhua', height: 112, side: 'zhou', mounted: true, blow: { up: [-90, -30], hit: [15, 60], back: 13, fwd: 15, second: 0.14 }, shadow: [31, 6, 0.4], attack: { up: [-80, 10], hit: [40, 50], fol: [24, 36] } },
  // 孔宣: his train is five feathers in the lights' order (train: their ids, top to bottom: malachite, vermilion, orpiment, lead white,
  // azurite); the pose's banner angle turns them all, $fan spreads them (negative closes);
  // the 大刀 replaced the sabre (sabre, sabreLow dropped); headGold is the gold-lit face (the user, 11-29: 可以), the old black
  // `head` dropped. forms.peacock: his true form from phase three (u.form === 'peacock', sim/campaign.js), crossfaded in drawUnit
  'shang:kongxuan': { file: 'kongxuan', height: 143, duel: 1.5, side: 'shang', shadow: [36, 6, 0.42], drop: ['sabre', 'sabreLow', 'head'], train: ['trainMal', 'trainVer', 'trainOrp', 'trainWhi', 'trainAzu'], forms: { peacock: 'shang:kongxuan-peacock' }, attack: { up: [-90, 40], hit: [34, 84], fol: [20, 70] } },
  // 孔宣's true form, the peacock (rigs/kongxuan-peacock.json, kx_bird.py): crest at 143 (214 in his duel, drawn at his duel size);
  // bird: posed by birdPose, not the walking man's keys. fan: the eight feathers (2 malachite, 2 vermilion, 2 orpiment, lead white,
  // azurite) each about its own root; spread: each one's turn at $fan 1 (a near half-circle, 130 degrees, from the painted 40);
  // paint: each one's painted angle; twin: a copy of each but the last under the fan, turned halfway to the next, so an open fan is full
  // grow: drawn 1.4x his rider's duel size, feet on the same ground point (the lead, 11-29: in the arena he was the size of a chariot);
  // duel: the size he is drawn at in the duel (1.5 x 1.4), so sharpen keeps the sheet's px for it (re-cut at px 1.0 for this)
  'shang:kongxuan-peacock': { file: 'kongxuan-peacock', height: 143, grow: 1.4, duel: 2.1, side: 'shang', foot: true, bird: true, shadow: [44, 8, 0.4],
    fan: { ids: ['feather1', 'feather2', 'feather3', 'feather4', 'feather5', 'feather6', 'feather7', 'feather8'], spread: [54, 42, 27, 11, -2, -15, -28, -36], paint: [-116, -123, -126, -129, -134, -140, -145, -156], twin: true },
    attack: { up: [0, 0], hit: [0, 0], fol: [0, 0] } },
  'shang:yuanhong': { file: 'yuanhong', height: 143, duel: 1.5, riderLive: true, end: 'bound', side: 'shang', shadow: [37, 7, 0.42], forms: { stone: 'shang:yuanhong-stone' }, attack: { up: [-40, -20], hit: [30, 20], fol: [18, 12] } },
  // 袁洪's shadow apes (apeShadows, the rules' warn who 'ape'): ink shadows of him, cut from one painted ape (rigs/yuanhong-ape.json by
  // yh_ape.py); art/index.js stands two at the arena's edge, each on its own warning, and poses them by o.ape (apePose)
  'shang:yuanhong-ape': { file: 'yuanhong-ape', height: 104, side: 'shang', foot: true, ape: true, shadow: [22, 4, 0.22] },
  'shang:yuanhong-stone': { file: 'yuanhong-stone', height: 124, side: 'shang', foot: true, still: true, shadow: [25, 5, 0.4] },
  'shang:wulong': { file: 'wulong', height: 93, side: 'shang', foot: true, shadow: [18, 4, 0.4], attack: { up: [-70, 10], hit: [40, 50], fol: [26, 36] } },
  'shang:changhao': { file: 'changhao', height: 93, side: 'shang', foot: true, shadow: [17, 4, 0.4], attack: { up: [-35, 62], hit: [38, 88], fol: [26, 84] } },
  'shang:daili': { file: 'daili', height: 93, side: 'shang', foot: true, shadow: [18, 4, 0.4], attack: { up: [-70, 10], hit: [40, 50], fol: [26, 36] } },
  'shang:zhuzizhen': { file: 'zhuzizhen', height: 93, side: 'shang', foot: true, shadow: [20, 5, 0.4], attack: { up: [-70, 10], hit: [40, 50], fol: [26, 36] } },
  'shang:yangxian': { file: 'yangxian', height: 93, side: 'shang', foot: true, shadow: [17, 4, 0.4], attack: { up: [-35, 62], hit: [38, 88], fol: [26, 84] } },
  'shang:jindasheng': { file: 'jindasheng', height: 124, side: 'shang', shadow: [36, 6, 0.4], attack: { up: [-70, 10], hit: [40, 50], fol: [26, 36] } },
  // stretch two and three (tester round 1, F5): small bosses mounted 2.0H, officers mounted 1.8H, the three fox-spirits on foot 1.5H, 武王 unhorsed 1.35H
  'shang:yuhua': { file: 'yuhua', height: 124, side: 'shang', shadow: [30, 6, 0.4], attack: { up: [-90, 30], hit: [30, 60], fol: [18, 44] } },
  'shang:chenqi': { file: 'chenqi', height: 124, side: 'shang', shadow: [32, 6, 0.4], attack: { up: [-100, 20], hit: [36, 50], fol: [22, 36] } },
  'shang:lvyue': { file: 'lvyue', height: 124, side: 'shang', shadow: [32, 6, 0.4], attack: { up: [-60, -20], hit: [20, 10], fol: [12, 6] } },
  'shang:huoling': { file: 'huoling', height: 124, side: 'shang', shadow: [30, 6, 0.4], attack: { up: [-80, 20], hit: [30, 50], fol: [18, 36] } },
  'shang:bianji': { file: 'bianji', height: 124, side: 'shang', shadow: [30, 6, 0.4], attack: { up: [-40, 55], hit: [30, 85], fol: [22, 80] } },
  'shang:zhangkui': { file: 'zhangkui', height: 124, side: 'shang', shadow: [32, 6, 0.4], attack: { up: [-90, 40], hit: [34, 84], fol: [20, 70] } },
  'shang:gaolanying': { file: 'gaolanying', height: 112, side: 'shang', shadow: [28, 5, 0.4], attack: { up: [-80, 20], hit: [30, 50], fol: [18, 36] } },
  'shang:lurenjie': { file: 'lurenjie', height: 112, side: 'shang', shadow: [28, 5, 0.4], attack: { up: [-35, 62], hit: [30, 86], fol: [22, 80] } },
  'shang:leikun': { file: 'leikun', height: 112, side: 'shang', shadow: [28, 5, 0.4], attack: { up: [-100, 40], hit: [34, 84], fol: [20, 70] } },
  'shang:leipeng': { file: 'leipeng', height: 112, side: 'shang', shadow: [28, 5, 0.4], attack: { up: [-80, 10], hit: [40, 50], fol: [24, 36] } },
  'shang:daji': { file: 'daji', height: 93, side: 'shang', foot: true, robe: true, shadow: [18, 4, 0.35], attack: { up: [-60, 10], hit: [30, 40], fol: [18, 30] } },
  'shang:ximei': { file: 'ximei', height: 93, side: 'shang', foot: true, robe: true, shadow: [18, 4, 0.35], attack: { up: [-60, -10], hit: [24, 20], fol: [14, 12] } },
  'shang:wanggui': { file: 'wanggui', height: 93, side: 'shang', foot: true, robe: true, shadow: [16, 4, 0.35], attack: { up: [-40, -10], hit: [16, 10], fol: [10, 6] } },
  'hero:wuwang-afoot': { file: 'wuwang-afoot', height: 84, side: 'zhou', foot: true, shadow: [18, 4, 0.45], attack: { up: [40, -4], hit: [-30, 2], fol: [-14, 2] } },   // his spear is cut level: the thrust is the arm drawing back then driving forward, the spear kept near 0
  // 显圣 true forms (the general revealed as a god, temple-mural iconography in this hand): apparitions up to 2.6H
  'zhou:yangjian-true': { travel: true, file: 'yangjian-t2', height: 143, side: 'zhou', foot: true, shadow: [46, 8, 0.35], level: ['hound'], roll: { hound: [1.5, 0.25] }, limits: { head: [-3, 3], arm: [-36, 30], cloak: [-3, 4] }, attack: { up: [-32, 0], hit: [24, 0], fol: [10, 0] }, slide: { weapon: [0.95, -0.31, -14, 46] } },
  'zhou:nezha-true': { travel: true, spin: { r: 30 }, hands: { weapon2: [-8, 10, 0.04], ring: [-10, 22, 0.08], sword: [-10, 20, 0.12], brick: [-10, 22, 0.16], bell: [-6, 12, 0.22] }, file: 'nezha-t2', height: 124, side: 'zhou', foot: true, hover: 7, shadow: [26, 6, 0.3], attack: { up: [-14, -8], hit: [12, 10], fol: [6, 5] } },
  'zhou:huangfeihu-true': { travel: true, mounted: true, blow: { up: [-60, -20], hit: [25, 45], back: 14, fwd: 15 }, file: 'huangfeihu-t2', height: 143, side: 'zhou', shadow: [40, 8, 0.35], attack: { up: [-30, 20], hit: [20, 10], fol: [12, 6] } },
  'zhou:leizhenzi-true': { travel: true, pin: ['cloud'], gain: { torso: 0.6, thighN: 0.4, shinN: 0.4, thighF: 0.4, shinF: 0.4 }, file: 'leizhenzi-t2', height: 124, side: 'zhou', foot: true, hover: 19, shadow: [22, 5, 0.25], attack: { up: [-50, 20], hit: [30, 40], fol: [18, 28] } },
  'zhou:dengchanyu-true': { travel: true, mounted: true, limits: { arm2: [-15, 15] }, blow: { up: [-70, -30], hit: [30, 60], back: 14, fwd: 15 }, file: 'dengchanyu-t2', height: 143, side: 'zhou', shadow: [40, 8, 0.35], attack: { up: [-60, -10], hit: [22, 10], fol: [12, 6] } },
  'zhou:tuxingsun-true': { travel: true, file: 'tuxingsun-t2', height: 125, side: 'zhou', foot: true, shadow: [46, 8, 0.35], gain: { torso: 0.4, thighN: 0.4, thighF: 0.4 }, roll: { crest: [3, 0], surge: [2, 0.5] }, limits: { head: [-3, 3], arm: [-12, 14] }, attack: { up: [-10, 0], hit: [12, 0], fol: [6, 0] }, slide: { weapon: [1, 0, -10, 24] } },
  'zhou:zhenglun-true': { travel: true, mounted: true, blow: { up: [-90, -30], hit: [15, 60], back: 15, fwd: 15, twice: 0.36 }, file: 'zhenglun-t2', height: 143, side: 'zhou', shadow: [40, 8, 0.35], attack: { up: [-60, 10], hit: [32, 40], fol: [20, 28] } },
  'zhou:jiangziya-true': { travel: true, mounted: true, blow: { up: [-80, 15], hit: [20, 75], back: 15, fwd: 15 }, file: 'jiangziya-t2', height: 143, side: 'zhou', shadow: [40, 8, 0.35], attack: { up: [-50, -20], hit: [14, 22], fol: [8, 12] } },
  'zhou:huangtianhua-true': { travel: true, mounted: true, blow: { up: [-90, -30], hit: [15, 60], back: 13, fwd: 15 }, drop: ['nail'], file: 'huangtianhua-t2', height: 143, side: 'zhou', shadow: [40, 8, 0.35], attack: { up: [-70, 10], hit: [36, 45], fol: [22, 32] } },
  'zhou:longji-true': { travel: true, mounted: true, birdMount: { swing: 22, step: 0.55 }, blow: { up: [-80, -40], hit: [20, 50], back: 14, fwd: 14 }, file: 'longji-t2', height: 143, side: 'zhou', shadow: [40, 8, 0.35], attack: { up: [-50, -20], hit: [24, 10], fol: [14, 6] } },
  // the 华盖 over him is not drawn (user, 2026-11-26: an umbrella over his head is ugly and abrupt); chariot canopies stay
  'hero:wuwang': { file: 'wuwang', drop: ['canopy'], height: 112, side: 'zhou', shadow: [26, 6, 0.45], bannerSway: 0.35, motion: true,
    // the hand's weapon, one part each (w_*); keyframes of shoulder (armU), elbow (armF), the weapon in the hand (w), the torso's lean and the head.
    // Angles add down the arm: the weapon's angle on screen is armU + armF + w (+ torso). ride: the carry at the gallop.
    weapons: {
      spear: { part: 'w_spear', reach: 105, hand: 0.31, ride: { armU: 0, armF: -10, w: -10 }, wind: { torso: -8, head: 4, armU: 55, armF: -55, w: -2 }, hit: { torso: 12, head: -8, armU: -75, armF: 70, w: -8 }, fol: { torso: 7, head: -4, armU: -50, armF: 45, w: -4 } },
      halberd: { part: 'w_halberd', reach: 70, hand: 0.45, ride: { armU: -10, armF: -20, w: -55 }, wind: { torso: -14, head: 6, armU: -70, armF: -50, w: -40 }, hit: { torso: 20, head: -8, armU: -75, armF: 55, w: 42 }, fol: { torso: 12, head: -3, armU: -30, armF: 45, w: 70 } },
      glaive: { part: 'w_glaive', reach: 85, hand: 0.38, ride: { armU: -10, armF: -20, w: -55 }, wind: { torso: -13, head: 5, armU: -65, armF: -45, w: -50 }, hit: { torso: 16, head: -6, armU: -70, armF: 55, w: 40 }, fol: { torso: 10, head: -3, armU: -25, armF: 40, w: 65 } },
      bow: { part: 'w_bow', tip: 'grip', ride: { armU: -10, armF: -10, w: 80 }, wind: { torso: 6, head: -2, armU: -88, armF: 84, w: 90 }, hit: { torso: -10, head: 4, armU: -62, armF: 48, w: 112 }, fol: { torso: -4, armU: -40, armF: 30, w: 100 } },
      steelWhip: { part: 'w_whip', reach: 55, hand: 0.55, tip: 'left', ride: { armU: -10, armF: -20, w: 160 }, wind: { torso: -10, head: 4, armU: -70, armF: -50, w: 150 }, hit: { torso: 14, head: -6, armU: -60, armF: 50, w: 210 }, fol: { torso: 8, armU: -20, armF: 30, w: 230 } },
    } },
};

// drop: part ids not drawn at all (a figure's prop that could be taken for another's mark, e.g. 黄飞虎's 华盖)
function puppetOf(meta, img, layer, paper, drop, fan) {
  // a dropped part is left out of the puppet itself, so it neither draws nor widens the figure's bounds
  const parts = meta.parts.filter((p) => p.layer === layer && !(drop && drop.includes(p.id))).map((p, i) => {
    const cv = document.createElement('canvas'); const [x, y, w, h] = p.rect;
    cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.drawImage(img, x, y, w, h, 0, 0, w, h);
    if (paper) { c.globalCompositeOperation = 'multiply'; c.fillStyle = paper; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(img, x, y, w, h, 0, 0, w, h); }   // the dye in the paper, as the baked sheets are
    return { id: p.id, parent: p.parent && meta.parts.find((q) => q.id === p.parent && q.layer === layer) ? p.parent : null, at: p.at, z: p.z, rot: 0, cv, ox: p.o[0], oy: p.o[1], w, h, i };
  });
  if (fan && fan.twin) for (const id of fan.ids.slice(0, -1)) { const p = parts.find((q) => q.id === id); if (p) parts.push({ ...p, id: id + 'b', z: 1.5, i: parts.length }); }   // the open fan's twins (KEY_FIGURES fan): the same image, another part
  const byId = Object.fromEntries(parts.map((p) => [p.id, p]));
  const depth = (p) => (p.parent ? 1 + depth(byId[p.parent]) : 0);
  parts.sort((a, b) => depth(a) - depth(b));
  const order = parts.slice().sort((a, b) => a.z - b.z);
  return { parts, byId, order, feet: (meta.feet || []).filter((f) => byId[f.id]) };
}

// lowest point of the feet in a pose, unit scale, root at the origin
function lowest(pup, pose) {
  const M = solveS(pup, [1, 0, 0, 1, 0, 0], pose); let y = -1e9;
  for (const f of pup.feet) y = Math.max(y, apply(M[f.id], f.pt[0], f.pt[1])[1]);
  return y;
}

// ------------------------------------------------------------------ poses
// angles in degrees, positive turns clockwise on screen (the figure faces right): + on a leg swings the hoof back.
const S = (t) => Math.sin(t * Math.PI * 2);
const idlePose = (t) => ({
  mount: { body: 0.6 * S(t), tail: 5 * S(t + 0.2), legA: 0, legA2: 0, mwingN: 6 * S(t), mwingF: -6 * S(t + 0.1), $bob: 1.2 * S(t) },
  rider: { torso: 1 * S(t + 0.1), head: -2 * S(t + 0.3), arm: 3 * S(t + 0.2), weapon: -2 * S(t + 0.25), cloak: 4 * S(t + 0.4), plume: 8 * S(t + 0.5), banner: 6 * S(t + 0.45), flag: 6 * S(t + 0.45), whip2: 3 * S(t + 0.3) },
});
// a walking trot: diagonal pairs (A with D, B with C). The lifted fore leg (A) plants by unbending its knee.
const movePose = (t) => {
  const a = S(t), b = S(t + 0.5);
  return {
    mount: { mwingN: 22 * S(t), mwingF: -22 * S(t + 0.08), body: 1.6 * S(2 * t + 0.1), tail: 8 + 6 * S(2 * t), legA: -16 * a - 4, legA2: Math.max(0, -a) * -34 + 6, legB: -18 * b, legC: 18 * b, legD: 18 * a, $bob: 3 * Math.abs(S(t + 0.12)) },
    rider: { torso: 2 * S(2 * t + 0.35), head: -1.5 * S(2 * t + 0.5), arm: 4 * S(2 * t + 0.4), weapon: -3 * S(2 * t + 0.45), cloak: 10 + 5 * S(2 * t + 0.5), plume: 18 + 8 * S(2 * t + 0.6), banner: 14 + 7 * S(2 * t + 0.55), flag: 14 + 7 * S(2 * t + 0.55), whip2: 4 * S(2 * t + 0.4) },
  };
};
// the attack: gathered (arm up and back, the mount checks), the blow, the follow-through. Each figure gives its own
// arm and weapon angles [arm, weapon] for the three, because the weapons are held differently (upright dao and axe,
// a raised whip, a level staff); the default is the overhead chop of an upright blade.
const CHOP = { up: [-95, 45], hit: [30, 80], fol: [18, 66] };
const attackPoses = ({ up, hit, fol } = CHOP) => [
  // gathered: the mount rears, forelegs up, the rider leans back with the weapon high: readable from across the screen
  { mount: { body: -17, legA: -62, legA2: -44, legB: -48, legC: 16, legD: 12, tail: 20 }, rider: { torso: -15, head: -6, arm: up[0], weapon: up[1], cloak: 20, plume: 34, banner: 24, whip2: -40 } },
  // the blow: the mount comes down and lunges, the rider thrown forward
  { mount: { body: 8, legA: 26, legA2: 0, legB: 28, legC: -26, legD: -18, tail: 22 }, rider: { torso: 17, head: 8, arm: hit[0], weapon: hit[1], cloak: 30, plume: 40, banner: 32, whip2: 44 }, run: 0.14 },
  { mount: { body: 4, legA: 12, legA2: 0, legB: 14, legC: -12, legD: -8, tail: 14 }, rider: { torso: 9, head: 4, arm: fol[0], weapon: fol[1], cloak: 20, plume: 28, banner: 20, whip2: 26 }, run: 0.1 },
];
const hurtPoses = [{ mount: { body: -9, legA: -36, legA2: -28, legB: -22, legC: 10, legD: 6, tail: -6 }, rider: { torso: -16, head: -12, arm: -20, weapon: -12, cloak: -10, plume: -20, banner: -14, flag: -14, whip2: -16 } }];
// the fall: struck, thrown backward out of the saddle, down; the mount rears and bolts forward out of the picture.
// off: the rider's root [back, down, -] as shares of the mount's height; run: the mount's run forward (share), fade: its alpha.
const fallPoses = [
  { mount: { body: -12, legA: -40, legA2: -30, legB: -30, legC: 14, legD: 12, tail: -4 }, rider: { torso: -30, head: -18, arm: -56, weapon: -36, cloak: -20, plume: -30, banner: -6, whip2: -30 } },
  { mount: { body: -22, legA: -56, legA2: -40, legB: -44, legC: 26, legD: 20, tail: 10 }, rider: { torso: -72, head: -24, arm: -96, weapon: -50, cloak: -40, plume: -50, banner: 60, whip2: -60 }, off: [-0.5, 0.5], run: 0.15 },
  { mount: movePose(0.25).mount, rider: { torso: -92, head: -4, arm: -110, weapon: -70, cloak: -70, plume: -70, banner: 92, whip2: -90 }, off: [-0.7, 1], run: 0.75, mfade: 0.6 },
  { mount: movePose(0.6).mount, rider: { torso: -92, head: 2, arm: -112, weapon: -74, cloak: -72, plume: -72, banner: 94, whip2: -92 }, off: [-0.7, 1], run: 1.6, mfade: 0 },
];
// ---- figures on foot (the 魔家 brothers, 辛环): one puppet, root `torso` at the hips. Legs: thighN/shinN (near),
// thighF/shinF (far); arms: arm → weapon (near), arm2 → item2 (far); wingN/wingF for a flyer.
const footIdle = (t) => ({ torso: 1.2 * S(t), head: -2 * S(t + 0.3), arm: 3 * S(t + 0.2), weapon: -2 * S(t + 0.25), arm2: -3 * S(t + 0.1), item2: 2 * S(t + 0.3),
  thighN: 0, shinN: 0, thighF: 0, shinF: 0, cloak: 4 * S(t + 0.4), plume: 8 * S(t + 0.5), wingN: 8 * S(t), wingF: -8 * S(t + 0.1), $bob: 1.2 * S(t) });
const footMove = (t) => { const a = S(t), c = Math.cos(t * Math.PI * 2);
  return { torso: 3 + 1.5 * S(2 * t), head: -2 * S(2 * t + 0.3), arm: -10 * a, weapon: 4 * a, arm2: 12 * a, item2: -4 * a,
    thighN: -26 * a, shinN: Math.max(0, c) * 34, thighF: 26 * a, shinF: Math.max(0, -c) * 34, cloak: 12 + 6 * S(2 * t), plume: 18 + 8 * S(2 * t + 0.5),
    wingN: 26 * S(2 * t), wingF: -26 * S(2 * t + 0.1), $bob: 3 * Math.abs(S(t + 0.25)) }; };
const footAttack = ({ up, hit, fol } = CHOP) => [
  { torso: -16, head: -8, arm: up[0], weapon: up[1], arm2: 36, item2: 12, thighN: -10, shinN: 16, thighF: 22, shinF: 8, cloak: 16, plume: 30, wingN: -50, wingF: 40 },
  { torso: 18, head: 8, arm: hit[0], weapon: hit[1], arm2: -36, item2: -12, thighN: -40, shinN: 2, thighF: 34, shinF: 24, cloak: 28, plume: 38, wingN: 40, wingF: -40, $run: 0.16 },
  { torso: 8, head: 3, arm: fol[0], weapon: fol[1], arm2: -18, item2: -6, thighN: -26, shinN: 6, thighF: 24, shinF: 14, cloak: 16, plume: 24, wingN: 14, wingF: -14 },
];
const footHurt = [{ torso: -18, head: -14, arm: -30, weapon: -10, arm2: 30, item2: 10, thighN: 10, shinN: 20, thighF: -14, shinF: 10, cloak: -12, plume: -20, wingN: -30, wingF: 30 }];
const footFall = [
  { torso: -24, head: -16, arm: -60, weapon: -20, arm2: 40, item2: 20, thighN: 16, shinN: 26, thighF: -10, shinF: 30, cloak: -20, plume: -30, wingN: -40, wingF: 40 },
  { torso: -55, head: -18, arm: -90, weapon: -40, arm2: 60, item2: 30, thighN: 30, shinN: 40, thighF: 10, shinF: 50, cloak: -40, plume: -50, wingN: -60, wingF: 50, $lie: true },
  { torso: -88, head: -4, arm: -110, weapon: -60, arm2: 80, item2: 40, thighN: 12, shinN: 10, thighF: 4, shinF: 16, cloak: -70, plume: -70, wingN: -80, wingF: 70, $lie: true },
  { torso: -90, head: 2, arm: -112, weapon: -64, arm2: 82, item2: 42, thighN: 10, shinN: 8, thighF: 2, shinF: 14, cloak: -72, plume: -72, wingN: -84, wingF: 74, $lie: true },
];
const footStates = (F) => ({ idle: Array.from({ length: 4 }, (_, i) => ({ mount: {}, rider: footIdle(i / 4) })), move: Array.from({ length: 8 }, (_, i) => ({ mount: {}, rider: footMove(i / 8) })),
  attack: footAttack(F.attack).map((r) => ({ mount: {}, rider: r })), hurt: footHurt.map((r) => ({ mount: {}, rider: r })), fall: footFall.map((r) => ({ mount: {}, rider: r })) });

const statesFor = (F) => {
  if (F.still) { const R0 = [{ mount: {}, rider: {} }]; return { idle: R0, move: R0, attack: R0, hurt: R0, fall: R0, walk: R0, gallop: R0, stand: R0, windup: R0, strike: R0, dead: R0 }; }
  const S2 = F.foot ? footStates(F) : { idle: Array.from({ length: 4 }, (_, i) => idlePose(i / 4)), move: Array.from({ length: 8 }, (_, i) => movePose(i / 8)),
    attack: attackPoses(F.attack), hurt: hurtPoses, fall: fallPoses };
  // a mount drawn with straight forelegs (no lifted leg in the picture): when the leg swings forward the hoof folds back at the knee
  if (F.spread != null) { const W = S2.attack[0]; S2.attack = [{ ...W, rider: { ...W.rider, banner: F.spread } }, ...S2.attack.slice(1)]; }   // 孔宣: the gathered frame raises his five-coloured train
  if (F.bannerSway != null) for (const L of Object.values(S2)) for (const P of L) if (P.rider && P.rider.banner != null) P.rider = { ...P.rider, banner: P.rider.banner * F.bannerSway };   // a tall standard sways less
  if (F.straightFore) for (const L of Object.values(S2)) for (const P of L) if (P.mount && P.mount.legA != null) P.mount = { ...P.mount, legA2: Math.max(0, -P.mount.legA) * 1.1 };
  if (F.attack2) S2.attack = S2.attack.map((P, i) => ({ ...P, rider: { ...P.rider, arm2: F.attack2[i] } }));   // both hands strike
  return { ...S2, walk: S2.move, gallop: S2.move, stand: S2.idle, windup: S2.attack.slice(0, 1), strike: S2.attack.slice(1), dead: S2.fall };
};
const STATES = statesFor({});

/** Which key figure draws a general (art/index.js): his true form's figure when he is in it and it has loaded, else his own
 *  generated figure, else '-' (draw nothing: the figure is known but not in yet, after a failed load and while it is retried),
 *  never the code cartoon while generated art is in use; '' when there are no key figures (the code puppets stand in).
 *  has(key): loaded; known(key): this folder has it. */
export function generalFigureKey(u, has, known) {
  if (!u || u.kind !== 'general' || !has) return '';
  const t = 'zhou:' + u.general + '-true', b = 'zhou:' + u.general;
  if (u.trueForm && has(t)) return t;
  if (has(b)) return b;
  return known && (known(t) || known(b)) ? '-' : '';
}

export async function loadKeyFigures(keys = Object.keys(KEY_FIGURES), { base = BASE, suffix = '', paper = null, dev = (typeof devicePixelRatio === 'number' ? devicePixelRatio : 1) * 1.25 } = {}) {   // dev: device px per game px at the closest zoom the camera uses (dpr x 1.25)   // base/suffix: a review copy at another resolution; paper: '#EFE7D6' multiplies the parts into the paper at load (the game; the review sheets do it per layer)
  const figs = {};
  if (/[?&]drawcheck=nolive/.test((globalThis.location && location.search) || '')) keys = keys.filter((k) => k.startsWith('hero:'));   // the draw check's own test: no live key figure but the hero
  // one figure: its atlas fetched and cut; n > 0 is a retry (the query keeps a cached broken answer out)
  async function loadOne(key, n = 0) {
    const F = KEY_FIGURES[key], q = n ? '?r=' + n : '', res = await fetch(base + F.file + suffix + '.json' + q); if (!res.ok) throw new Error('json ' + res.status); const meta = await res.json();
    const img = new Image(); img.src = base + F.file + suffix + '.webp' + q; await img.decode();
    const mount = puppetOf(meta, img, 'mount', paper, F.drop), rider = puppetOf(meta, img, 'rider', paper, F.drop, F.fan);
    // measure: rider's head top above the ground in the idle pose, to set the game scale
    const fig = { F, meta, mount, rider, seat: meta.seat, scale: 1, states: statesFor(F), foot: !!F.foot, eye: !!rider.byId.eyeOpen };
    const g = groundDrop(fig, STATES.idle[0]); const top = headTop(fig, STATES.idle[0]);
    fig.scale = F.height / (g - top);
    sharpen(fig, dev);
    for (const pup of [fig.mount, fig.rider]) for (const p of pup.parts) { p.uid = UID++; p.skin = skinOf(p); }   // after sharpen: uv in the final canvas px
    return fig;
  }
  // a dropped request or a failed decode is tried again (a figure that never loads leaves only that figure without its art,
  // and art/index.js then draws a general's other generated form or nothing, never the code cartoon; tester 2026-11-26)
  const failed = new Set(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function tryLoad(key, tries, from = 0) { for (let n = from; n < from + tries; n++) { try { if (n > from) await wait(n === from + 1 ? 400 : 1500); figs[key] = await loadOne(key, n); failed.delete(key); return true; } catch (e) { if (n === from + tries - 1) { failed.add(key); console.warn('key figure ' + key + ' not loaded (' + (n + 1) + ' tries): ' + (e && e.message)); } } } return false; }
  await Promise.all(keys.map((key) => tryLoad(key, 3)));
  const TAU = Math.PI * 2, frac = (v) => v - Math.floor(v);
  const seen = new Map();
  const lastSt = new Map(), strikes = new Map();
  const planted = new Map();   // unit id -> the feet ({ foot, v }) that came down since art/index.js last asked (KEY_FIGURES earth: 土行孙's churned earth, render-spike)
  const diveAt = new Map();   // a flyer's dive (雷震子's thunderDive, from art/index.js onEvent via live.dive): the art clock when the rules began it
  const windAt = new Map(), stoneAt = new Map();   // 袁洪's wind ([out|back, since]) and stone (since) by unit id
  const gaitAt = new Map();   // unit id -> { d: ground covered (px), x, y } (legs figures)
  const formAt = new Map();   // unit id -> the time his true form was first seen (drawUnit's crossfade)
  const lastPos = new Map();   // unit id -> [x, y, time, smoothed speed]   // unit id -> [state, time it left a wind-up]: a named foe's pattern ends its wind-up with no 'attack' state, so the blow is played here   // unit id -> 'under' while it is under the earth, then the time it came up
  const queue = Object.values(figs).flatMap((f) => [...f.mount.parts, ...f.rider.parts].map((p) => p.cv));
  let retries = 0;
  return {
    /** Upload part images to a GL context ahead of need, at most n a call (ctx.prewarm from art/render/glctx.js); true when all are done. */
    /** Upload one figure's part images, and his other forms' (KEY_FIGURES forms), ahead of his arrival (art.warm(kind) from the page, ~25 s before a boss comes): n a call; true when done. */
    warm(ctx, key, n = 24) { const f = figs[key]; if (!f || !ctx || !ctx.prewarm) return true; f._w = f._w || [...new Set([f, ...Object.values(f.F.forms || {}).map((k) => figs[k]).filter(Boolean)].flatMap((g) => [...g.mount.parts, ...g.rider.parts].map((p) => p.cv)))]; for (let i = 0; i < n && f._w.length; i++) ctx.prewarm(f._w.pop()); return !f._w.length; },
    prewarm(ctx, n = 12) { if (!ctx || !ctx.prewarm) return true; for (let i = 0; i < n && queue.length; i++) ctx.prewarm(queue.pop()); return !queue.length; },
    figs, states: STATES, has: (key) => !!figs[key],
    /** a figure this folder has (loaded or still to come): the page never draws a code puppet in its place */
    known: (key) => keys.includes(key),
    /** the figures that failed at load (after their retries) */
    failed: () => [...failed],
    /** try the failed figures again, a few seconds into the run; resolves to how many came in (their parts join the warm-up queue) */
    async retry() { let got = 0; for (const key of [...failed]) if (await tryLoad(key, 2, 10 + (retries++) * 2)) { got++; const f = figs[key]; for (const p of [...f.mount.parts, ...f.rider.parts]) queue.push(p.cv); } return got; },
    /** For the art module: which frame a unit of the rules shows. Its states: walk, idle, windup, attack, skill, charge, stun, dead. */
    pick(key, u, now, x, y) {
      const st = u.state, t = u.stateT || 0, S = figs[key].states;
      switch (st) {
        case 'dead': return ['fall', Math.min(S.fall.length - 1, Math.floor(t / 0.14))];
        case 'windup': return ['windup', 0];
        case 'attack': case 'skill': return ['strike', Math.min(S.strike.length - 1, Math.floor(t / 0.14))];
        case 'stun': return ['hurt', 0];
        case 'walk': case 'charge': return ['move', Math.floor(frac((x * 0.9 + y * 0.6) / 260 + (u.id || 0) * 0.37) * S.move.length)];
        default: return ['idle', Math.floor(frac(now * 0.9 + (u.id || 0) * 0.29) * S.idle.length)];
      }
    },
    /** For the art module: the hero (武王) by his rules state; phase is his stride (0..1); edge > 0 draws his cinnabar hit edge behind him. */
    drawHero(ctx, key, h, X, Y, z, phase, now, edge = 0, edgeColour = '#B8321F', grow = 0.07, shadow = true, o = {}) {
      const fig = figs[key], S = fig.states, t = h.stateT || 0, flip = legible(o.face ?? (h.facing < 0 ? -1 : 1));
      let P;
      if (fig.F.motion) P = heroPose(fig, h, phase, now, o);
      else {
        let st = 'move', i = Math.floor(phase * S.move.length) % S.move.length;
        if (h.state === 'fall') { st = 'fall'; i = t < 0.35 ? 0 : t < 0.58 ? 1 : t < 0.78 ? 2 : 3; }
        else if (h.state === 'dash') { st = 'attack'; i = 1; }
        else if (h.state === 'hurt' && t < 0.12) { st = 'hurt'; i = 0; }
        else if (h.state === 'idle' || !h.moving) { st = 'idle'; i = Math.floor(frac(now * 0.9) * S.idle.length); }
        P = S[st][i % S[st].length];
      }
      if (edge > 0) {   // his silhouette in cinnabar, a little larger, behind him
        const n = Math.ceil(fig.F.height * 2.6 * z), c = this._edge || (this._edge = document.createElement('canvas'));
        if (c.width !== n) { c.width = n; c.height = n; } const e = c.getContext('2d'); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, n, n);
        drawFigure(e, fig, P, n / 2, n * 0.72, fig.scale * z, flip, 1); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = edgeColour; e.fillRect(0, 0, n, n);
        ctx.setTransform(1 + grow, 0, 0, 1 + grow, X - (n / 2) * (1 + grow), Y - n * 0.72 * (1 + grow) + n * 0.02); ctx.globalAlpha = edge; ctx.drawImage(c, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      }
      const sh = shadow && fig.F.shadow; if (sh && !P.off) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(30,26,22,${sh[2]})`); g.addColorStop(1, 'rgba(30,26,22,0)');
        ctx.setTransform(sh[0] * z * Math.max(0.3, Math.abs(flip)), 0, 0, sh[1] * z, X, Y + z); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); }
      const box = drawFigure(ctx, fig, P, X, Y, fig.scale * z, flip, 1);
      if (fig.F.weapons && fig._Mr && shadow) {   // the weapon's striking end this frame, for art/fx (heroWeapon): the far end of the cell, or the grip for the bow
        const w = (o.weapon && fig.F.weapons[o.weapon.id]) || fig.F.weapons.spear, p = fig.rider.byId[w.part], m = fig._Mr[w.part];
        if (p && m) { const lx = w.tip === 'grip' ? 0 : w.tip === 'left' ? p.ox : p.ox + p.w, ly = w.tip === 'grip' ? 0 : p.oy + p.h / 2; const [tx, ty] = apply(m, lx, ly);
          this.tip = { tipX: tx, tipY: ty, id: o.weapon ? o.weapon.id : 'spear', since: o.since ?? 9, blowAt: 0 }; } }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; return box;
    },
    /** For the art module: shadow and figure of a unit at screen (X, Y), scale z (the camera's zoom times the pixel ratio). */
    drawUnit(ctx, key, u, X, Y, z, now, x, y, alpha = 1, shadow = true, face = null, o = {}) {   // face: the eased facing (-1..1, art/index.js faceOf)
      const F0 = figs[key].F;
      // 袁洪 on the wind (KEY_FIGURES end 'bound', his clearWind: the rules' state 'gone'): his figure lifts and thins away over 0.3 s inside
      // render-spike's gusts, and when he is back it thickens in over 0.3 s on their closing swirl
      if (F0.riderLive && !o.windOut) { if (u.state === 'gone') { if (!windAt.has(u.id) || windAt.get(u.id)[0] !== 'out') windAt.set(u.id, ['out', now]); const t = now - windAt.get(u.id)[1];
          if (t >= 0.3) return null; return this.drawUnit(ctx, key, { ...u, state: 'idle', stateT: 1 }, X, Y - 30 * z * easeS(t / 0.3), z, now, x, y, alpha * (1 - easeS(t / 0.3)), false, face, { ...o, windOut: true }); }
        const w0 = windAt.get(u.id); if (w0 && w0[0] === 'out') windAt.set(u.id, ['back', now]); const w1 = windAt.get(u.id); if (w1 && w1[0] === 'back') { const t = now - w1[1]; if (t < 0.3) alpha *= easeS(t / 0.3); else windAt.delete(u.id); } }
      if (u.state === 'gone' || u.state === 'under') { if (u.state === 'under') seen.set(u.id, 'under'); return null; }   // on the wind, under the earth: the effects draw that
      // 纣王's end (KEY_FIGURES end 'tower'): from his fall (o.fallen) he is drawn as his held figure in the fire; it is still until 3.5 s,
      // lifts his face to the tower, and is covered 3.6-3.95 s (render-spike's beams over it). point() follows it (_swap)
      if (F0.end === 'tower') { const ek = F0.endFig, on = o.fallen != null && !!figs[ek]; figs[key]._swap = on ? ek : null;
        if (on) return o.fallen >= 3.95 ? null : this.drawUnit(ctx, ek, { ...u, state: 'idle', stateT: 1 }, X, Y, z, now, x, y, alpha * (1 - easeS((o.fallen - 3.6) / 0.35)), shadow, face, { ...o, held: o.fallen, fallen: null }); }
      let stoneT = -1; if (F0.forms && F0.forms.stone && u.guardT > 0 && figs[F0.forms.stone]) { key = F0.forms.stone; if (!stoneAt.has(u.id)) stoneAt.set(u.id, now); stoneT = now - stoneAt.get(u.id); } else stoneAt.delete(u.id);   // 袁洪 turned to a stone by the road
      // 孔宣's true form (u.form 'peacock' from the rules' transform, sim/campaign.js): timed from the first frame that shows it, under
      // render-spike's sweep: the rider fades out over 0.2-0.35 s, the peacock fades in over 0.35-0.55 s and unfurls (o.formT)
      if (F0.forms && F0.forms.peacock && figs[F0.forms.peacock]) {
        if (u.form === 'peacock') { if (!formAt.has(u.id)) formAt.set(u.id, now); } else formAt.delete(u.id);
        const ft = formAt.has(u.id) ? now - formAt.get(u.id) : -1;
        if (ft >= 0.35) { key = F0.forms.peacock; alpha *= easeS((ft - 0.35) / 0.2); o = { ...o, formT: ft - 0.35 }; z *= figs[key].F.grow || 1; }
        else if (ft >= 0.2) alpha *= 1 - easeS((ft - 0.2) / 0.15); }
      let rise = 1; if (!o.rising) { if (seen.get(u.id) === 'under') { seen.set(u.id, now); } const r0 = seen.get(u.id); if (typeof r0 === 'number') { rise = Math.min(1, (now - r0) / 0.45); if (rise >= 1) seen.delete(u.id); } }   // o.rising: the inner draw of the rise itself (it must not rise again)
      if (rise < 1) {   // coming up out of the ground: drawn lower and clipped at the ground line
        const h = figs[key].F.height * z; ctx.save(); ctx.beginPath(); ctx.rect(X - 4 * h, Y - 4 * h, 8 * h, 4 * h + 2 * z); ctx.clip();
        const b = this.drawUnit(ctx, key, { ...u, state: 'attack', stateT: 0.02 }, X, Y + (1 - rise) * h * 1.05, z, now, x, y, alpha, false, face, { ...o, rising: true }); ctx.restore(); return b; }
      { const L = lastSt.get(u.id); if (L && L[0] === 'windup' && u.state !== 'windup' && u.state !== 'charge' && u.state !== 'dead') lastSt.set(u.id, [u.state, now]); else if (!L || L[0] !== u.state) lastSt.set(u.id, [u.state, L && L[1] != null && now - L[1] < 0.6 ? L[1] : null]);
        const L2 = lastSt.get(u.id); if (L2[1] != null && now - L2[1] < 0.6 && u.state !== 'windup') u = { ...u, state: 'attack', stateT: now - L2[1] }; }
      if (!o.rising) { const L = lastPos.get(u.id), dt = L ? now - L[2] : 0;   // his speed on the ground, smoothed over ~0.15 s
        if (!L) lastPos.set(u.id, [x, y, now, 0]); else if (dt > 0.001) { const v = Math.hypot(x - L[0], y - L[1]) / dt, k = Math.min(1, dt / 0.15); L[3] += (v - L[3]) * k; L[0] = x; L[1] = y; L[2] = now; }
        o = { ...o, v: (lastPos.get(u.id) || [0, 0, 0, 0])[3] };
        // a figure with planted feet (KEY_FIGURES legs): the ground he has covered, so his step is keyed to it (a jump of the rules is not a step)
        if (figs[key].F.legs || figs[key].F.wheels || figs[key].F.spin || figs[key].F.wings || figs[key].F.robe || figs[key].F.mounted) { const G0 = gaitAt.get(u.id) || { d: 0, x, y, t: now, v: 0, acc: 0, c: 0, cv: 0 }, dd = Math.hypot(x - G0.x, y - G0.y), dt = Math.min(0.1, Math.max(0, now - G0.t));
          G0.d += dd < 40 ? dd : 0; G0.x = x; G0.y = y; G0.t = now;
          // the gait's phase, accumulated at each moment's own step (a step that grows with speed must not jump the feet)
          { const LG = legGeom(figs[key]); if (LG && dd < 40) { const p0 = G0.ph || 0; G0.ph = p0 + dd / (2 * legStep(LG, o.v || 0).S * figs[key].scale);
            // a foot comes down where its stance begins (legsPose: the near foot at each whole cycle, the far foot half a cycle on)
            if (figs[key].F.earth && (o.v || 0) > 12 && u.state !== 'stun') { const L0 = planted.get(u.id) || [];
              if (Math.floor(G0.ph) > Math.floor(p0)) L0.push({ foot: 'N', v: o.v || 0 }); if (Math.floor(G0.ph + 0.5) > Math.floor(p0 + 0.5)) L0.push({ foot: 'F', v: o.v || 0 }); if (L0.length) planted.set(u.id, L0.slice(-4)); } } }
          // his acceleration (smoothed) and the cloth's spring: cape, plume and tassel are blown back with speed, swing on a start or a stop, and settle
          if (dt > 0) { const v1 = o.v || 0, a1 = (v1 - G0.v) / dt; G0.acc += (a1 - G0.acc) * Math.min(1, dt / 0.12); G0.v = v1;
            const tgt = 16 * Math.min(1, v1 / 260) - 0.025 * G0.acc; G0.cv += (90 * (tgt - G0.c) - 11 * G0.cv) * dt; G0.c += G0.cv * dt; }
          // on wheels (哪吒): the wheels' turn from the ground covered (never faster than 10 degrees a frame, so the eight spokes never
          // seem to turn back), a slow turn while he hovers; the body's bob and the cloth's wave, each at its own rate for his speed
          const WH = figs[key].F.wheels || figs[key].F.spin;
          if (WH) { const s1 = Math.min(1, (o.v || 0) / 220), r = WH.r * figs[key].scale; G0.sa = (G0.sa || 0) + Math.min((dd < 40 ? dd : 0) / r + 1.2 * dt, 10.5 * dt);
            G0.bp = (G0.bp || 0) + dt * (0.45 + 1.15 * s1); G0.wp = (G0.wp || 0) + dt * (2.2 + 5.5 * s1); }
          if (figs[key].F.wings) G0.fp = (G0.fp || 0) + dt * (1.1 + 1.5 * Math.min(1, (o.v || 0) / 220));   // the wings' beat, at its rate for his speed
          gaitAt.set(u.id, G0); o = { ...o, gait: G0.d, ph: G0.ph, acc: G0.acc, cloth: G0.c, spin: G0.sa, bph: G0.bp, wph: G0.wp, fph: G0.fp }; } }
      // a true form's strike: the time of his last cast and the period between casts (strikes: id -> [cast, period]), so the
      // blow travels on past the rules' 0.3 s attack state and he gathers a little before the next one is due
      if ((figs[key].F.glide || figs[key].F.travel || figs[key].F.legs || figs[key].F.wheels || figs[key].F.wings || figs[key].F.robe || figs[key].F.mounted) && !o.rising) { const r = strikes.get(u.id), st0 = now - (u.stateT || 0);
        if (u.state === 'attack' && (!r || st0 - r[0] > 0.35)) strikes.set(u.id, [st0, r ? Math.min(2, Math.max(0.4, st0 - r[0])) : 0]);
        const r2 = strikes.get(u.id); if (r2) { let sk = now - r2[0]; const d = sk - r2[1];
          if (sk >= 0.7 && r2[1] && d > -0.22 && d < 0.35) { const f = d < 0 ? 0.6 * (d + 0.22) / 0.22 : d < 0.15 ? 0.6 : 0.6 * Math.max(0, 1 - (d - 0.15) / 0.2); sk = -0.22 + 0.25 * f; }
          o = { ...o, strike: sk }; } }
      if (figs[key].F.wings && diveAt.has(u.id)) { const dv = now - diveAt.get(u.id); if (dv >= 0 && dv < 0.6) o = { ...o, dive: dv }; else if (dv >= 0.6) diveAt.delete(u.id); }   // the dive's own clock (flyPose)
      const fig = figs[key]; let P = fig.F.held ? { mount: {}, rider: heldPose(fig, u, now, o) } : fig.F.legs ? legsPose(fig, unitPose(fig, u, now, x, y, o), u, now, o) : fig.F.wheels ? wheelsPose(fig, unitPose(fig, u, now, x, y, o), u, now, o) : fig.F.wings ? flyPose(fig, unitPose(fig, u, now, x, y, o), u, now, o) : fig.F.robe ? robedPose(fig, unitPose(fig, u, now, x, y, o), u, now, o) : fig.F.mounted ? mountedPose(fig, unitPose(fig, u, now, x, y, o), u, now, x, y, o) : fig.F.riderLive ? riderPose(fig, unitPose(fig, u, now, x, y, o.fallen != null && fig.F.end ? { ...o, fallen: null } : o), u, now, x, y, o) : unitPose(fig, u, now, x, y, o), st = u.state === 'dead' && o.fallen == null ? 'fall' : '', sh = shadow && fig.F.shadow, flip = legible(face ?? (u.facing < 0 ? -1 : 1));
      if (sh && st !== 'fall') { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(30,26,22,${sh[2]})`); g.addColorStop(0.6, `rgba(30,26,22,${sh[2] * 0.6})`); g.addColorStop(1, 'rgba(30,26,22,0)');
        ctx.setTransform(sh[0] * z, 0, 0, sh[1] * z, X, Y + z); ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); }
      if (fig.F.end === 'bound' && o.fallen != null) alpha *= 1 - easeS((o.fallen - BOUND_FLASH - 0.02) / 0.08);   // into the ink, over the frames of the flash (gone by 2.03 s)
      // his stone comes down the last of its fall inside render-spike's burst and lands with weight: dropped, squashed on the ground, settled
      if (stoneT >= 0 && stoneT < 0.6) { const fallK = 1 - easeS(Math.min(1, stoneT / 0.18)), land = stoneT > 0.18 ? Math.sin(Math.PI * Math.min(1, (stoneT - 0.18) / 0.32)) * (1 - (stoneT - 0.18) / 0.42) : 0;
        P = { ...P, rider: { ...P.rider, $bob: -0.22 * fallK * fig.F.height / fig.scale, $sq: { torso: [1 + 0.07 * land, 1 - 0.1 * land] } } }; }
      const box = drawFigure(ctx, fig, o.eye && fig.eye ? { ...P, rider: { ...P.rider, $eye: 1 } } : P, X, Y, fig.scale * z, flip, alpha); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; return box;
    },
    /** a named point of the figure (the atlas json's anchors: 'eye', 'head') as it was in this figure's last draw, in the context's px; null if none */
    /** a flyer's dive began now (art/index.js on the rules' generalSkill thunderDive): his stoop is keyed to it (flyPose, o.dive) */
    dive(id, t) { if (id != null) diveAt.set(id, t); },
    /** the feet ({ foot: 'N' | 'F', v: his speed, px/s }) of this unit that came down since the last call (figures with KEY_FIGURES earth); art/index.js turns each into a footPlant for the effects */
    planted(id) { const L0 = planted.get(id); if (!L0) return NOFEET; planted.delete(id); return L0; },
    point(key, name) { let f = figs[key]; if (f && f._swap && figs[f._swap]) f = figs[f._swap]; const a = f && f._Mr && (f.meta.anchors || []).find((q) => q.name === name), m = a && f._Mr[a.id]; return m ? apply(m, a.pt[0], a.pt[1]) : null; },
    count: (key, state) => ((figs[key] ? figs[key].states : STATES)[state] || []).length,
    /** paint frame i of a state with the ground point at (x, y). flip -1 faces left. px multiplies the game scale. */
    draw(ctx, key, state, i, x, y, { flip = 1, px = 1, alpha = 1 } = {}) {
      const fig = figs[key], frames = fig && fig.states[state]; if (!frames) return false;
      const P = frames[i % frames.length];
      const box = drawFigure(ctx, fig, P, x, y, fig.scale * px, flip, alpha);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; return box;   // truthy: the box [left, top, right, bottom] in the context's px
    },
  };
}

// ---- the hero's motion, built each frame (motion.js): the gallop from his speed and stride, the rider's seat and lean, the weapon's
// beats from the rules' weapon (o.weapon = g.build.weapon {id, cd}; o.since = seconds since its last cast; o.reach = a foe in reach),
// cloth that trails with speed and snaps on a blow, hurt and the fall.
function heroPose(fig, h, phase, now, o) {
  const F = fig.F, st = h.state, t = h.stateT || 0;
  if (st === 'fall') {   // the old fall frames, with the arm and weapon of the new rig
    const L = fig.states.fall, P = L[t < 0.35 ? 0 : t < 0.58 ? 1 : t < 0.78 ? 2 : 3], W = F.weapons[(o.weapon && o.weapon.id) || 'spear'] || F.weapons.spear;
    return { ...P, rider: { ...P.rider, armU: -60, armF: -40, [W.part]: -30, $hide: hideBut(F, W.part) } };
  }
  const speed = st === 'dash' ? 420 : h.moving ? Math.hypot(h.vx || 0, h.vy || 0) : 0, still = speed < 8, g = Math.min(1, speed / 300), cry = !!h.fullCry;
  const mount = mountPose(phase, speed, cry, still);
  if (still) { const b = Math.sin(now * 2.2); mount.neck = -2 + 3 * Math.sin(now * 0.7) * Math.sin(now * 1.9); mount.tail = -6 + 5 * Math.sin(now * 1.3); mount.body = 0.4 * b; mount.$bob = 0.8 * b; }
  // the rider: sits into the stride (the seat moves with the body; he absorbs half the rock), leans into speed
  const rock = Math.sin((phase + 0.1) * Math.PI * 2);
  const R = { torso: 4 * g + (cry ? 3 : 0) - mount.body * 0.6 + 1.5 * g * rock, head: -2 * g - 1.2 * g * rock, legN: 5 * g * Math.sin(phase * Math.PI * 2 + 1), legF: -4 * g * Math.sin(phase * Math.PI * 2 + 1) };
  // the weapon
  const w = o.weapon || { id: 'spear', cd: 9 }, W = F.weapons[w.id] || F.weapons.spear;
  const beat = weaponBeat(w.id, o.reach ? w.cd : 9, o.since ?? 9), A = W[beat[0]], B = W[beat[1]], wp = lerpPose(A, B, beat[2]);
  const T = WEAPON_TIME[w.id] || WEAPON_TIME.spear, sn = o.since ?? 9, snap = sn < T.F + T.R ? 1 - sn / (T.F + T.R) : 0;
  R.torso += wp.torso || 0; R.head += (wp.head || 0) - (wp.torso || 0) * 0.5;   // the head stays on the foe while the body works
  R.armU = wp.armU; R.armF = wp.armF + 4 * g * rock; R.hand = 0; R[W.part] = wp.w;
  if (st === 'dash') { mount.body = (mount.body || 0) - 4; R.torso += 8; }   // the spring: he lies along the neck
  const tr = trail(now, speed, snap); R.cloak = tr.cloak; R.plume = tr.plume; R.banner = tr.banner * (F.bannerSway ?? 1); R.canopy = -0.25 * (tr.banner * (F.bannerSway ?? 1)) - 2 * g;   // the 华盖 leans back a little with speed: his mark of shape (no general has one)
  // hurt (0.25 s): the blow throws him back, the horse checks and throws its head
  if (st === 'hurt') { const k = Math.max(0, 1 - t / 0.25), e = k * k * (3 - 2 * k);
    R.torso -= 16 * e; R.head -= 12 * e; R.armU -= 20 * e; R.cloak -= 14 * e; mount.body = (mount.body || 0) - 7 * e; mount.neck = (mount.neck || 0) - 16 * e; mount.legA = (mount.legA || 0) - 22 * e; mount.legB = (mount.legB || 0) - 14 * e; }
  R.$hide = hideBut(F, W.part);
  { // anticipation and weight: he gathers (the torso settles and widens, the horse sinks onto its haunches), then stretches into the blow
    const an = beat[1] === 'wind' ? beat[2] : beat[0] === 'wind' ? 1 - beat[2] : 0, st = beat[1] === 'hit' ? beat[2] : beat[0] === 'hit' ? 1 - beat[2] : 0;
    if (an || st) { R.$sq = { torso: [1 + 0.05 * an - 0.04 * st, 1 - 0.08 * an + 0.07 * st] }; mount.$sq = { body: [1 + 0.02 * an - 0.01 * st, 1 - 0.04 * an + 0.02 * st] }; } }
  // the drawn reach follows the rules' (SPEC-CAMPAIGN 2.4 × g.mods.area, read off the cast event): the weapon is drawn longer along its shaft
  { const base = W.reach, rp = o.reachPx || base; let k = base ? Math.min(2.2, Math.max(0.5, (rp / base) * (REACH_AT / F.height))) : 1;   // the weapons were sized for his blow to reach the rules' number at height REACH_AT   // the heavy whip blow's cast already carries its wider radius
    if (Math.abs(k - 1) > 0.001) R.$scale = { [W.part]: (k - W.hand) / (1 - W.hand) }; }
  const wave = { amp: 0.4 + 0.6 * g, phase: now * (3 + 2.5 * g) * 2, lean: 0, snap }; R.$wave = wave; mount.$wave = wave;
  return { mount, rider: R };   // no lunge of the whole figure: the blow's tip must sit at the rules' reach
}
// ---- every other live figure: the same standard, from the unit's rules state. o.warn = { shape, time } of the pattern he is
// winding up (art/index.js keeps it from the 'warn' event); u.actT counts down to the blow.
const frac = (v) => v - Math.floor(v);
const FREE = /^(weapon|w_\w+|hound|cloud|item2)$/;
const easeS = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
function lerpP(A, B, t) {   // two whole poses {mount, rider, run, off, mfade}
  const o = { mount: lerpPose(A.mount || {}, B.mount || {}, t), rider: lerpPose(A.rider || {}, B.rider || {}, t) };
  for (const k of ['run', 'mfade']) if (A[k] != null || B[k] != null) o[k] = (A[k] ?? (k === 'mfade' ? 1 : 0)) + ((B[k] ?? (k === 'mfade' ? 1 : 0)) - (A[k] ?? (k === 'mfade' ? 1 : 0))) * t;
  if (A.off || B.off) { const a = A.off || [0, 0], b = B.off || [0, 0]; o.off = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  if (B.rider && B.rider.$lie && t > 0.5) o.rider.$lie = true; else if (A.rider && A.rider.$lie && t <= 0.5) o.rider.$lie = true;
  return o;
}
// The gathering before a warned blow, by the kind of pattern (the warn event's shape), so each reads differently from across the field:
//  a charge down a lane: head down, a forefoot pawing, the weapon couched at the hero (no rearing)
//  a blast, breath or shout aimed forward (cone, glare): leaning in, the weapon levelled at the hero and held
//  something round himself (ring, rings, bands, wall, dark, guard, summon): upright, the weapon raised high over the head, the mount's head up
//  a burst at close range (blast, burst): crouched low, the weapon cocked back, the mount sunk on its haunches
//  a throw or a strike at a point (one, circles, pair, scatter, and anything else): the rear, the weapon high and back (the figure's own gathered frame)
const SHAPE_GROUP = { lane: 'lane', line: 'lane', charge: 'lane', rush: 'lane', cone: 'cone', glare: 'cone', ring: 'round', rings: 'round', bands: 'round', wall: 'round', dark: 'round', guard: 'round', summon: 'round', blast: 'burst', burst: 'burst' };
function gatherFor(F, A, shape, foot, now) {
  const at = F.attack || CHOP, g = SHAPE_GROUP[shape];
  if (g === 'lane') return foot ? { mount: {}, rider: { ...A[0].rider, torso: 16, head: -6, arm: at.hit[0] * 0.6, weapon: at.hit[1], thighN: -20, shinN: 18, thighF: 22, shinF: 10 } }
    : { mount: { body: 5, neck: 12, legA: -45 * Math.abs(Math.sin(now * 8)), legA2: 40, legB: 10, legC: -10, legD: -6, tail: 16 }, rider: { torso: 14, head: -6, arm: at.hit[0] * 0.6, weapon: at.hit[1] } };
  if (g === 'cone') return { mount: foot ? {} : { body: 3, neck: 8, legA: -8, legB: 6, tail: 10 }, rider: { ...(foot ? A[0].rider : {}), torso: 9, head: shape === 'glare' ? -12 : 4, arm: at.hit[0], weapon: at.hit[1], arm2: -20, item2: -10 } };
  if (g === 'round') return { mount: foot ? {} : { body: -5, neck: -14, legA: -10, legB: 4, tail: 6 }, rider: { ...(foot ? A[0].rider : {}), torso: -10, head: -8, arm: at.up[0] - 25, weapon: at.up[1] - 10, arm2: 40, item2: 20 } };
  if (g === 'burst') return { mount: foot ? {} : { body: 6, neck: 10, legA: 14, legA2: 30, legB: 12, legC: -14, legD: -10, tail: 20 }, rider: { ...(foot ? A[0].rider : {}), torso: 16, head: 2, arm: at.up[0] * 0.5 + 30, weapon: at.up[1] + 20, thighN: foot ? -10 : 0, shinN: foot ? 30 : 0, thighF: foot ? 20 : 0, shinF: foot ? 30 : 0 } };
  return A[0];
}
// a stage-final boss's fall in his duel (o.fallen: seconds into the rules' fall hold, art/index.js): struck (0-0.15 s), then the mount
// goes down (0.15-0.7 s): all four legs fold under it, so its feet-based ground drop brings its belly to the ground, tilted forward;
// the rider slumps over its neck, crown bowed, both whips hanging; a settle (0.7-1.0 s: a dip and back, where the effects' dust
// rises), then a slow breath until the soul rises (the fade is art/index.js's). On foot: the struck pose, held.
const COLLAPSE = { mount: { body: 18, legA: 100, legA2: 150, legB: 100, legB2: 150, legC: -90, legC2: 150, legD: -90, legD2: 150, tail: -20 },
  rider: { torso: 50, head: 38, arm: 105, weapon: 70, arm2: -165, whip2: -60, cloak: -25, plume: -50, banner: -10 } };
function fallenPose(fig, s, now) {
  const H = fig.states.hurt[0]; if (fig.foot) return s < 0.12 ? lerpP(fig.states.idle[0], H, easeS(s / 0.12)) : H;
  if (s < 0.15) return lerpP(fig.states.idle[0], H, easeS(s / 0.15));
  const q = Math.min(1, (s - 0.15) / 0.55), P = lerpP(H, COLLAPSE, q * q * (3 - 2 * q));   // he goes down
  const dip = s > 0.7 && s < 1 ? Math.sin(Math.PI * (s - 0.7) / 0.3) : 0, b = Math.sin(now * 2.1) * Math.min(1, Math.max(0, s - 1));
  P.mount.body += 4 * dip + 0.6 * b; P.rider.torso += 6 * dip + 1.5 * b; P.rider.head += 4 * dip + 1.2 * b; return P;
}
// a god's strike (true forms): his joints may turn only maxTurn, so the travel is his whole figure's. Rows: seconds from the
// cast, lean (deg, at the root), lunge (share of his height), lift (share of his height), squash [x, y]; the arm and weapon
// go rest, up, hit, fol, rest with them (F.attack). Gathered back and up, the blow forward and down, the follow-through, home.
const STRIKE = [[-0.22, 0, 0, 0, 1, 1], [0.03, -9, -0.03, 0.05, 1.04, 0.94], [0.1, 11, 0.14, -0.015, 0.95, 1.06], [0.3, 5, 0.09, 0, 1, 1], [0.7, 0, 0, 0, 1, 1]];
function godStrike(F, base, s, foot) {
  const at = F.attack || CHOP, W = [null, at.up, at.hit, at.fol, null], br = base.rider;
  let i = 0; while (i < STRIKE.length - 2 && s > STRIKE[i + 1][0]) i++;
  const a = STRIKE[i], b = STRIKE[i + 1], q = easeS(Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0])))), L = (j) => a[j] + (b[j] - a[j]) * q;
  const aw = (w, j) => (w ? w[j] : j ? br.weapon || 0 : br.arm || 0), A = (j) => aw(W[i], j) + (aw(W[i + 1], j) - aw(W[i], j)) * q;
  const rider = { ...br, arm: A(0), weapon: A(1), $sq: { torso: [L(4), L(5)] }, $lift: L(3) }, mount = { ...base.mount };
  if (foot) { rider.torso = (br.torso || 0) + L(1); rider.$run = L(2); }
  else { mount.body = (mount.body || 0) + 0.8 * L(1); mount.$lift = L(3); rider.torso = (br.torso || 0) + 0.4 * L(1); }
  return { mount, rider, run: foot ? 0 : L(2) };
}
// ---- the peacock (孔宣's true form, KEY_FIGURES bird): his own poses, angles on the rig (rigs/kongxuan-peacock.json) as drawn facing right:
// wingN / wingF up when positive, neck and head bow when positive, body rears back when negative, thighN / thighF swing the legs;
// $fan opens the fan (1: the near half-circle; below 0 folds it), $fanTurn turns it whole. The wind-up reads the pattern's shape:
// sweep and rings open the fan and turn it (tailFan, the five lights), circles raise the wings and shake them (featherRain), wings
// raise them both for the beat (wingBeat); the blow that follows is the same shape's release. stun: he staggers. o.formT: seconds
// since he showed (the fan unfurls). o.fallen: seconds into his duel fall, 准提's taking: he is held, head bowed, the fan folded,
// then rises with the column from 1.8 s (render-spike's taking: branch 0-0.8, cords 0.6-1.8, column 1.8-3.0).
// ---- planted feet (KEY_FIGURES legs: parts thighN/shinN/footN and thighF/shinF/footF, the user 11-29: generals read as stickers sliding):
// each leg is solved from where its foot must be. A stance foot stays where it landed while he moves over it (its ankle runs back at his
// own ground speed, from o.gait, the distance he has covered); the swing foot lifts and comes through; the hips rise at mid-stance. The
// step is set from his leg length (longer as he runs), so feet do not slide. At rest the legs keep the painted stance; between, a blend by
// speed. His blow (o.strike, the clock drawUnit keeps from his casts): gather (weight back, arm drawn up), the thrust with a lunge that his
// back foot holds against, follow-through, recovery. Angles: parts' turns from the painting, degrees, + clockwise facing right.
const D2R_ = Math.PI / 180;
const NOFEET = [];
function legGeom(fig) {
  if (fig._legs !== undefined) return fig._legs; const B = fig.rider.byId;
  if (!['N', 'F'].every((s) => B['thigh' + s] && B['shin' + s] && B['foot' + s])) return (fig._legs = null);
  const one = (s) => { const d1 = B['shin' + s].at, d2 = B['foot' + s].at, sole = (fig.rider.feet.find((f) => f.id === 'foot' + s) || { pt: [0, 0] }).pt;
    return { sole, hip: B['thigh' + s].at, L1: Math.hypot(d1[0], d1[1]), L2: Math.hypot(d2[0], d2[1]), a1: Math.atan2(d1[1], d1[0]), a2: Math.atan2(d2[1], d2[0]), ankle0: [d1[0] + d2[0], d1[1] + d2[1]] }; };
  const N = one('N'), F = one('F');
  for (const Lg of [N, F]) Lg.off = solveLeg({ ...Lg, off: [0, 0] }, Lg.ankle0[0], Lg.ankle0[1]);   // the painted knee as the zero of the solution
  // one ground for both feet (the hips sit at different heights in the painting), as low as both legs reach
  fig.cycleAt = (v) => 2 * legStep(fig._legs, v).S * fig.scale;   // one cycle (two steps) in game px at speed v, for the review tools
  return (fig._legs = { N, F, L: (N.L1 + N.L2 + F.L1 + F.L2) / 2, yG: Math.min(N.hip[1] + (N.L1 + N.L2) * 0.93 + N.sole[1], F.hip[1] + (F.L1 + F.L2) * 0.93 + F.sole[1]) });   // yG: the soles' ground (each foot's sole sits its own depth below its ankle)
}
function solveLeg(G, tx, ty) {   // the ankle at (tx, ty) from the hip (torso frame): [thigh, shin] turns from the painting, degrees; the knee bends forward
  let D = Math.hypot(tx, ty); const mx = (G.L1 + G.L2) * 0.995; if (D > mx) { tx *= mx / D; ty *= mx / D; D = mx; }
  const aT = Math.atan2(ty, tx), al = Math.acos(Math.max(-1, Math.min(1, (G.L1 * G.L1 + D * D - G.L2 * G.L2) / (2 * G.L1 * D))));
  const t1 = aT - al, t2 = Math.atan2(ty - G.L1 * Math.sin(t1), tx - G.L1 * Math.cos(t1)), th = (t1 - G.a1) / D2R_;
  const off = G.off || [0, 0]; return [th - off[0], (t2 - G.a2) / D2R_ - th - off[1]];
}
// ---- 袁洪's shadow ape (KEY_FIGURES ape): o.ape = { t: seconds since its warning, life: the warning's time (its lane lands then), v: 0 or 1,
// the pair's two }. It rises out of the ink and gathers back on its haunches through the warning, trembling; as its lane lands it lunges
// along it (a drive off the back leg, the leading arm thrust, the other flung back, the tail lashing), then sinks back into the ink
// (art/index.js fades it). The second of the pair (v 1) leads with the other arm, lashes its tail the other way and trembles a
// half-cycle out of step, so the two are not one stamp twice. As cut (it faces right): + turns clockwise.
function apePose(fig, A, now) {
  const t = A.t, L = A.life, v = A.v ? 1 : 0, sgn = v ? -1 : 1, tr = Math.sin(now * 23 + v * Math.PI) * (t < L ? 1 : 0), gk = easeS(Math.min(1, t / Math.max(0.2, L * 0.7)));
  const lunge = t < L ? 0 : t < L + 0.1 ? easeS((t - L) / 0.1) : Math.max(0, 1 - easeS((t - L - 0.25) / 0.4));
  const R = {};
  // gathered: weight back, the leading arm drawn back, the other reaching, knees deep
  const G = { torso: -14, head: -8, thighN: 18, shinN: 22, thighF: -10, shinF: 12, tail: 18 * sgn };
  const B = { torso: 16, head: 6, thighN: -22, shinN: -14, thighF: 14, shinF: -6, tail: -30 * sgn };
  for (const k in G) R[k] = G[k] * gk * (1 - lunge) + B[k] * lunge;
  // the near arm as painted reaches forward; the far arm hangs back (each turned to lead or trail by the pair's v)
  const AG = v ? { arm: 50, fore: 25, arm2: -70, fore2: -30 } : { arm: 35, fore: 30, arm2: -25, fore2: 10 }, AB = v ? { arm: 60, fore: 10, arm2: -110, fore2: -20 } : { arm: -15, fore: -10, arm2: 45, fore2: 15 };
  for (const k in AG) R[k] = AG[k] * gk * (1 - lunge) + AB[k] * lunge;
  R.torso += 1.5 * tr; R.head += 2 * tr; R.tail += 6 * Math.sin(now * 5 + v * Math.PI);
  R.$run = 0.45 * lunge - 0.05 * gk * (1 - lunge);
  return { mount: {}, rider: R };
}
// ---- 袁洪's rider alive on his horse (KEY_FIGURES riderLive; rigs/yuanhong.json by yh_rig2.py: arm, fore, hand, the staff 'weapon' in
// his fist, arm2, head, the wisps qiH/qiT/qiB/qiL). Angles as cut (he faces right; + turns clockwise on screen): the staff rests over his
// shoulder, its front end 12° below level (-12 levels it), the upper arm forward and down from the shoulder, the far arm hanging back.
// The seat: his body takes up most of the horse's rock and leans into speed; the staff rides the stride; the far arm and the wisps
// swing and trail. His patterns, read from the warning (o.warn.kind) in the wind-up and kept for the blow that follows (the rules'
// timings: the gather fills the warning, the blow is the 0.6 s after it):
//   ironStaff: the staff levelled like a lance, leaning in; the blow drives it forward and he holds it through the charge
//   staffBlows: raised high; two blows brought down, at once and 0.45 s later (the rules' two circles)
//   staffRing: drawn back with a twist; the blow spins it round him twice in 0.5 s
//   the casts (whiteQi, riversRun, mountainsRise, peachTree, apeShadows): the staff planted upright, the far arm raised, the wisps
//   blown wide; the blow sweeps the arm forward
// stun (the peach's stagger): thrown back. His end (o.fallen, F.end 'bound'): the 缚妖索 pins his arms, the staff falls from his fist,
// he strains against the rope; at the knife's flash his head tips and is gone, and his figure goes into the ink (drawUnit's alpha)
const BOUND_FLASH = 1.93;   // render-spike's fall: the knife's gold flash at his chest (art/fx/gl/yuanhong.js fall)
const yhKind = new Map();   // unit id -> the pattern of his last wind-up, for its blow
const CASTS = { whiteQi: 1, riversRun: 1, mountainsRise: 1, peachTree: 1, apeShadows: 1 };
function addP(R, D, k) { for (const id in D) R[id] = (R[id] || 0) + D[id] * k; }
// each pose gives T, the staff's own angle on screen (the sum down the chain arm, fore, hand, weapon; 0 as painted, its front end 12°
// below level): the staff's turn in the fist is what is left, so the arm and the staff are set apart and the staff lands where meant
const yhP = (P) => { const { T, ...D } = P; D.weapon = T - (P.arm || 0) - (P.fore || 0) - (P.hand || 0); return D; };
const YH_GATHER = { lance: yhP({ torso: -6, head: -2, arm: 22, fore: -12, hand: 0, T: -12, arm2: 10 }),   // drawn back, the staff level at his side
  high: yhP({ torso: -8, head: -6, arm: -80, fore: -20, hand: -10, T: -75, arm2: 20 }),                     // raised high, the front end up
  back: yhP({ torso: -10, head: 4, arm: 26, fore: 30, hand: 20, T: 40, arm2: -20 }),                        // drawn back and down, twisted
  cast: yhP({ torso: -5, head: -8, arm: 20, fore: -30, hand: -20, T: -78, arm2: -115 }) };                  // planted upright, the far arm raised
const YH_BLOW = { lance: yhP({ torso: 12, head: -2, arm: -35, fore: 30, hand: 5, T: -6, arm2: 22 }),     // driven forward level
  high: yhP({ torso: 14, head: 6, arm: -10, fore: 30, hand: 15, T: 45, arm2: -10 }),                        // brought down hard in front
  back: yhP({ torso: 8, head: -2, arm: -10, fore: 10, hand: 0, T: 0, arm2: 10 }),
  cast: yhP({ torso: 6, head: 2, arm: 20, fore: -20, hand: -10, T: -70, arm2: -60 }) };
// 纣王's patterns (rules-campaign's contract) on the same moves: the 金背刀 brought down in front (goldBlade, the whip, the beam, the hurled guard),
// driven level (holdThree), swept back and round (snowBlades, the ring of riders), the rest as a cast (the shout, the banners, the foxes' wind,
// the souls, his opened eyes, the burning tower)
// his moves with the 金背刀 (it stands upright in his fist as painted; T is its angle on screen from there, + forward and down): raised
// over his head and brought down in front; held before him then driven level; drawn back and swept round; flung up with the shout
const ZW_GATHER = { high: yhP({ torso: -8, head: -4, arm: -55, hand: -15, T: -40 }), lance: yhP({ torso: -4, head: -2, arm: 12, hand: 0, T: -10 }),
  back: yhP({ torso: -10, head: 4, arm: 30, hand: 10, T: -70 }), cast: yhP({ torso: -8, head: -10, arm: -25, hand: -10, T: -20 }) };
const ZW_BLOW = { high: yhP({ torso: 12, head: 4, arm: 35, hand: 25, T: 105 }), lance: yhP({ torso: 10, head: -2, arm: -15, hand: 10, T: 80 }),
  back: yhP({ torso: 8, head: -2, arm: -25, hand: 0, T: 70 }), cast: yhP({ torso: 4, head: 2, arm: -10, hand: 0, T: -10 }) };
const ZW_SHAPE = { goldBlade: 'high', bambooWhip: 'high', pillar: 'high', towerThrow: 'high', holdThree: 'lance', snowBlades: 'back', ringOfRiders: 'back',
  unhorsingShout: 'cast', dragonBanners: 'cast', foxBlades: 'cast', wrongedSouls: 'cast', yangQi: 'cast', towerFire: 'cast' };
// ---- the mounted generals (KEY_FIGURES mounted: 黄飞虎, 邓婵玉, 姜子牙, 郑伦, 黄天化, 龙吉 on her bird): the rider alive on the mount's gait (unitPose
// gives the mount and the old keys). The seat takes the mount's rock and pitch, the body leans into his speed and into a start and
// sits back on a stop, the head held steadier than the body; the leg in the stirrup gives with each beat; cloth (cloak, banner, plume,
// the breath) is drawn back with his speed and swings on a start or a stop (o.cloth, the spring drawUnit keeps) and sways at rest. His
// blow is on the strike clock (o.strike): gathered before the cast (the arm and weapon to his keys' 'up', the body drawn back and
// up), the blow (to 'hit', the body driving forward and down, the mount checking under it), the follow-through ('fol') and home by
// 0.7 s; the free far arm swings against it. The arm turns as one piece (no elbow cut yet), so his keys keep their own reach.
function mountedPose(fig, P, u, now, x, y, o) {
  if (u.state === 'dead' || o.fallen != null) return P;
  const B = fig.rider.byId, id = u.id || 0, v = o.v || 0, g = Math.min(1, v / 260);
  const stride = 2.1 * fig.F.height + 30, ph = frac((x * 0.9 + y * 0.6) / stride + id * 0.37) * Math.PI * 2, rock = Math.sin(ph + 0.6), cl = o.cloth || 0;
  const acc = Math.max(-6, Math.min(6, (o.acc || 0) * 0.008)), rest = 1 - Math.min(1, v / 40), br = Math.sin(now * 1.9 + id);
  const at = fig.F.attack || CHOP, s = o.strike, strike = s != null && s > -0.22 && s < 0.7 && u.state !== 'stun';
  // on the clock the old keys' frames (which rear the whole mount) give way to the gait under him; a true form's own strike (F.travel)
  // runs past the rules' attack state on those same keys, so it is replaced for the whole of the clock
  if (strike && (u.state === 'attack' || u.state === 'skill' || fig.F.travel)) P = unitPose(fig, { ...u, state: u.state === 'stun' ? u.state : 'walk', stateT: 0 }, now, x, y, { ...o, strike: null });
  const R = { ...P.rider }, M = { ...(P.mount || {}) };
  // the blow: arm and weapon through the figure's own keys; k0 the body's drive (-1 drawn back .. 1 driven)
  let arm = 0, wpn = 0, drive = 0;
  if (strike) { const W = [[0, 0], at.up, at.hit, at.fol, [0, 0]], T = [-0.22, 0, 0.08, 0.3, 0.7], D = [0, -1, 1, 0.5, 0];
    let i = 0; while (i < 3 && s > T[i + 1]) i++; const q = easeS(Math.max(0, Math.min(1, (s - T[i]) / (T[i + 1] - T[i]))));
    arm = W[i][0] + (W[i + 1][0] - W[i][0]) * q; wpn = W[i][1] + (W[i + 1][1] - W[i][1]) * q; drive = D[i] + (D[i + 1] - D[i]) * q; }
  // a whole-figure blow (KEY_FIGURES blow: a one-piece arm thrown from the shoulder, the body doing most of it): the torso winds back
  // and up in the gather, the weapon arm raised from the shoulder and the weapon cocked; then the drive forward and down past the
  // mount's neck, the weapon swept through its arc ahead of the arm; held a beat, then home. twice: a second blow that many seconds
  // after the first (郑伦's two 降魔杵); second: the far weapon's fall that much after the near one (黄天化's hammers)
  const BW = fig.F.blow; let bHit = 0, bTor = 0, w2 = null;
  if (strike && BW) { const env = (t) => { const gA = t < 0.06 ? easeS(Math.max(0, (t + 0.22) / 0.28)) : 1, hB = t < 0.06 ? 0 : easeS(Math.min(1, (t - 0.06) / 0.08)), rc = t < 0.34 ? 0 : easeS(Math.min(1, (t - 0.34) / 0.36)); return [(1 - hB) * gA * (1 - rc), hB * (1 - rc)]; };   // (the wind-up is the blow's own first 0.06 s when no rhythm let it start before the cast)
    let [gq, hq] = env(s); if (BW.twice) { const [g2, h2] = env(s - BW.twice); if (s > BW.twice - 0.22) { gq = Math.max(s < BW.twice ? g2 * 0.8 : 0, s < BW.twice ? 0 : gq * 0); hq = s < BW.twice ? hq * (1 - g2) : h2; } }
    arm = gq * BW.up[0] + hq * BW.hit[0]; wpn = gq * BW.up[1] + hq * BW.hit[1]; drive = hq - gq; bHit = hq; bTor = -BW.back * gq + BW.fwd * hq;
    if (BW.second != null) { const [g3, h3] = env(s - BW.second); w2 = g3 * BW.up[1] * 0.9 + h3 * BW.hit[1] * 0.9 - 25 * g3; } }
  // the seat and the carriage (the old keys' arm swing on the rules' attack state is replaced by the clock's)
  R.torso = 3 * g - 0.6 * (M.body || 0) + 1.8 * g * rock + 3 * g + 0.6 * acc + 0.8 * br * rest + (strike ? (BW ? bTor : 6 * drive) : 0);   // (the cloak cut whole behind him opens a seam past about 7 degrees)   // (the cloak cut whole behind him opens a seam past about 7 degrees)
  R.head = -0.55 * (R.torso - 3 * g) + 1.2 * Math.sin(now * 1.1 + id) - (strike ? (BW ? -0.35 * bTor : 3 * drive) : 0);   // (in a whole-figure blow the head follows the drive)
  R.arm = strike ? arm : 2 * Math.sin(now * 1.5 + id) * rest + 3 * g * Math.sin(ph + 1.2) - 0.6 * acc;
  R.weapon = strike ? wpn : -2 * Math.sin(now * 1.5 + 0.4 + id) * rest + 2.5 * g * Math.sin(ph + 1.8);
  if (B.arm2) R.arm2 = strike ? -0.4 * arm : 6 * g * Math.sin(ph + 2.4) + 2 * Math.sin(now * 1.6 + id) * rest - acc;
  // an elbow where the cut has one (邓婵玉): the forearm folds back in the gather and whips out ahead of the upper arm in the blow, so
  // the shoulder carries less of the keys' turn; at rest and riding it gives a little after the arm
  if (B.fore) { const f0 = strike ? 0.55 * arm + 18 * Math.min(0, drive) - 10 * Math.max(0, drive) * (s < 0.08 ? 1 : 0) : -2.5 * g * Math.sin(ph + 2) - 1.5 * Math.sin(now * 1.5 + id + 0.7) * rest;
    if (strike) R.arm = 0.55 * arm; R.fore = f0; }
  // a second weapon in the far fist (黄天化's far hammer): it swings with the near one in the blow, a beat behind, and bobs with the gait
  if (B.weapon2) R.weapon2 = strike ? (w2 != null ? w2 : 0.8 * wpn) : 3 * g * Math.sin(ph + 2.2) + 2 * Math.sin(now * 1.4 + id + 1.1) * rest;
  if (B.shin) R.shin = 4 * g * Math.sin(ph + 0.2) + (strike ? -4 * drive : 0);
  // cloth: drawn back with speed (o.cloth), the swing on a start or a stop, a sway at rest; it lags the blow
  const sway = (a, f, p0) => a * Math.sin(now * f + id + p0) * (0.4 + 0.6 * rest);
  // (a cloak cut whole from the painting has no paint under it: it turns only a few degrees, its life in the sway)
  if (B.cloak) R.cloak = Math.max(-2, Math.min(2, sway(1.6, 1.5, 1) + 1.2 * g * Math.sin(ph + 1.3) - 0.3 * (R.torso - 3 * g) + (strike ? -2 * drive : 0)));
  if (B.banner) R.banner = 0.5 * cl + sway(2.2, 1.2, 0) + 1.5 * g * Math.sin(ph + 0.9) + (strike ? -3 * drive : 0);
  if (B.plume) R.plume = 0.9 * cl + sway(3, 2.1, 2) + 3 * g * Math.sin(ph + 1.6) + (strike ? -6 * drive : 0);
  if (B.breath) R.breath = 0.6 * cl + sway(4, 0.9, 3);
  // the mount checks under the blow: its body dips into the drive
  if (strike) { M.body = (M.body || 0) + (BW ? -3 * Math.max(0, -drive) + 4 * bHit : 2 * Math.max(0, drive)); M.neck = (M.neck || 0) - (BW ? 9 * bHit - 4 * Math.max(0, -drive) : 3 * Math.max(0, drive)); }   // (a whole-figure blow: the forehand gathers, then surges and the neck thrusts)
  // a bird for a mount (KEY_FIGURES birdMount: 龙吉's 青鸾, rigs by lab lj_rig2.py): two legs, each the bare shank (legA, legB) and
  // the foot (legA2, legB2). Each leg sweeps back under the body through its stance with the foot held flat on the ground, then
  // comes forward lifted with the toes curled, a crane's high step; the body dips at each footfall, the neck and head thrust a beat
  // after the step and sway slowly at rest, and the long tail plumes trail with speed and sway (cloth). Replaces the four-legged gait.
  const BM = fig.F.birdMount;
  if (BM) { const bq = frac((x * 0.9 + y * 0.6) / Math.max(40, 2 * BM.step * fig.F.height) + id * 0.37), wk = Math.min(1, v / 40), d = 0.55, A = BM.swing * (0.7 + 0.3 * g);
    for (const [L, off] of [['A', 0], ['B', 0.5]]) { const q = frac(bq + off); let a, f;
      if (q < d) { a = A * (-1 + 2 * q / d); f = -a; } else { const e = easeS((q - d) / (1 - d)); a = A * (1 - 2 * e); f = -a + 38 * Math.sin(Math.PI * e); }
      M['leg' + L] = wk * a; M['leg' + L + '2'] = wk * f; }
    const dip = Math.cos(4 * Math.PI * bq); M.$bob = wk * 2.2 * dip;
    M.neck = wk * 6 * Math.sin(4 * Math.PI * bq - 1.2) + (1 - wk) * 2.5 * Math.sin(now * 0.9 + id) + (strike ? 5 * bHit : 0);
    M.tail = 0.6 * cl + 3 * Math.sin(now * 1.3 + id) * (0.4 + 0.6 * rest) + wk * 2.5 * Math.sin(4 * Math.PI * bq + 0.8) - (strike ? 3 * bHit : 0);
    M.body = (M.body || 0) * 0.3 + wk * 1.2 * Math.sin(4 * Math.PI * bq + 0.3); }
  if (u.state === 'stun' && !strike) { const t = u.stateT || 0, k = t < 0.1 ? easeS(t / 0.1) : Math.max(0, 1 - (t - 0.1) / 0.5); R.torso -= 12 * k; R.head -= 9 * k; R.arm += 16 * k; R.weapon += 18 * k; if (B.arm2) R.arm2 += 20 * k; }
  if (fig.F.limits) for (const k in fig.F.limits) if (typeof R[k] === 'number') R[k] = Math.max(fig.F.limits[k][0], Math.min(fig.F.limits[k][1], R[k]));   // (a figure's own limits hold on the rider pose too: 邓婵玉's true form, the far arm cut with no paint behind its shoulder)
  return { ...P, mount: M, rider: R };
}
function riderPose(fig, P, u, now, x, y, o) {
  const GA = fig.F.moves === 'zw' ? ZW_GATHER : YH_GATHER, BL = fig.F.moves === 'zw' ? ZW_BLOW : YH_BLOW;
  const R = { ...P.rider }, M = P.mount || {}, st = u.state, t = u.stateT || 0, id = u.id || 0, v = o.v || 0, g = Math.min(1, v / 260);
  const stride = 2.1 * fig.F.height + 30, ph = frac((x * 0.9 + y * 0.6) / stride + id * 0.37) * Math.PI * 2, bob = Math.sin(2 * ph), cl = 10 * g;
  if (o.fallen != null && fig.F.end === 'bound') return { ...P, rider: boundPose(R, o.fallen, now) };
  let kind = yhKind.get(id); if (st === 'windup' && o.warn && o.warn.kind) { kind = o.warn.kind; yhKind.set(id, kind); }
  const shape = kind === 'ironStaff' ? 'lance' : kind === 'staffBlows' ? 'high' : kind === 'staffRing' ? 'back' : (kind && ZW_SHAPE[kind]) || (kind && CASTS[kind] ? 'cast' : null);
  // a known pattern's moves replace the shared mounted keys' arm and staff (they would add a second swing)
  if (shape && (st === 'windup' || st === 'attack' || st === 'charge')) { R.arm = 0; R.weapon = 0; R.arm2 = 0; R.torso = 0; R.head = 0; }
  // the seat and the carriage
  const t0 = R.torso || 0; R.torso = t0 - 0.6 * (M.body || 0) + 7 * g + 1.6 * g * Math.sin(2 * ph + 0.7) + 0.8 * Math.sin(now * 1.4 + id) * (1 - g);
  R.head = (R.head || 0) - 0.5 * (R.torso - t0) + 1.5 * Math.sin(now * 1.1 + id);
  R.arm = (R.arm || 0) + 3 * g * bob; R.fore = (R.fore || 0) - 2.5 * g * Math.sin(2 * ph + 0.5); R.hand = (R.hand || 0) - 1.5 * g * bob; R.weapon = (R.weapon || 0) + 2.5 * g * Math.sin(2 * ph + 1.1);
  R.arm2 = (R.arm2 || 0) + 8 * g * Math.sin(2 * ph + 1.4) + 2.5 * Math.sin(now * 1.6 + id);
  // the white qi about him: curling slowly at rest, streaming back with speed
  const qi = (ph0, a) => a * Math.sin(now * (0.8 + 0.2 * ph0) + id + ph0) + cl * (0.6 + 0.2 * ph0);
  R.qiH = qi(0, 7); R.qiT = -qi(1, 6); R.qiB = -qi(2, 8); R.qiL = -qi(3, 7);
  // 纣王's banners and flame-edged sashes behind him (most of his silhouette): drawn back and lifted with his speed, settling and swaying at rest
  R.banner = (R.banner || 0) + 0.5 * cl + 2.2 * Math.sin(now * 1.2 + id) * (1 - 0.5 * g) + 1.5 * g * Math.sin(2 * ph + 0.9); R.cloak = (R.cloak || 0) + 0.7 * cl + 2.5 * Math.sin(now * 1.5 + id + 1) * (1 - 0.5 * g) + 2 * g * Math.sin(2 * ph + 1.3);
  // the pattern
  if (st === 'windup' && shape) { const k = easeS(Math.min(1, (o.warn && o.warn.time > 0 && u.actT != null ? Math.max(0, 1 - u.actT / o.warn.time) : t / 0.45) * 1.5));
    addP(R, GA[shape], k); if (shape === 'cast') { R.qiH += 18 * k; R.qiT -= 16 * k; R.qiB -= 20 * k; R.qiL -= 16 * k; } }
  else if ((st === 'attack' || st === 'charge') && shape) {
    if (shape === 'lance') { const k = st === 'charge' ? 1 : easeS(Math.min(1, t / 0.08)) * (1 - easeS(Math.max(0, (t - 0.35) / 0.25)));
      addP(R, BL.lance, k); R.$off = { weapon: [60 * k, 0] }; }
    else if (shape === 'high') { const one = (t1) => (t1 < 0 ? 0 : t1 < 0.08 ? easeS(t1 / 0.08) : Math.max(0, 1 - easeS((t1 - 0.08) / 0.3))), a = one(t), b = one(t - 0.45), k = Math.max(a, b);
      const up = t < 0.45 ? 0 : easeS(Math.min(1, (t - 0.38) / 0.07)) * (1 - b);   // between the two blows he lifts it again
      addP(R, GA.high, (1 - k) * (t < 0.45 ? Math.max(0, 1 - t / 0.2) : up)); addP(R, BL.high, k); }
    else if (shape === 'back') { const q = Math.min(1, t / 0.5), k = 1 - easeS(Math.max(0, (t - 0.5) / 0.1));
      addP(R, BL.back, k); R.weapon += -720 * easeS(q) * k; R.torso += 8 * Math.sin(q * Math.PI * 4) * k; }
    else { const k = easeS(Math.min(1, t / 0.1)) * (1 - easeS(Math.max(0, (t - 0.3) / 0.3))); addP(R, BL.cast, k); R.qiH += 24 * k; R.qiT -= 20 * k; R.qiB -= 26 * k; R.qiL -= 20 * k; } }
  else if (st === 'stun') { const k = t < 0.1 ? easeS(t / 0.1) : Math.max(0, 1 - (t - 0.1) / 1.4); R.torso -= 14 * k; R.head -= 12 * k; R.arm += 20 * k; R.weapon += 25 * k; R.arm2 += 30 * k; }
  return { ...P, rider: R };
}
// bound: the rope pins his arms to his body (0-0.8 s, as render-spike's three bands close top to bottom), the staff slips from his
// fist; he strains against it, twitching, until the knife; at the flash his head tips back and is gone
function boundPose(R, s, now) { const pin = easeS(Math.min(1, s / 0.8)), drop = easeS(Math.min(1, Math.max(0, (s - 0.25) / 0.55))), tw = Math.sin(now * 31) * (s > 0.8 && s < BOUND_FLASH ? 1 : 0);
  R.torso = (R.torso || 0) - 6 * pin + 2.5 * tw; R.head = (R.head || 0) - 10 * pin + 3 * tw; R.arm = (R.arm || 0) + 34 * pin; R.fore = (R.fore || 0) + 52 * pin; R.hand = (R.hand || 0) + 20 * pin;
  // the staff slips down through his opened fist and is gone (its fall to the ground is under the rope's flash)
  R.arm2 = (R.arm2 || 0) - 12 * pin; R.weapon = (R.weapon || 0) + 40 * drop; R.$off = { weapon: [-140 * drop * drop, 0] };
  if (s > 0.62) R.$hide = { ...(R.$hide || {}), weapon: 1 };
  for (const q of ['qiH', 'qiT', 'qiB', 'qiL']) R[q] = (R[q] || 0) + 20 * pin * Math.sin(now * 2 + q.length);
  if (s >= BOUND_FLASH) { const k = Math.min(1, (s - BOUND_FLASH) / 0.05); R.head -= 30 * k; R.$off = { ...R.$off, head: [-20 * k, -40 * k] }; if (s > BOUND_FLASH + 0.05) R.$hide = { ...(R.$hide || {}), head: 1, qiH: 1, qiT: 1 }; }
  return R; }
// the step (one foot's stride, in the cut's px; G.L is hip to ankle), the stance's share of a cycle and how far the gait is a run, for
// a speed. A walk's step is set from the leg's reach: about one leg (hip to ankle) at 120 px/s, as a brisk walk, with both feet down
// for a moment at each step (stance 0.55); from 150 px/s it turns into a run (twice a brisk walk is a jog), a run by 240: a longer
// step (1.45 legs, 1.9 at 340), a shorter stance (0.35 of the cycle) and a flight between the steps
const runOf = (v) => Math.max(0, Math.min(1, (v - 150) / 90));
function legStep(G, v) { const gw = Math.min(1, v / 220), r = runOf(v), rv = Math.max(0, Math.min(1, (v - 240) / 100));
  return { S: G.L * (Math.min(1.05, 0.9 + 0.25 * gw) * (1 - r) + (1.45 + 0.45 * rv) * r), d: 0.55 - 0.2 * r, r }; }
function legsPose(fig, P, u, now, o) {
  const G = legGeom(fig); if (!G || u.state === 'dead' || o.fallen != null) return P;
  const R = { ...P.rider }, v = o.v || 0, g = Math.min(1, v / 260), walk = u.state === 'stun' ? 0 : Math.max(0, Math.min(1, (v - 12) / 40));
  const st_ = legStep(G, v), S = st_.S, d = st_.d, r = st_.r * walk, gw = Math.min(1, v / 220), lift = G.L * (0.1 + 0.06 * gw + 0.22 * r);
  const phase = o.ph != null ? frac(o.ph) : o.gait != null ? frac(o.gait / (2 * S * fig.scale)) : 0;
  // the blow: lunge l (-0.3 gathered back .. 1 thrust), on the strike clock
  let l = 0, armK = 0, torK = 0; const s = o.strike;
  if (s != null && s > -0.22 && s < 0.7) { if (s < 0) { const k = easeS((s + 0.22) / 0.22); l = -0.3 * k; armK = -1 * k; torK = -1 * k; }
    else if (s < 0.08) { const k = easeS(s / 0.08); l = -0.3 + 1.3 * k; armK = -1 + 2 * k; torK = -1 + 2 * k; }
    else if (s < 0.3) { l = 1; armK = 1 - 0.3 * (s - 0.08) / 0.22; torK = 1 - 0.3 * (s - 0.08) / 0.22; }
    else { const k = 1 - easeS((s - 0.3) / 0.4); l = k; armK = 0.7 * k; torK = 0.7 * k; } }
  const strike = s != null && s > -0.22 && s < 0.7, w = strike ? 0 : walk;
  // the blow replaces the old keys (they tipped the whole painting): the body leans back then drives forward from the hips, the weapon
  // drawn up then levelled into the thrust; the lunge carries him forward (the back foot holds)
  if (strike) { R.torso = 2 + (torK < 0 ? 7 : 8) * torK; R.head = -4 * torK; R.arm = armK < 0 ? 16 * armK : 7 * armK; R.cloak = -6 * torK + 4 * Math.max(0, l); R.$run = 0.13 * Math.max(0, l) - 0.03 * Math.max(0, -l); }
  // hurt: thrown back from the hips, the knees giving (the hips sink over planted feet), the weapon flung up; not the whole painting tipped
  let sink = 0; if (u.state === 'stun' && !strike) { const t = u.stateT || 0, k = t < 0.1 ? easeS(t / 0.1) : Math.max(0, 1 - (t - 0.1) / 0.5); R.torso = -9 * k; R.head = -7 * k; R.arm = -14 * k; R.cloak = 8 * k; sink = 0.07 * k; }
  else if (walk > 0) { R.torso = (R.torso || 0) + 4 * g * walk + 9 * r; R.arm = (R.arm || 0) * (1 - walk) + 3 * Math.sin(phase * Math.PI * 4) * walk; }   // leans into speed; the weapon carried, bobbing with the steps
  // the upper body: a lean into a start and back on a stop; each step the shoulders turn against the hips, the head held steadier than the
  // torso, the blade lagging; at rest he breathes. Cloth (o.cloth, the spring drawUnit keeps): cape, plume, tassel
  const B = fig.rider.byId, acc = Math.max(-6, Math.min(6, (o.acc || 0) * 0.008)), step = Math.sin(phase * Math.PI * 4), cl = o.cloth || 0;
  if (!strike) { const sw = walk * (1.6 + 1.6 * g); R.torso = (R.torso || 0) + acc + sw * Math.sin(phase * Math.PI * 4 + 0.6);
    R.head = (R.head || 0) - 0.6 * (acc + sw * Math.sin(phase * Math.PI * 4 + 0.6));
    R.arm = (R.arm || 0) - walk * (2 + 3 * g) * Math.sin(phase * Math.PI * 4 - 0.5) - 0.5 * acc;
    if (!walk) { const br = Math.sin(now * 2.1 + (u.id || 0)); R.$sq = { torso: [1, 1 + 0.012 * br] }; R.head = (R.head || 0) + 0.8 * br; } }
  // the free far arm (a figure painted with it off the weapon): in the walk it swings against the near leg, once a stride, wider with
  // speed; it lags a start and swings forward on a stop; in the blow it reaches forward in the gather and swings back against the thrust
  // (a hanging arm turned + goes back in the cut's frame)
  if (B.arm2 && fig.F.freeArm) R.arm2 = strike ? 18 * torK : u.state === 'stun' ? 22 * Math.min(1, (u.stateT || 0) / 0.1) * Math.max(0, 1 - Math.max(0, (u.stateT || 0) - 0.1) / 0.5)
    : -(walk * (7 + 11 * g) + 20 * r) * Math.cos(2 * Math.PI * phase) + 1.6 * acc + (walk ? 0 : 1.5 * Math.sin(now * 2.1 + (u.id || 0) + 0.8));
  if (B.robeM) R.robeM = 0.4 * cl + walk * 4 * Math.sin(2 * Math.PI * phase + 0.9) + (strike ? 5 * Math.max(0, l) : 0);   // the robe's middle panels sway with the stride, trail the wind
  R.cloak = (R.cloak || 0) + cl + (strike ? 0 : walk * 3 * step);
  // a cape cut whole from the painting lifts only as far as the paint behind it was meant to be seen
  if (fig.F.capeMax) R.cloak = Math.max(-fig.F.capeMax, Math.min(fig.F.capeMax, R.cloak));
  if (B.plume) R.plume = 0.9 * cl + 5 * walk * Math.sin(phase * Math.PI * 4 + 1.2) + (strike ? 6 * Math.abs(armK) : 0);
  if (B.tassel) R.tassel = -((R.torso || 0) + (R.arm || 0)) * 0.8 + 0.6 * cl + 10 * walk * Math.sin(phase * Math.PI * 4 + 1.8);
  if (strike) { const dir = [0.94, -0.35], slide = 80 * Math.max(0, l); R.$off = { [B.weapon ? 'weapon' : 'arm']: [dir[0] * slide - 20 * Math.max(0, -l), dir[1] * slide] }; }   // the blade driven through the hands (the weapon alone where it is its own part, so the arm stays on his shoulder)
  if (B.dogForeA) { const dp = frac((o.gait || 0) / 70 + 0.3), dw = Math.min(1, v / 60), A = 28 * dw, ph = dp * Math.PI * 2;   // 哮天犬 trots: the diagonals together
    R.dogForeA = A * Math.sin(ph); R.dogHindB = A * Math.sin(ph); R.dogForeB = -A * Math.sin(ph); R.dogHindA = -A * Math.sin(ph);
    R.dogTail = 10 * Math.sin(now * 7) * (1 - dw) + 14 * dw + 6 * Math.sin(ph * 2); R.$off = { ...(R.$off || {}), hound: [0, -7 * dw * Math.abs(Math.sin(ph))] }; }
  // 土行孙 (KEY_FIGURES staff; rigs by lab tx_rig2.py): his long iron staff is a walking staff. In the walk its foot is planted with
  // the near foot and the body passes it (the staff turns back about the fist through the stance), then it is swung forward with the
  // next step; at rest it stands. His blow is a swing: the staff's foot drawn back, then swept forward and up from under the fist, the
  // arm lifting into it, the body driving after it. The belly (the skirt below the belt) and the coiled 捆仙绳 swing after the body.
  if (fig.F.staff && B.weapon) { const q = frac(phase), sa = 7 * walk * (0.6 + 0.4 * gw);
    const plant = q < d ? -1 + 2 * q / d : 1 - 2 * easeS((q - d) / (1 - d));
    R.arm = strike ? -6 * Math.max(0, -armK) - 16 * Math.max(0, l) : (R.arm || 0) * 0.4 - 2 * walk * Math.max(0, -plant);
    // upright in the world whatever his lean (the body's and the arm's turns taken off), turning only with its plant
    R.weapon = strike ? (armK < 0 ? -22 * armK : -62 * Math.max(0, l)) : -((R.torso || 0) + R.arm) + sa * plant + (walk ? 0 : 0.6 * Math.sin(now * 1.3 + (u.id || 0)));
    if (R.$off) delete R.$off[B.weapon ? 'weapon' : 'arm'];
    // its foot kept on the ground: where the lean, the arm and its own turn put it (the cut's frame, + clockwise), and the hips' sink
    // under him, against where it stands in the painting; lifted as it swings forward. It slides along its own length in his fist
    if (!strike) { const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
      const a1 = (R.arm || 0) * D2R_, a2 = (R.weapon || 0) * D2R_, t = (R.torso || 0) * D2R_, Ba = B.arm.at, Bw = B.weapon.at, tip = fig.F.staff;
      const f1 = rot(Bw, a1), f2 = rot(tip, a1 + a2), foot = rot([Ba[0] + f1[0] + f2[0], Ba[1] + f1[1] + f2[1]], t);
      const drop = G.L * walk * (0.07 + 0.14 * r + 0.04 * (1 - r) * Math.cos(4 * Math.PI * phase));
      const lw = Math.max(0, foot[1] + drop - (Ba[1] + Bw[1] + tip[1])) + G.L * 0.1 * walk * (q < d ? 0 : Math.sin(Math.PI * (q - d) / (1 - d))), pa = t + a1;
      const ax = Math.cos(pa + a2), lam = lw / Math.max(0.5, ax); if (lw > 0) R.$off = { ...(R.$off || {}), weapon: [lam * Math.sin(a2), -lam * Math.cos(a2)] }; }
    if (strike) { R.torso = (R.torso || 0) + 4 * Math.max(0, l); R.$run = 0.08 * Math.max(0, l); } }
  if (B.rope) R.rope = -0.45 * ((R.torso || 0) - 4) + 0.3 * cl + walk * (1.6 + 1.4 * g) * Math.sin(phase * Math.PI * 4 - 1.2) + (strike ? -3 * torK : 0);
  if (B.hem) R.hem = 0.25 * cl + walk * (1.2 + g) * Math.sin(phase * Math.PI * 4 - 0.6) + (strike ? 2 * Math.max(0, l) : 0);
  if (fig.F.staff && walk) R.$sq = { ...(R.$sq || {}), torso: [1, 1 - 0.012 * walk * Math.cos(phase * Math.PI * 4 - 0.8)] };   // his belly settles a beat after each footfall
  const run = (R.$run || 0) * fig.F.height / fig.scale, tor = (R.torso || 0) * D2R_, c = Math.cos(-tor), sn = Math.sin(-tor);
  // the hips: lower while he walks (lower still in a run, so the leg reaches the longer step), lowest at each contact of a walk and
  // tallest over the planted foot; in a run they compress over the stance and a flight between the steps lifts him ($bob: - is up)
  const hip0 = G.L * w * (0.07 + 0.14 * r), bobW = G.L * 0.04 * w * (1 - r) * Math.cos(4 * Math.PI * phase);
  { const p2 = frac(2 * phase), air = p2 >= 2 * d && r > 0 ? G.L * 0.1 * r * Math.sin(Math.PI * (p2 - 2 * d) / (1 - 2 * d)) : 0; R.$bob = (R.$bob || 0) * (1 - w) - air; }
  for (const [k, off] of [['N', 0], ['F', 0.5]]) { const Lg = G[k], q = frac(phase + off), H = G.yG - Lg.sole[1] - Lg.hip[1] - hip0 - bobW;   // the ground below this hip
    let x, y, pitch = 0;
    // the stance sweeps the foot back under him at his speed (flat: a heel lift turns the foot about its ankle and would drag the sole)
    if (q < d) { x = S * d * (1 - 2 * q / d); y = H - G.L * 0.05 * r * Math.sin(Math.PI * q / d); }
    // the swing: the toe lifts through it (turned + it would dip below the planted sole); in a run the knee tucks higher
    else { const kk = (q - d) / (1 - d), e = kk * kk * (3 - 2 * kk); x = S * d * (-1 + 2 * e); y = H - lift * Math.sin(Math.PI * kk); pitch = -8 * Math.sin(Math.PI * kk); }
    // walking targets, centred a little ahead of the hip (less in a run); at rest and in the blow the painted stance (the back foot holds against the lunge)
    let tx = (1 - w) * (Lg.ankle0[0] - (k === 'F' ? run : 0) + (k === 'N' ? 0.25 * S * Math.max(0, l) : 0)) + w * (x + 0.03 * G.L * (1 - r)), ty = (1 - w) * Lg.ankle0[1] * (1 - sink) + w * y;
    if (!w) pitch = 0;
    const [th, sh] = solveLeg(Lg, tx * c - ty * sn, tx * sn + ty * c);
    R['thigh' + k] = th; R['shin' + k] = sh; R['foot' + k] = -((R.torso || 0) + th + sh) + pitch; }
  return { ...P, rider: R };
}
// ---- 哪吒 on his wheels (KEY_FIGURES wheels: { r: the rim's radius in the cut's px }; rigs/nezha.json by lab nz_rig2.py). He glides:
// no stride. The wheels keep their place under him and turn with the ground covered (drawUnit's o.spin), the flames flickering as
// strips; the life is in the body over them. He crouches a little and rides a bob with his speed, the hips sinking and the knees
// giving (each leg solved from the hip to the ankle that stands on its wheel), leans into his speed and into a start, back on a
// stop, the head steadier than the body. The 混天绫's strands stream back, lifted and drawn out with his speed, and at rest droop
// and coil back toward him, swaying slowly; the skirt's flaps and the trouser cuffs lag the bob; the far arm with the 乾坤圈 lags the
// body. The 火尖枪 on the strike clock (o.strike): gathered back and up through the fist, then driven forward and levelled through
// it with a lunge, the arm reaching, the far arm flung back against it. As cut (he faces right): + turns clockwise.
function wheelGeom(fig) {
  if (fig._wh !== undefined) return fig._wh; const B = fig.rider.byId;
  if (!['N', 'F'].every((s) => B['thigh' + s] && B['shin' + s] && B['wheel' + s])) return (fig._wh = null);
  const one = (s) => { const h = B['thigh' + s].at, d1 = B['shin' + s].at, d2 = B['wheel' + s].at;
    const G = { hip: h, L1: Math.hypot(d1[0], d1[1]), L2: Math.hypot(d2[0], d2[1]), a1: Math.atan2(d1[1], d1[0]), a2: Math.atan2(d2[1], d2[0]), ankle: [h[0] + d1[0] + d2[0], h[1] + d1[1] + d2[1]] };
    G.off = solveLeg({ ...G, off: [0, 0] }, d1[0] + d2[0], d1[1] + d2[1]); return G; };
  // the spear's axis, butt to point, in the forearm's frame at rest (its pivot is in the fist): the thrust slides it along this
  const W = B.weapon, ax = W ? [W.ox + W.w * 0.9, W.oy + W.h * 0.1] : [1, -1], al = Math.hypot(ax[0], ax[1]);
  return (fig._wh = { N: one('N'), F: one('F'), dir: [ax[0] / al, ax[1] / al], spear: Math.atan2(ax[1], ax[0]) / D2R_ });
}
function wheelsPose(fig, P, u, now, o) {
  const G = wheelGeom(fig); if (!G || u.state === 'dead' || o.fallen != null) return P;
  const id = u.id || 0, v = o.v || 0, s = Math.min(1, v / 220), acc = Math.max(-6, Math.min(6, (o.acc || 0) * 0.008)), cl = o.cloth || 0;
  const bp = 2 * Math.PI * (o.bph != null ? o.bph : now * 0.45 + id * 0.31), wp = o.wph != null ? o.wph : now * 2.2 + id;
  const R = {};
  // the blow: l (-1 gathered .. 1 driven home), on the strike clock
  let l = 0; const st = o.strike, strike = st != null && st > -0.22 && st < 0.7;
  if (strike) l = st < 0 ? -easeS((st + 0.22) / 0.22) : st < 0.08 ? -1 + 2 * easeS(st / 0.08) : st < 0.3 ? 1 - 0.15 * (st - 0.08) / 0.22 : 0.85 * (1 - easeS((st - 0.3) / 0.4));
  const g = Math.max(0, -l), k = Math.max(0, l);
  let hurt = 0; if (u.state === 'stun' && !strike) { const t = u.stateT || 0; hurt = t < 0.1 ? easeS(t / 0.1) : Math.max(0, 1 - (t - 0.1) / 0.5); }
  // the body: a crouch and a bob (cut px, + is down) and a lean into his speed, a start and a stop; the blow leans back then drives
  // (his painted legs stand nearly straight, so a cut px of sink is ~10 degrees at the knee: the give is kept small; the whole figure
  // floats a little on its fire ($bob) and the legs take the bob a beat later)
  const sink = 0.6 + 0.5 * s + (0.4 + 0.8 * s) * (0.5 + 0.5 * Math.sin(bp - 0.7)) + 2 * k + 3 * hurt;
  R.$bob = (1.2 + 1.2 * s) * (0.5 + 0.5 * Math.sin(bp));
  const lean = 1.5 + 3 * s + 0.5 * Math.max(-3, Math.min(3, acc)) + 0.6 * Math.sin(bp - 0.9) * (0.3 + s);
  R.torso = lean * (1 - Math.max(g, k)) - 4 * g + 5 * k - 7 * hurt + (s ? 0 : 0.6 * Math.sin(now * 2.1 + id));
  R.$off = { torso: [0, sink] };
  R.head = -0.6 * (R.torso - 2) + 1.2 * Math.sin(now * 1.1 + id) - 2 * k + 2 * g;
  // the legs: each hip held where it is at rest (sunk by the bob; the lean turns the body above it, the thigh sliding a little under
  // the skirt), each ankle where it stands at rest on its wheel; solved between them
  const tor = R.torso * D2R_, c = Math.cos(-tor), sn = Math.sin(-tor);
  for (const sd of ['N', 'F']) { const L = G[sd], hx = L.hip[0], hy = L.hip[1], ux = hx * c - hy * sn - hx, uy = hx * sn + hy * c - hy;   // the hip moved back to its place, in the body's frame
    R.$off['thigh' + sd] = [ux, uy];
    const ax = L.ankle[0] - hx, ay = L.ankle[1] - hy - sink, tx = ax * c - ay * sn, ty = ax * sn + ay * c;
    const [th, sh] = solveLeg(L, tx, ty); R['thigh' + sd] = th; R['shin' + sd] = sh; R['wheel' + sd] = -(R.torso + th + sh);
    R['spoke' + sd] = ((o.spin != null ? o.spin : now * 1.2) / D2R_) % 360;
    // the cuff lags the bob and trails his speed
    R['hem' + sd] = -(th + sh) * 0.25 + 3 * s + 2.2 * Math.cos(bp + 0.6) * (0.4 + s); }
  // the flames: a flicker (the strips' fast wave), drawn up and back with his speed
  const f1 = Math.sin(now * 17 + id), f2 = Math.sin(now * 23 + id * 1.7);
  R.flameN = -4 * s + 1.2 * f1; R.flameF = -4 * s + 1.2 * f2;
  R.$sq = { flameN: [1 + 0.03 * f2, 1 + 0.06 * f1 + 0.08 * s], flameF: [1 + 0.03 * f1, 1 + 0.06 * f2 + 0.08 * s] };
  // the skirt's flaps trail his speed and swing after the bob
  R.skirtF = 2.5 * s + 0.4 * acc + 2.2 * Math.cos(bp + 0.4) * (0.4 + s) + 4 * k - 3 * g;
  R.skirtB = 2.2 * s + 0.35 * acc + 1.8 * Math.cos(bp + 0.9) * (0.4 + s) + 2.5 * k;
  // the 混天绫: lifted and drawn out with speed (cl, drawUnit's spring: it overshoots on a start and a stop), drooping and coiled at rest
  const fl = Math.max(-0.4, Math.min(1.25, cl / 14)), rest = 1 - Math.min(1, Math.max(0, fl)), sw = (i, a) => a * Math.sin(now * (0.7 + 0.15 * i) + id + i * 1.3) * (0.4 + 0.6 * rest);
  for (const [i, n] of [[0, 'lingH'], [1, 'lingA'], [2, 'lingR'], [3, 'lingL']]) R[n] = -2.5 * rest + 2 * fl + sw(i, 1.2) + 3 * k - 2 * g - 3 * hurt;
  const sq = () => [1 + 0.14 * fl - 0.13 * rest + 0.06 * k, 1 - 0.03 * fl + 0.03 * rest];
  for (const n of ['lingH', 'lingA', 'lingR', 'lingL']) R.$sq[n] = sq();
  R.$wave = { amp: 0.45 + 0.6 * s, phase: wp, lean: 1.1 * rest - 0.5 * Math.max(0, fl), snap: 0.2 * k };
  // the far arm and its ring: they lag the bob and a start, and are flung back against the thrust
  R.arm2 = 3.5 * Math.cos(bp + 1.1) * (0.4 + s) - 1.4 * acc + 1.2 * Math.sin(now * 1.6 + id) - 4 * g + 5 * k + 6 * hurt;
  // the near arm and the spear: carried, riding the bob; gathered (the arm drawn back, the elbow bent, the point raised, slid back
  // through the fist); driven (the arm reaching, the elbow opening, the spear levelled and slid forward through the fist)
  R.arm = 2 * Math.sin(bp + 0.3) * (0.3 + s) + 18 * g - 42 * k - 10 * hurt;
  R.fore = -1.5 * Math.sin(bp + 0.8) * (0.3 + s) - 16 * g + 34 * k - 8 * hurt;
  const want = G.spear - 12 * g + (-15 - G.spear) * k + 25 * hurt;   // the spear's angle on screen: as painted, raised in the gather, levelled when driven
  R.weapon = want - G.spear - (R.torso + R.arm + R.fore) + (strike || hurt ? 0 : 1.5 * Math.sin(bp + 1.4));
  const slide = -26 * g + 64 * k, wr = R.weapon * D2R_; if (slide) R.$off.weapon = [(G.dir[0] * Math.cos(wr) - G.dir[1] * Math.sin(wr)) * slide, (G.dir[0] * Math.sin(wr) + G.dir[1] * Math.cos(wr)) * slide];
  R.$run = 0.1 * k - 0.02 * g;
  return { ...P, rider: R };
}
// ---- 雷震子 in flight (KEY_FIGURES wings; rigs/leizhenzi.json by lab lz_rig2.py). He flies on his wings and his body hangs from them:
// the root is between his shoulders. The wings beat at a rate and depth his speed sets (slow and shallow as he hovers, quick and deep in
// flight), the downstroke quick and the upstroke slow, the far wing a little after the near; each downstroke lifts him ($bob) and the
// body swings under the wings a beat later, pitched forward with his speed, the legs trailing and kicking after it, the head held level.
// His strike is a stoop on the strike clock (o.strike): the wings rise and he rears back with the club drawn back over his head; then
// the wings beat down hard, he pitches forward and down with a lunge and brings the club over and down, his legs kicking back.
// As cut (he faces right): + turns clockwise; his near wing reaches forward and down, the far wing back and up.
function flyPose(fig, P, u, now, o) {
  if (u.state === 'dead' || o.fallen != null) return P;
  const id = u.id || 0, v = o.v || 0, s = Math.min(1, v / 220), acc = Math.max(-6, Math.min(6, (o.acc || 0) * 0.008));
  const fp = o.fph != null ? o.fph : now * (1.1 + 1.5 * s) + id * 0.37, ph = frac(fp);
  // the beat: -1 at the bottom of the downstroke, +1 at the top; the downstroke takes 0.38 of the cycle
  const beat = (q) => { q = frac(q); return q < 0.38 ? Math.cos(Math.PI * q / 0.38) : -Math.cos(Math.PI * (q - 0.38) / 0.62); };
  const bN = beat(ph), bF = beat(ph - 0.06), down = ph < 0.38 ? Math.sin(Math.PI * ph / 0.38) : 0;
  let l = 0; const st = o.strike, strike = st != null && st > -0.22 && st < 0.7;
  if (strike) l = st < 0 ? -easeS((st + 0.22) / 0.22) : st < 0.1 ? -1 + 2 * easeS(st / 0.1) : st < 0.3 ? 1 - 0.2 * (st - 0.1) / 0.2 : 0.8 * (1 - easeS((st - 0.3) / 0.4));
  // his dive (thunderDive; o.dive, seconds from the rules' event, which carry him along its line for 0.35 s): he rears with the wings up
  // (0-0.07 s), stoops and brings the club over and down to land at 0.16 s (render-spike's bolt leaves the club's tip there), eases to a
  // stoop with the club forward and down along the line by 0.24 s, holds it to 0.35 s and comes out of it by 0.6 s
  const dv = o.dive, dive = dv != null && dv >= 0 && dv < 0.6;
  if (dive) l = dv < 0.07 ? -easeS(dv / 0.07) : dv < 0.16 ? -1 + 2 * easeS((dv - 0.07) / 0.09) : dv < 0.24 ? 1 - 0.45 * easeS((dv - 0.16) / 0.08) : dv < 0.35 ? 0.55 : 0.55 * (1 - easeS((dv - 0.35) / 0.25));
  const g = Math.max(0, -l), k = Math.max(0, l);
  let hurt = 0; if (u.state === 'stun' && !strike) { const t = u.stateT || 0; hurt = t < 0.1 ? easeS(t / 0.1) : Math.max(0, 1 - (t - 0.1) / 0.5); }
  const A = (14 + 14 * s) * (1 - 0.6 * Math.max(g, k)), R = {};
  // the wings: raised and held through the gather, beaten down hard into the blow
  const up = g - k;
  R.wingN = -(A * bN + 26 * up) + 3 * hurt; R.wingF = A * bF + 30 * up - 6 * hurt;
  // the body under the wings: lifted by each downstroke, swinging a beat later, pitched forward with speed and into a start
  R.$bob = (1.5 + 2.5 * s) * down + 2 * g - 3 * k;
  const swing = (2 + 3 * s) * Math.sin(2 * Math.PI * (ph - 0.2));
  R.torso = 4 + 14 * s + 0.8 * acc + swing - 12 * g + 26 * k - 14 * hurt + (s ? 0 : 1.2 * Math.sin(now * 1.3 + id));
  R.head = -0.7 * (R.torso - 4) + 1.2 * Math.sin(now * 1.1 + id) + 4 * g - 6 * k;
  // the legs hang and trail: back with speed, swinging after the body; drawn up in the gather and kicked back in the blow
  const lag = Math.sin(2 * Math.PI * (ph - 0.35));
  R.thighN = 6 * s + 4 * lag * (0.5 + s) - 10 * g + 14 * k + 10 * hurt; R.shinN = 8 * s + 6 * Math.sin(2 * Math.PI * (ph - 0.5)) * (0.5 + s) + 18 * g + 16 * k;
  R.thighF = 10 * s + 4 * Math.sin(2 * Math.PI * (ph - 0.45)) * (0.5 + s) - 6 * g + 20 * k + 6 * hurt; R.shinF = 6 * s + 5 * Math.sin(2 * Math.PI * (ph - 0.6)) * (0.5 + s) + 12 * g + 14 * k;
  R.footN = -0.6 * (R.shinN) + 4 * k; R.footF = -0.5 * R.shinF + 4 * k;
  // the far arm swings with the beat; the near arm and the club: carried, raised over his head in the gather, brought over and down
  R.arm2 = 6 * bN * (0.5 + s) - 1.2 * acc - 10 * g + 22 * k + 14 * hurt;
  R.arm = 2 * Math.sin(2 * Math.PI * (ph - 0.15)) * (0.5 + s) - 34 * g + 96 * k - 10 * hurt;
  R.fore = -18 * g + 30 * k + 6 * hurt; R.hand = -10 * g + 20 * k;
  R.$run = dive ? 0 : 0.14 * k - 0.03 * g;   // (the rules carry him along a dive: no lunge of the art's own)
  return { ...P, rider: R };
}
// ---- 纣王's held end (KEY_FIGURES held; rigs/zhouwang-end.json by lab zw_end_rig.py): he kneels still in the fire, a slow breath in his
// body, the crown's jade strings and the pendants before him stirring in the heat; at 3.5 s into his fall (o.held) he lifts his face to
// the tower and keeps it there. As cut (he faces right): - turns the face up.
function heldPose(fig, u, now, o) {
  const id = u.id || 0, h = o.held != null ? o.held : 0, lift = easeS((h - 3.5) / 0.1), br = Math.sin(now * 1.3 + id);
  return { torso: 0, $sq: { torso: [1, 1 + 0.006 * br] }, head: 0.6 * Math.sin(now * 0.7 + id) - 7 * lift + 0.4 * br,
    strF: 1.2 * Math.sin(now * 1.7 + id) + 3 * lift, strB: 1.5 * Math.sin(now * 1.5 + id + 1) + 3 * lift, pend: 0.5 * Math.sin(now * 1.1 + id),
    $wave: { amp: 0.6 + 0.3 * Math.sin(now * 3.1 + id), phase: now * 2.4 + id, lean: 0, snap: 0 } };
}
// ---- 纣王's foxes in their long robes (KEY_FIGURES robe; rigs by lab dj_rig2.py and its kin). Her legs are under the robe, so she walks
// as a lady does in it: short steps, each boot planted while she moves over it (keyed to the ground covered, o.gait) and brought
// forward under the hem, the body bobbing a little at each step and leaning into her speed; the hem swings after the steps; the tails,
// the ribbons and the sashes stream back with speed (o.cloth) and sway at rest. Her blow on the strike clock: the sword arm drawn back,
// then a cut forward and down with a step into it. 'ride' (render-spike draws her riding her lane on her demon wind in foxBlades): the
// boots together off the ground, leaning hard into the wind, everything streaming, the blade held out before her.
// As cut (she faces right): + turns clockwise.
function robedPose(fig, P, u, now, o) {
  if (u.state === 'dead' || o.fallen != null) return P;
  const id = u.id || 0, ride = u.state === 'ride', v = ride ? 260 : o.v || 0, s = Math.min(1, v / 200), cl = ride ? 18 : o.cloth || 0;
  const walk = ride ? 0 : Math.max(0, Math.min(1, (v - 10) / 40)), C = 0.42 * fig.F.height, ph = frac((o.gait || 0) / C + id * 0.37), Sx = (C / 2) / fig.scale;
  let l = 0; const st = o.strike, strike = st != null && st > -0.22 && st < 0.7;
  if (strike) l = st < 0 ? -easeS((st + 0.22) / 0.22) : st < 0.08 ? -1 + 2 * easeS(st / 0.08) : st < 0.3 ? 1 - 0.2 * (st - 0.08) / 0.22 : 0.8 * (1 - easeS((st - 0.3) / 0.4));
  const g = Math.max(0, -l), k = Math.max(0, l), R = { $off: {} };
  let hurt = 0; if (u.state === 'stun' && !strike) { const t = u.stateT || 0; hurt = t < 0.1 ? easeS(t / 0.1) : Math.max(0, 1 - (t - 0.1) / 0.5); }
  // the boots: planted while she moves over them, brought forward under the hem; in the blow the near boot steps into it
  const foot = (q) => { q = frac(q); if (q < 0.5) return [Sx * (0.5 - 2 * q), 0]; const e = easeS((q - 0.5) / 0.5); return [Sx * (-0.5 + e), -0.18 * Sx * Math.sin(Math.PI * e)]; };
  const fN = foot(ph), fF = foot(ph + 0.5);
  const tgt = { N: [fN[0] * walk + 0.25 * Sx * k, fN[1] * walk - (ride ? 0.35 * Sx : 0)], F: [fF[0] * walk - (ride ? 0.15 * Sx : 0), fF[1] * walk - (ride ? 0.3 * Sx : 0)] }, B = fig.rider.byId;
  for (const sd of ['N', 'F']) { const t = tgt[sd], fp = sd === 'N' ? (ride ? -14 : 6 * walk * Math.sin(2 * Math.PI * ph)) : (ride ? -18 : 6 * walk * Math.sin(2 * Math.PI * ph + Math.PI));
    // in trousers (胡喜媚: a leg part turning at the hip, the boot at its foot): the leg turns so its foot is where the boot is planted
    // (forward is a turn against the clock), the boot kept level and lifted in the swing; in a robe the boot moves under the hem
    if (B['leg' + sd]) { const a = B['foot' + sd].at, Lg = Math.hypot(a[0], a[1]), th = -Math.asin(Math.max(-0.6, Math.min(0.6, t[0] / Lg))) / D2R_;
      R['leg' + sd] = th; R['foot' + sd] = -th + fp; R.$off['foot' + sd] = [0, t[1]]; }
    else { R.$off['foot' + sd] = t; R['foot' + sd] = fp; } }
  // the body over them: a bob at each step, a lean into speed; riding, leaning hard into the wind and lifted off the ground
  const step = Math.sin(4 * Math.PI * ph);
  R.$bob = 0.04 * Sx * walk * (1 - Math.abs(step)) + (ride ? 0.6 * Sx + 0.08 * Sx * Math.sin(now * 3 + id) : 0);
  R.torso = 2 * s + 1.2 * walk * Math.sin(2 * Math.PI * ph) + (ride ? 10 : 0) - 5 * g + 8 * k - 10 * hurt + (walk || ride ? 0 : 0.8 * Math.sin(now * 1.4 + id));
  R.head = -0.6 * R.torso + 1.2 * Math.sin(now * 1.1 + id) + (ride ? 4 : 0);
  // the sword arm: carried, swinging a little with the steps; drawn back, then cut forward and down; riding, held out before her
  R.arm = -3 * walk * Math.sin(2 * Math.PI * ph) - 40 * g + 70 * k + (ride ? 22 : 0) - 12 * hurt; R.weapon = -20 * g + 30 * k + (ride ? -10 : 0);
  // cloth: lifted and drawn back with speed, swaying and drooping at rest
  const fl = Math.max(-0.4, Math.min(1.3, cl / 14)), rest = 1 - Math.min(1, Math.max(0, fl)), sw = (i, a) => a * Math.sin(now * (0.8 + 0.15 * i) + id + i * 1.3) * (0.4 + 0.6 * rest);
  R.tailA = 3 * fl - 2 * rest + sw(0, 2.5) + 5 * k; R.ribH = 6 * fl + sw(2, 4); R.ribB = 2.5 * fl + sw(3, 1.8);   // a broad sash part turns little: its far ends travel far
  R.$sq = { tailA: [1 + 0.08 * fl - 0.05 * rest, 1], ribH: [1 + 0.12 * fl, 1], ribB: [1 + 0.12 * fl, 1] };
  // the tail fan and the hem are too broad to bend as strips: skinned, they bend at their root (the fan's at her hips, the hem's at the robe)
  R.hem = 2 * s + 1.8 * walk * Math.sin(2 * Math.PI * ph - 0.8) + 2 * k;
  R.$wave = { amp: 0.4 + 0.7 * s, phase: now * (2.2 + 5 * s) + id, lean: 0.8 * rest - 0.4 * Math.max(0, fl), snap: 0.3 * k };
  R.$run = 0.08 * k;
  return { ...P, rider: R };
}
const birdShape = new Map();   // unit id -> the shape of his last wind-up, for its blow
function birdPose(fig, u, now, x, y, o) {
  const st = u.state, t = u.stateT || 0, id = u.id || 0, sm = (a, b, v) => easeS((v - a) / (b - a));
  const moving = o.v != null ? o.v > 25 && st !== 'windup' && st !== 'stun' : st === 'walk' || st === 'charge';
  const R = { $fan: 0.15 + 0.05 * Math.sin(now * 1.3 + id), neck: 2 * Math.sin(now * 0.9 + id), head: 3 * Math.sin(now * 1.7 + id), wingN: 0, wingF: 0, body: 0, thighN: 0, thighF: 0 };
  if (moving) { const ph = frac((x * 0.9 + y * 0.6) / (0.9 * fig.F.height + 60) + id * 0.37) * Math.PI * 2;
    R.thighN = 20 * Math.sin(ph); R.thighF = -20 * Math.sin(ph); R.neck = -4 * Math.sin(ph * 2); R.head = 5 * Math.sin(ph * 2); R.body = 1.5 * Math.sin(ph * 2); R.$fan = 0.1; }
  if (o.formT != null && o.formT < 1.6) { const f = o.formT, open = sm(0, 0.5, f) * (1 - 0.75 * sm(1.0, 1.6, f));   // shown: the fan unfurls wide, the wings lift once
    R.$fan = Math.max(R.$fan, open); R.wingN = 35 * Math.sin(Math.PI * Math.min(1, f / 0.9)); R.wingF = R.wingN * 1.2; R.neck = -10 * open; }
  if (o.fallen != null || st === 'dead') { const s = o.fallen != null ? o.fallen : t, k = sm(0, 0.5, s), tr = Math.sin(now * 23) * (1 - sm(1.6, 2.2, s));
    return { mount: {}, rider: { $fan: -0.2 * k, $fanTurn: 0, neck: 34 * k + 2 * tr, head: 24 * k, wingN: -5 * k + 3 * tr, wingF: -4 * k, body: 5 * k, thighN: 8 * sm(1.8, 2.4, s), thighF: -6 * sm(1.8, 2.4, s), $bob: -170 * sm(1.8, 3.0, s) } }; }
  const shape = st === 'windup' ? (o.warn && o.warn.shape) || '' : birdShape.get(id) || '';
  if (st === 'windup') birdShape.set(id, shape);
  const kind = shape === 'sweep' || shape === 'rings' || shape === 'dark' ? 'fan' : shape === 'circles' ? 'rain' : shape === 'wings' ? 'beat' : 'peck';
  if (st === 'windup') {
    const k = easeS(Math.min(1, (o.warn && o.warn.time > 0 && u.actT != null ? Math.max(0, 1 - u.actT / o.warn.time) : t / 0.45) * 1.6)), sh = Math.sin(now * 41) * k;
    if (kind === 'fan') { R.$fan = 0.15 + 0.85 * k; R.$fanTurn = 9 * Math.sin(now * 2.6 + id) * k; R.neck = -9 * k; R.head = -6 * k; R.wingN = 14 * k; R.wingF = 18 * k; }
    else if (kind === 'rain') { R.$fan = 0.15 + 0.6 * k; R.wingN = 70 * k + 5 * sh; R.wingF = 86 * k + 6 * sh; R.neck = -6 * k; R.body = -3 * k; }
    else if (kind === 'beat') { R.$fan = 0.15 + 0.3 * k; R.wingN = 58 * k + 2 * sh; R.wingF = 78 * k + 2 * sh;   // both raised and swept back, the far one higher (58 and 78), so neither stands like a blade
      R.body = -5 * k; R.neck = -10 * k; R.head = -8 * k; }
    else { R.neck = -14 * k; R.head = -10 * k; R.wingN = 22 * k; R.wingF = 26 * k; R.body = -4 * k; R.$fan = 0.15 + 0.4 * k; }
  } else if (st === 'attack' || (st === 'skill' && t < 0.6)) {
    const a = sm(0, 0.12, t), b = sm(0.3, 0.7, t);   // the release, then home
    if (kind === 'fan') { R.$fan = 1 - 0.85 * b; R.$fanTurn = (-16 + 36 * a) * (1 - b); R.neck = -9 * (1 - b); R.wingN = 14 * (1 - b); R.wingF = 18 * (1 - b); }
    else if (kind === 'rain') { const sn = 70 - 62 * a; R.$fan = 0.75 * (1 - b) + 0.15; R.wingN = sn * (1 - b) + 4 * Math.sin(now * 37) * (1 - b); R.wingF = (sn + 16) * (1 - b); }
    else if (kind === 'beat') { R.wingN = (58 - 78 * a) * (1 - b); R.wingF = (78 - 88 * a) * (1 - b); R.body = (-5 + 9 * a) * (1 - b); R.neck = (-10 + 16 * a) * (1 - b); R.$fan = 0.45 * (1 - b) + 0.15; }
    else { R.neck = (-14 + 40 * a) * (1 - b); R.head = (-10 + 26 * a) * (1 - b); R.wingN = 22 * (1 - b); R.wingF = 26 * (1 - b); }
  } else if (st === 'stun') { const k = t < 0.1 ? easeS(t / 0.1) : Math.max(0.5, 1 - (t - 0.1)), fl = Math.sin(now * 30);
    R.body = -11 * k; R.neck = -16 * k; R.head = -10 * k; R.wingN = (38 + 10 * fl) * k; R.wingF = (46 + 10 * fl) * k; R.$fan = 0.15 - 0.35 * k; R.thighN = -14 * k; R.thighF = 10 * k; }
  return { mount: {}, rider: R };
}
function unitPose(fig, u, now, x, y, o = {}) {
  const F = fig.F, S = fig.states, st = u.state, t = u.stateT || 0, foot = fig.foot;
  if (F.still) return S.idle[0];
  if (F.bird) return birdPose(fig, u, now, x, y, o);
  if (F.ape) return apePose(fig, o.ape || { t: 1, life: 2, v: 0 }, now);
  if (o.fallen != null) return fallenPose(fig, o.fallen, now);
  if (st === 'dead') { const L = S.fall, q = Math.min(L.length - 1, t / 0.14), i = Math.floor(q); return i >= L.length - 1 ? L[L.length - 1] : lerpP(L[i], L[i + 1], easeS(q - i)); }
  // the gait follows how fast he really moves on the ground (o.v, px/s, measured by drawUnit), so a rush or a slide the rules give
  // any state name still gallops; the state names are the fallback when no measure exists yet
  const named = st === 'walk' || st === 'charge' || st === 'gallop' || st === 'skill' || st === 'flee', v = o.v;
  const moving = v != null ? v > 25 && st !== 'windup' && st !== 'stun' : named, fast = st === 'charge' || st === 'gallop' || (v != null && v > 220);
  const speed = moving ? (v != null ? Math.min(340, v * 1.15) : fast ? 300 : Math.min(200, (u.speed || 90) * 1.2)) : 0, g = Math.min(1, speed / 300), still = !moving;
  const stride = foot ? 0.9 * F.height + 40 : 2.1 * F.height + 30, phase = frac((x * 0.9 + y * 0.6) / stride + (u.id || 0) * 0.37);
  let base;
  if (foot) base = { mount: {}, rider: still ? footIdle(frac(now * 0.9 + (u.id || 0) * 0.29)) : footMove(phase) };
  else { const m = mountPose(phase, speed, fast, still); if (still) { const b = Math.sin(now * 2.2 + (u.id || 0)); m.neck = -2 + 3 * Math.sin(now * 0.7 + (u.id || 0)); m.tail = -6 + 5 * Math.sin(now * 1.3); m.body = 0.4 * b; m.$bob = 0.8 * b; }
    const rock = Math.sin((phase + 0.1) * Math.PI * 2);
    base = { mount: m, rider: { torso: 3 * g - (m.body || 0) * 0.6 + 1.5 * g * rock + 1 * Math.sin(now * 1.7 + (u.id || 0)), head: -1.5 * g * rock, arm: 3 * Math.sin(now * 1.5 + (u.id || 0)) + 3 * g * rock, weapon: -2 * Math.sin(now * 1.5 + 0.4) } }; }
  let P = base, snap = 0;
  const A = S.attack;
  if (st === 'windup') {   // the gathering, held and trembling until the blow; the pattern's shape bends it so each warned blow reads
    const k = o.warn && o.warn.time > 0 && u.actT != null ? Math.min(1, Math.max(0, 1 - u.actT / o.warn.time)) : Math.min(1, t / 0.45);
    const G = gatherFor(F, A, o.warn && o.warn.shape, foot, now);
    P = lerpP(base, G, easeS(Math.min(1, k * 1.8)));
    if (k > 0.6) { const q = (k - 0.6) / 0.4; P.rider.arm = (P.rider.arm || 0) + Math.sin(now * 47) * 3 * q; P.rider.torso += Math.sin(now * 39) * 1.2 * q; }
  } else if (st === 'attack' || (st === 'skill' && t < 0.6)) {
    P = t < 0.08 ? lerpP(A[0], A[1], easeS(t / 0.08)) : t < 0.3 ? lerpP(A[1], A[2], easeS((t - 0.08) / 0.22)) : lerpP(A[2], base, easeS(Math.min(1, (t - 0.3) / 0.3)));
    snap = Math.max(0, 1 - t / 0.4);
  } else if (st === 'stun') P = lerpP(base, S.hurt[0], t < 0.1 ? easeS(t / 0.1) : Math.max(0.55, 1 - (t - 0.1)));
  else if (st === 'rest' && !foot) {   // winded after a charge: head low, flanks heaving
    const k = Math.min(1, t / 0.25), hv = Math.sin(now * 6 + (u.id || 0));
    P = { mount: { ...base.mount, neck: (base.mount.neck || 0) + 16 * k, body: (base.mount.body || 0) + 2 * k + 0.8 * hv, $bob: 1.2 * hv }, rider: { ...base.rider, torso: (base.rider.torso || 0) + 6 * k, arm: (base.rider.arm || 0) + 10 * k } }; }
  // a true form's strike (o.strike: seconds from his cast, set by drawUnit) takes the place of the attack keys above
  if (F.glide && o.strike != null && o.strike > -0.22 && o.strike < 0.7 && st !== 'dead') { P = godStrike(F, base, o.strike, foot); snap = o.strike > 0.1 && o.strike < 0.5 ? 1 - (o.strike - 0.1) / 0.4 : 0; }
  // a fully rigged true form (F.travel) strikes on the same clock with its own attack keys: gathered before the cast, the blow,
  // the follow-through, and home by 0.7 s, past the rules' 0.3 s attack state
  else if (F.travel && o.strike != null && o.strike > -0.22 && o.strike < 0.7 && st !== 'dead' && st !== 'windup') { const s = o.strike;
    P = s < 0 ? lerpP(base, A[0], easeS((s + 0.22) / 0.22)) : s < 0.08 ? lerpP(A[0], A[1], easeS(s / 0.08)) : s < 0.3 ? lerpP(A[1], A[2], easeS((s - 0.08) / 0.22)) : lerpP(A[2], base, easeS((s - 0.3) / 0.4));
    snap = s > 0 && s < 0.4 ? 1 - s / 0.4 : 0; }
  if (F.glide) {   // a god does not stride: legs still, the figure floats with a slow bob and his cloud drifts (no holes where feet covered cloud)
    const M = P.mount === base.mount && P === base ? (P = { ...P, mount: { ...P.mount }, rider: { ...P.rider } }).mount : P.mount, Rr = P.rider;
    for (const k of ['legA', 'legB', 'legC', 'legD', 'legA2', 'legB2', 'legC2', 'legD2']) M[k] = 0;
    for (const k of ['thighN', 'thighF', 'shinN', 'shinF', 'legN']) Rr[k] = 0;
    const b = Math.sin(now * 1.6 + (u.id || 0)), hgt = F.height / fig.scale; if (foot) Rr.$bob = 3 * b - 3 + (Rr.$lift || 0) * hgt; else M.$bob = 3 * b - 3 + (M.$lift || 0) * hgt;
    Rr.cloud = 3 * Math.sin(now * 0.9); M.cloud = 3 * Math.sin(now * 0.9);
    Rr.hound = st === 'windup' ? 12 : st === 'attack' ? -34 * Math.max(0, 1 - t / 0.5) : 4 * Math.sin(now * 3.1);   // 哮天犬 crouches, then leaps with the blow
    if (!foot) { M.neck = (M.neck || 0) + 3 * Math.sin(now * 1.1); M.tail = 8 * Math.sin(now * 1.7); } }
  const tr = trail(now + (u.id || 0) * 0.3, speed, snap), R = P === base ? { ...P.rider } : P.rider;
  if (F.maxTurn) {   // a god is cut from one great picture: body parts turn only as far as the cut has paint under them; his weapon, hound and cloud turn freely
    const L = F.maxTurn, cl = (o2, root) => { for (const k in o2) if (k[0] !== '$' && typeof o2[k] === 'number' && !FREE.test(k) && k !== root) { const l = k === 'cloak' ? L / 2 : L; o2[k] = Math.max(-l, Math.min(l, o2[k])); } };   // the ribbons are the biggest cut: half the turn
    const rr = foot ? 'torso' : null; if (P.rider === R) { const c = { ...R }; cl(c, rr); Object.assign(R, c); } else cl(R, rr); if (P.mount) { P.mount = { ...P.mount }; cl(P.mount, 'body'); }
    for (const k of F.fixed || []) R[k] = 0; }   // parts whose cut opens at any turn
  // limits: [min, max] degrees for single parts of one figure (土行孙's true form: the staff only ever tips forward, away from his
  // head; the head and arm only as far as his cut has paint under them), the legs left free to stride
  // gain: a key's motion scaled for one figure (土行孙 riding his earth-wave: his legs pump on it rather than stride, his body
  // rocks less); roll: { part: [degrees, phase] } a rolling sway added in step with the walk (slowly when he stands)
  if (F.gain) for (const k in F.gain) if (typeof R[k] === 'number') R[k] *= F.gain[k];
  // hands: weapons turning in their fists through a true form's strike, each a beat after the last ({ part: [gather, blow, lag s] }),
  // and a slow sway at rest (哪吒's true form: the near 火尖枪 drive, the far 乾坤圈, sword and 金砖 flick back in turn, the bell swings)
  if (F.hands) { let i = 0; for (const k in F.hands) { const [hg, hh, lag] = F.hands[k], s = o.strike != null && st !== 'dead' && st !== 'windup' ? o.strike - lag : null;
    const e = s == null || s <= -0.22 || s >= 0.7 ? 0 : s < 0 ? hg * easeS((s + 0.22) / 0.22) : s < 0.08 ? hg + (hh - hg) * easeS(s / 0.08) : s < 0.3 ? hh : hh * (1 - easeS((s - 0.3) / 0.4));
    R[k] = (R[k] || 0) + e + 2.5 * Math.sin(now * 1.4 + 1.3 * i++ + (u.id || 0)); } }
  // slide: a part driven along a line in its parent's frame through a true form's strike ({ part: [dx, dy, gather, blow] }, sheet px):
  // 杨戬's true form draws the 三尖两刃刀 back through his fists in the gather and drives it out in the blow
  if (F.slide) { const s = o.strike != null && st !== 'dead' && st !== 'windup' ? o.strike : null;
    for (const k in F.slide) { const [dx, dy, sg, sh] = F.slide[k], e = s == null || s <= -0.22 || s >= 0.7 ? 0 : s < 0 ? sg * easeS((s + 0.22) / 0.22) : s < 0.08 ? sg + (sh - sg) * easeS(s / 0.08) : s < 0.3 ? sh : sh * (1 - easeS((s - 0.3) / 0.4));
      if (e) R.$off = { ...(R.$off || {}), [k]: [dx * e, dy * e] }; } }
  if (F.roll) { const w = still ? now * 0.7 : phase * 2; for (const k in F.roll) R[k] = (R[k] || 0) + F.roll[k][0] * Math.sin((w + F.roll[k][1]) * Math.PI * 2); }
  if (F.limits) for (const k in F.limits) if (typeof R[k] === 'number') R[k] = Math.max(F.limits[k][0], Math.min(F.limits[k][1], R[k]));
  // level: parts that keep their own angle however the torso leans (杨戬's hound runs on the ground beside him; its pivot is the torso's)
  if (F.level) for (const k of F.level) R[k] = (R[k] || 0) - (R.torso || 0);
  // spin: the 风火轮's spokes (哪吒's true form) turn inside their rims with the ground covered, on drawUnit's wheel clock
  if (F.spin) { const a = ((o.spin != null ? o.spin : now * 1.2) / D2R_) % 360; R.wheelN = a; R.wheelF = a + 22.5; }
  { // squash and stretch: the wind-up settles and widens him, the blow stretches him out
    const an = st === 'windup' ? Math.min(1, t / 0.4) : 0, sx = st === 'attack' && t < 0.25 ? 1 - t / 0.25 : 0;
    if ((an || sx) && !R.$sq) R.$sq = { torso: [1 + 0.05 * an - 0.04 * sx, 1 - 0.08 * an + 0.07 * sx] }; }
  // pin: parts held where they stand however the torso leans or squashes, in angle and in place (雷震子's true form keeps his cloud under him through the blow)
  if (F.pin) { const a = (R.torso || 0) * D2R_, c = Math.cos(a), s = Math.sin(a), q = (R.$sq && R.$sq.torso) || [1, 1];
    for (const k of F.pin) { const p = fig.rider.byId[k]; if (!p) continue; R[k] = (R[k] || 0) - (R.torso || 0); const [ax, ay] = p.at;
      R.$off = { ...(R.$off || {}), [k]: [(c * ax + s * ay) / q[0] - ax, (-s * ax + c * ay) / q[1] - ay] }; } }
  // a god's ribbons and aureole are big cut pieces: they sway a little and bend as strips
  { const c = F.glide ? 0.3 : 1; R.cloak = (R.cloak || 0) + (tr.cloak - 6) * c; R.plume = (R.plume || 0) + (tr.plume - 10) * c; }
  R.banner = (R.banner || 0) + tr.banner * (F.bannerSway ?? 1); R.flag = (R.flag || 0) + tr.banner;
  const wave = { amp: 0.4 + 0.6 * g, phase: now * (3 + 2.5 * g) * 2 + (u.id || 0), lean: 0, snap };
  R.$wave = wave; const Mo = P.mount === base.mount && P === base ? { ...P.mount } : P.mount; Mo.$wave = wave;
  return { ...P, mount: Mo, rider: R };
}

const HIDE = new Map();
function hideBut(F, part) { let m = HIDE.get(part); if (!m) { m = {}; for (const k in F.weapons) if (F.weapons[k].part !== part) m[F.weapons[k].part] = 1; HIDE.set(part, m); } return m; }

// The atlases hold about two atlas px per device px (dpr 2, zoom 1); drawn that much smaller with plain bilinear sampling (no mipmaps in
// art/render/glctx.js) the fine ink lines break up and go soft. So each part is shrunk once at load, by halving steps with high-quality
// smoothing (an area filter, as a mipmap would be), to ~1.15 px per device px at the closest zoom; the GL sampler then draws near 1:1.
function shrink(src, w, h) {
  let c = src;
  while (c.width / 2 >= w && c.height / 2 >= h) { const n = document.createElement('canvas'); n.width = Math.ceil(c.width / 2); n.height = Math.ceil(c.height / 2);
    const x = n.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); c = n; }
  if (c.width === w && c.height === h) return c;
  const n = document.createElement('canvas'); n.width = w; n.height = h; const x = n.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); return n;
}
function sharpen(fig, dev) {   // a stage-final boss drawn larger in his duel (F.duel) keeps the px for that size
  const f = fig.scale * dev * 1.15 * (fig.F.duel || 1); if (!(f < 0.85)) return;
  for (const pup of [fig.mount, fig.rider]) for (const p of pup.parts) p.cv = shrink(p.cv, Math.max(2, Math.round(p.w * f)), Math.max(2, Math.round(p.h * f)));
}

function grow(box, pup, M, hide) {   // widen box [l, t, r, b] by every part's corners under its matrix (not the hidden ones)
  for (const p of pup.parts) { const m = M[p.id]; if (!m || (hide && hide[p.id])) continue; for (const [cx, cy] of [[p.ox, p.oy], [p.ox + p.w, p.oy], [p.ox, p.oy + p.h], [p.ox + p.w, p.oy + p.h]]) { const [x, y] = apply(m, cx, cy);
    if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y; if (x > box[2]) box[2] = x; if (y > box[3]) box[3] = y; } }
  return box;
}
function lowestAll(pup, pose) {
  const M = solveS(pup, [1, 0, 0, 1, 0, 0], pose); let y = -1e9;
  for (const p of pup.parts) { const m = M[p.id]; for (const [cx, cy] of [[p.ox, p.oy], [p.ox + p.w, p.oy], [p.ox, p.oy + p.h], [p.ox + p.w, p.oy + p.h]]) y = Math.max(y, apply(m, cx, cy)[1]); }
  return y;
}
function riderBase(fig, Mm) {   // the rider's root matrix: the mount body's matrix moved to the saddle point
  const mb = Mm[fig.seat.id], [sx, sy] = apply(mb, fig.seat.pt[0], fig.seat.pt[1]);
  return [mb[0], mb[1], mb[2], mb[3], sx, sy];
}
function groundDrop(fig, P) { if (fig.F && fig.F.fly != null) return lowestAll(fig.mount, P.mount);   /* the height is measured standing on the cloud; the hover is added when drawn */ return fig.foot ? lowest(fig.rider, P.rider) - (P.rider.$bob || 0) : lowest(fig.mount, P.mount) - (P.mount.$bob || 0); }
function headTop(fig, P) {
  const Mr = fig.foot ?solveS(fig.rider, [1, 0, 0, 1, 0, 0], P.rider) :solveS(fig.rider, riderBase(fig,solveS(fig.mount, [1, 0, 0, 1, 0, 0], P.mount)), P.rider);
  const hasHead = !!fig.rider.byId.head; let top = 1e9; for (const p of fig.rider.parts) { if (hasHead && p.id !== 'head') continue; const m = Mr[p.id];   // a figure with no head (a stone): the top of any part
    for (const [cx, cy] of [[p.ox, p.oy], [p.ox + p.w, p.oy], [p.ox + p.w / 2, p.oy]]) top = Math.min(top, apply(m, cx, cy)[1]); }
  return top;
}

// Cloth and hair bend as a strip where the context can (ctx.drawStrip of art/render/glctx.js; Canvas 2D draws them unbent):
// the edge each part hangs from. pose.$wave = { amp (share of the cell's free length), phase, lean, snap } drives them all.
// the 华盖 sways from its pole's foot, its dome and fringe swinging most; a god's loose ribbon tails (ribbon, ribbon2) hang from their top edge and float
const HANG = { ribH: 'right', ribB: 'right', strF: 'top', strB: 'top', pend: 'top', tail: 'top', cloak: 'right', plume: 'right', banner: 'right', flag: 'right', canopy: 'bottom', ribbon: 'top', ribbon2: 'top', lingH: 'right', lingA: 'right', lingR: 'right', lingL: 'right', flameN: 'bottom', flameF: 'bottom' };
const AMP = { ribH: 0.1, ribB: 0.1, strF: 0.05, strB: 0.06, pend: 0.025, tail: 0.09, cloak: 0.06, plume: 0.1, banner: 0.05, flag: 0.06, canopy: 0.03, ribbon: 0.08, ribbon2: 0.08, lingH: 0.1, lingA: 0.11, lingR: 0.09, lingL: 0.11, flameN: 0.05, flameF: 0.05 };
// a part's wave runs this many times faster than the figure's (哪吒's flames flicker; his 混天绫 sways); such a part takes no snap
const WMUL = { flameN: 3.1, flameF: 3.7 };
const WV = { from: 'top', amp: 0, phase: 0, waves: 0.8, lean: 0, snap: 0, grow: 1.6, n: 8 };
// ---- the pose solved, with squash: pose.$sq = { id: [sx, sy] } scales a part (and what hangs from it) in its own frame.
// M0[id] is where the part would be held rigidly by its parent (its own turn zero): the skinned joint bends from there.
const M0 = {};
function solveS(pup, base, pose = {}) {
  const M = {}, sq = pose.$sq;
  for (const p of pup.parts) {
    const ang = (pose[p.id] ?? p.rot ?? 0) * D2R, c = Math.cos(ang), s = Math.sin(ang), q = sq && sq[p.id];
    const pm = p.parent ? M[p.parent] : base, of = pose.$off && pose.$off[p.id], x = (p.parent ? p.at[0] : 0) + (of ? of[0] : 0), y = (p.parent ? p.at[1] : 0) + (of ? of[1] : 0);   // $off: a part moved in its parent's frame (a blade slid through the hands)
    const e = pm[0] * x + pm[2] * y + pm[4], f = pm[1] * x + pm[3] * y + pm[5];
    if (p.skin) { const m0 = M0[p.uid] || (M0[p.uid] = [0, 0, 0, 0, 0, 0]); m0[0] = pm[0]; m0[1] = pm[1]; m0[2] = pm[2]; m0[3] = pm[3]; m0[4] = e; m0[5] = f; }
    let a = pm[0] * c + pm[2] * s, b = pm[1] * c + pm[3] * s, cc = -pm[0] * s + pm[2] * c, d = -pm[1] * s + pm[3] * c;
    if (q) { a *= q[0]; b *= q[0]; cc *= q[1]; d *= q[1]; }
    M[p.id] = [a, b, cc, d, e, f];
  }
  return M;
}
// ---- skinned joints (where ctx.drawGrid exists, the WebGL context): a jointed part is laid as a small grid whose points near its
// pivot follow the parent and those past a band follow the part itself, blended smoothly between, so a knee, hock, elbow or neck
// BENDS instead of hinging with an overlap or a gap. Canvas 2D draws the parts rigid, as before.
const NOSKIN = /^(w_|weapon2?$|item2$|banner$|flag$|tail$|cloak$|plume$|breath$|canopy$|ribbon2?$|feather\d+b?$|wing[NF]$|rump$|ling[HARL]$|wheel[NF]$|flame[NF]$|spoke[NF]$|str[FB]$|pend$|rib[HB]$)/;   // the peacock's feathers and wings turn whole
let UID = 0;
const RIGID = /[?&]rigid\b/.test((globalThis.location && location.search) || '');   // ?rigid: the old hinged joints, for comparison
function skinOf(p) {
  if (!p.parent || NOSKIN.test(p.id) || Math.min(p.w, p.h) < 6) return null;
  const cx = p.ox + p.w / 2, cy = p.oy + p.h / 2, l = Math.hypot(cx, cy); if (l < 4) return null;
  const ax = cx / l, ay = cy / l, along = Math.abs(ax) > Math.abs(ay), cols = along ? 6 : 2, rows = along ? 2 : 6, n = (cols + 1) * (rows + 1);
  let L = 0; for (const [x, y] of [[p.ox, p.oy], [p.ox + p.w, p.oy], [p.ox, p.oy + p.h], [p.ox + p.w, p.oy + p.h]]) L = Math.max(L, x * ax + y * ay);
  const loc = new Float32Array(n * 2), uv = new Float32Array(n * 2), wt = new Float32Array(n), xy = new Float32Array(n * 2);
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const k = j * (cols + 1) + i, x = p.ox + (p.w * i) / cols, y = p.oy + (p.h * j) / rows;
    loc[k * 2] = x; loc[k * 2 + 1] = y; uv[k * 2] = (p.cv.width * i) / cols; uv[k * 2 + 1] = (p.cv.height * j) / rows;
    const t = Math.max(0, Math.min(1, (x * ax + y * ay) / (0.5 * L))); wt[k] = t * t * (3 - 2 * t); }
  return { cols, rows, loc, uv, wt, xy };
}
function drawPup(ctx, pup, base, pose) {
  const M = solveS(pup, base, pose), hide = pose && pose.$hide, wv = pose && pose.$wave, strip = wv && ctx.drawStrip, grid = ctx.drawGrid && !RIGID && !(pose && pose.$rigid);
  for (const p of pup.order) {
    if (hide && hide[p.id]) continue;
    let m = M[p.id]; const sc = pose && pose.$scale && pose.$scale[p.id]; if (sc) { m = [m[0] * sc, m[1] * sc, m[2], m[3], m[4], m[5]]; M[p.id] = m; }   // drawn longer along its own x (a weapon's shaft)
    if (grid && p.skin) { const K = p.skin, m0 = M0[p.uid];   // the skinned joint: each grid point between the rigid hold and the part's own turn
      for (let k = 0, n = K.wt.length; k < n; k++) { const x = K.loc[k * 2], y = K.loc[k * 2 + 1], w = K.wt[k];
        const ax = m0[0] * x + m0[2] * y + m0[4], ay = m0[1] * x + m0[3] * y + m0[5], bx = m[0] * x + m[2] * y + m[4], by = m[1] * x + m[3] * y + m[5];
        K.xy[k * 2] = ax + (bx - ax) * w; K.xy[k * 2 + 1] = ay + (by - ay) * w; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawGrid(p.cv, K.cols, K.rows, K.xy, K.uv); continue; }
    ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    const h = strip && HANG[p.id];
    if (h) { const L = h === 'top' || h === 'bottom' ? p.h : p.w; WV.from = h; WV.amp = wv.amp * AMP[p.id] * L; WV.phase = wv.phase * (WMUL[p.id] || 1) + p.i * 0.7; WV.lean = (wv.lean || 0) * AMP[p.id] * L; WV.snap = WMUL[p.id] ? 0 : wv.snap || 0;
      ctx.drawStrip(p.cv, 0, 0, p.cv.width, p.cv.height, p.ox, p.oy, p.w, p.h, WV); }
    else ctx.drawImage(p.cv, p.ox, p.oy, p.w, p.h);
  }
  return M;
}

// the eased turn (art/index.js faceOf, -1..1 over 0.12 s) is drawn never narrower than 0.6 of the figure: it squeezes a little,
// then flips at the middle, so no frame shows him edge-on as a sliver
const legible = (f) => (f < 0 ? -1 : 1) * (0.6 + 0.4 * Math.min(1, Math.abs(f)));
const EYE_SHUT = { eyeOpen: 1 }, EYE_OPEN = { eyeShut: 1 };
const FAN = [1, 0.5, 0, -0.5, -1];   // each train feather's share of the spread ($fan > 0 opens the fan: the top feather up, the bottom one down)
function drawFigure(ctx, fig, P, x, y, k, flip, alpha) {
  if (fig.F.train) { const R = { ...P.rider }, b = R.banner || 0, f = R.$fan || 0; fig.F.train.forEach((id, i) => { R[id] = (R[id] || 0) + b + f * 26 * FAN[i]; }); P = { ...P, rider: R }; }   // the train: one angle for all, spread by $fan
  if (fig.F.fan) { const N = fig.F.fan, R = { ...P.rider }, f = R.$fan || 0, tn = R.$fanTurn || 0;   // the peacock's fan: $fan opens it (1: the near half-circle), $fanTurn turns it whole
    N.ids.forEach((id, i) => { R[id] = (R[id] || 0) + f * N.spread[i] + tn * (0.6 + 0.4 * i / (N.ids.length - 1)); });
    if (N.twin) N.ids.slice(0, -1).forEach((id, i) => { R[id + 'b'] = (R[id] + R[N.ids[i + 1]]) / 2 + (N.paint[i + 1] - N.paint[i]) / 2; });
    P = { ...P, rider: R }; }
  if (fig.eye) { const E = P.rider.$eye ? EYE_OPEN : EYE_SHUT; P = { ...P, rider: { ...P.rider, $hide: P.rider.$hide ? { ...P.rider.$hide, ...E } : E } }; }   // the brow's eye: shut, or open when asked (o.eye)
  if (fig.foot) {   // on foot: feet on the ground; lying, the lowest edge of any part on the ground (a little sunk, as cloth lies)
    const R = P.rider, drop = R.$lie ? lowestAll(fig.rider, R) - 6 : lowest(fig.rider, R) - (R.$bob || 0);
    const run = (R.$run || 0) * fig.F.height / fig.scale;   // a lunge forward on the blow
    const hover = R.$lie ? 0 : (fig.F.hover || 0) / fig.scale;   // a flyer (辛环) keeps off the ground until he falls
    ctx.globalAlpha = alpha; const Mf = drawPup(ctx, fig.rider, [flip * k, 0, 0, k, x + flip * run * k, y - (drop + hover) * k], R); fig._Mr = Mf; return grow([1e9, 1e9, -1e9, -1e9], fig.rider, Mf, R.$hide);
  }
  const fly = fig.F.fly != null, standDrop = fly ? lowestAll(fig.mount, STATES.idle[0].mount) : lowest(fig.mount, STATES.idle[0].mount);
  const drop = (fly ? lowestAll(fig.mount, P.mount) + fig.F.fly / fig.scale : lowest(fig.mount, P.mount)) - (P.mount.$bob || 0), run = (P.run || 0) * standDrop * 1.4;
  const base = [flip * k, 0, 0, k, x + flip * run * k, y - drop * k];
  let Mm = null;
  if ((P.mfade ?? 1) > 0) { ctx.globalAlpha = alpha * (P.mfade ?? 1); Mm = drawPup(ctx, fig.mount, base, P.mount); }
  ctx.globalAlpha = alpha;
  let rb;
  if (P.off) {   // thrown from the saddle: moved back and down from where the seat is at a stand; lying, the seat rests just above the ground
    const s = riderBase(fig,solveS(fig.mount, [1, 0, 0, 1, 0, 0], STATES.idle[0].mount)), seatY = s[5] - standDrop;   // seat height above the ground (negative)
    const sx = s[4] + P.off[0] * standDrop * 1.1, sy = seatY * (1 - P.off[1]) - standDrop * 0.1 * P.off[1];
    rb = [flip * k, 0, 0, k, x + flip * sx * k, y + sy * k];
  } else rb = riderBase(fig, Mm);
  const box = Mm ? grow([1e9, 1e9, -1e9, -1e9], fig.mount, Mm) : [1e9, 1e9, -1e9, -1e9];
  const Mr = drawPup(ctx, fig.rider, rb, P.rider); fig._Mr = Mr; return grow(box, fig.rider, Mr, P.rider.$hide);   // [left, top, right, bottom] of what was drawn, in the context's px
}
