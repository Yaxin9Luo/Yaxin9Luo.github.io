import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLanding, renderExplore, MUSEUM_URL, landingCopy, mapNodes, mapSVG, COMPACT_MAP, cardHTML, splitClaim, site, BOARD_MIN} from '../src/landing/landing.js';
import {openFrames} from '../src/board-moments/draw.js';
import {bearings,waveLine} from '../src/board-moments/swell.js';
import {course,gridPoints} from '../src/board-moments/shoal.js';
import {flowerPlan} from '../src/board-moments/stroke.js';
import {sampleRidge} from '../src/board/ridge.js';
import {parseContentRoute} from '../src/exhibition-state.js';
import {PHASES as phases} from '../src/blog/taxonomy.js';
import {profile, publications} from '../src/content.js';
import {publicationRole} from '../src/exhibition-content.js';
import {renderJournal, renderPaperDetail} from '../src/journal.js';
import {mapPhases, opensExploded, enterHintHTML} from '../src/landing/landing.js';
import {selectedPublications} from '../src/content.js';
import {WORKS} from '../src/blog/taxonomy.js';

const ACTIONS = new Set(['section', 'paper', 'project', 'games', 'mascot-toggle', 'start', 'travel', 'language', 'theme', 'home']);

test('the school starts on the projected dot grid, then turns together around the pointer', () => {
  const snap = p => Math.round((p - 1.5) / 20) * 20 + 1.5;
  const origins = gridPoints([726, 382], 240, (x, y) => [snap(x), snap(y)]);
  assert.equal(origins.length, new Set(origins.map(p => p.join(','))).size);
  for (const [x, y] of origins) {
    assert.equal((726 + x) % 20, 1.5);
    assert.equal((382 + y) % 20, 1.5);
  }
  for (let i = 0; i < 40; i++) {
    const at = k => course(k, i / 9, i / 40, 1, 14, -32);
    const [a, b] = at(0), [c, d] = at(1);
    assert.ok(Math.hypot(a - c, b - d) > 75);
    assert.ok(Math.hypot((a + c) / 2 - 14, (b + d) / 2 + 32) < 4);
  }
});

test('the sea grows from the actual touch point and leaves paper above and below it', () => {
  for (const [w, h] of [[390, 844], [1440, 900], [2400, 720]]) {
    const grid = bearings(w * .62);
    const at = [w * .46, h * .41];
    assert.ok(waveLine(grid, w, h, at, 0).line.every(([x, y]) => x === at[0] && y === at[1]));
    for (const t of [.1, .35, .77, 1]) {
      const {line} = waveLine(grid, w, h, at, t);
      assert.ok(line.every(([x, y]) => Number.isFinite(x + y)));
      if (t === 1) {
        assert.ok(line.some(([x]) => x < 0) && line.some(([x]) => x > w));
        assert.ok(line.every(([, y]) => y > 0 && y < h));
      }
    }
  }
});

test('the homepage brush plants a flower at release and carries the gesture into its petals', () => {
  const stroke = [[55, 180, 0], [305, 107, 190], [470, 380, 530]];
  const plan = points => flowerPlan(points, 1440, 900);
  const arc = plan(stroke);
  assert.deepEqual(arc, plan(stroke));
  const line = plan([stroke[0], stroke[2]]);
  const loop = plan([...stroke, [55, 180, 740]]);
  const tap = plan([[6, 14, 0]]);
  for (const [shape, p] of [[arc, stroke[2]], [loop, stroke[0]], [tap, [6, 14]]]) {
    assert.deepEqual([shape.x, shape.y], p.slice(0, 2));
    assert.ok(shape.dabs.length >= 7 && shape.dabs.length <= 11);
    assert.ok(shape.branch.bounds.every(Number.isFinite));
    for (const dab of shape.dabs) {
      assert.ok([dab.x, dab.y, dab.a, dab.len, dab.radius, dab.begin, dab.duration].every(Number.isFinite));
    }
  }
  assert.ok(arc.style.bend > line.style.bend && loop.style.bend > line.style.bend);
  assert.ok(tap.radius < arc.radius && !tap.branch.jointed);
  assert.deepEqual([tap.branch.x, tap.branch.y], [tap.x, tap.y]);
  assert.ok(line.branch.jointed, 'even two pointer events place a branch on the line');
  assert.ok(Math.abs((line.branch.x - 55) * 200 - (line.branch.y - 180) * 415) < .001);
  const short = plan([[704, 364, 0], [716, 368, 16]]);
  assert.ok(!short.branch.jointed && short.branch.bounds[2] - short.branch.bounds[0] > 2 * short.radius);
  const quick = plan(stroke.map(([x, y, t]) => [x, y, t / 7]));
  assert.ok(quick.style.tempo < arc.style.tempo && quick.style.spread < arc.style.spread);
});

test('art animations keep their cadence on fractional refresh intervals and pause offscreen', () => {
  for (const hz of [30, 60, 75, 90, 120, 144]) for (const target of [30, 60]) {
    let tick, count = 0, elapsed = 0;
    const document = new EventTarget();
    const job = openFrames(dt => { count++; elapsed += dt; }, target, {
      document,
      requestAnimationFrame(fn) { tick = fn; return 1; },
      cancelAnimationFrame() { tick = null; },
    });
    job.start();
    for (let i = 0; i <= hz * 2; i++) tick(i * 1000 / hz);
    assert.equal(count, 1 + 2 * Math.min(target, hz), target + ' fps on ' + hz + ' Hz');
    assert.ok(Math.abs(elapsed - 2) < .001);
    document.hidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    assert.equal(tick, null);
    document.hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    tick(12000);
    assert.ok(Math.abs(elapsed - 2) < .001, 'time in the background is excluded');
    job.destroy();
    assert.equal(tick, null);
  }
});

test('landing copy is complete in both languages and the facts come from content.js', () => {
  assert.deepEqual(Object.keys(landingCopy.en).sort(), Object.keys(landingCopy.zh).sort());
  for (const lang of ['en', 'zh']) {
    const html = renderLanding(lang);
    assert.ok(html.startsWith('<section class="welcome landing'), 'Interface hides the landing via .welcome while 3D plays');
    assert.ok(html.includes('id="load-status"') && html.includes('class="intro-footer'));
    assert.ok(html.includes(splitClaim(profile.positioning[lang])[0].replace(/&/g, '&amp;')));
    assert.ok(landingCopy[lang].role.includes(lang === 'zh' ? 'MBZUAI 机器学习博士 VILA-LAB 沈志强教授' : 'Supervised By Prof. Zhiqiang Shen'));
    assert.doesNotMatch(landingCopy[lang].role + profile.intro[lang], /Meituan|LongCat|intern|美团|实习/i);
    assert.ok(!/undefined|\[object Object\]/.test(html));
    for (const [, action] of html.matchAll(/data-action="([^"]+)"/g)) assert.ok(ACTIONS.has(action), action);
    const body = html.replace(/<header class="top">[\s\S]*?<\/header>/, '').replace(/<dialog id="art-portfolio"[\s\S]*?<\/dialog>/, '');
    assert.ok(body.length < html.length && !/world-concept|castle|academy/i.test(body), 'no castle art or academy copy on the landing: the academy belongs in the closed portfolio');
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
    assert.ok(footer.includes('class="now"') && !/data-action|<a |elsewhere|其他入口/.test(footer), 'the status bar keeps only the Now line');
  }
});

test('both top bars keep just the art portfolio and games', () => {
  const labels = {en: ['Art Portfolio', 'Games'], zh: ['美术作品集', '游戏作品集']};
  for (const lang of ['en', 'zh']) {
    const html = renderExplore(lang);
    const caps = [...html.matchAll(/<button class="ec-cap[^"]*"([^>]*)>(<svg[\s\S]*?<\/svg>)<span data-i18n="(\w+)">([^<]+)<\/span>/g)];
    assert.deepEqual(caps.map(c => c[4]), labels[lang]);
    assert.deepEqual(caps.map(c => c[3]), ['art', 'games']);
    for (const bar of [html,site.top(lang)]) {
      assert.match(bar, /data-portfolio aria-haspopup="dialog" aria-controls="art-portfolio"/);
      assert.match(bar, /data-action="games"/);
      assert.doesNotMatch(bar, /data-museum-entry|yuanmingyuan|圆明园|data-action="start"/i);
      for (const label of labels[lang]) assert.ok(bar.includes('>'+label+'</span>'));
    }
    assert.ok(caps.every(c => /stroke="currentColor"/.test(c[2])));
  }
});

test('the art index contains three illustrated works and keeps the original destinations', () => {
  for (const lang of ['en','zh']) {
    const html = renderLanding(lang);
    const menu = html.match(/<dialog id="art-portfolio"[\s\S]*?<\/dialog>/)[0];
    assert.deepEqual([...menu.matchAll(/data-cover="(\w+)"/g)].map(m=>m[1]), ['academy','ocean','garden']);
    assert.equal((menu.match(/<canvas>/g)||[]).length, 3);
    assert.doesNotMatch(menu, /<img|<video/);
    assert.equal((html.match(/data-museum-entry/g)||[]).length, 1);
    assert.match(menu, /data-action="start"[\s\S]*data-ocean[\s\S]*data-museum-entry/);
    assert.ok(menu.includes('href="'+MUSEUM_URL(lang)+'"') && MUSEUM_URL(lang).endsWith('lang='+lang));
    for(const title of lang==='zh'?['3D 学院','纸背有海','圆明园']:['3D Academy','A Sea Behind the Paper','Yuanmingyuan']){
      assert.ok(menu.includes('>'+title+'</strong>'));
    }
  }
});

test('positioning splits into a bold claim and a muted remainder', () => {
  assert.deepEqual(splitClaim('One. Two.'), ['One.', 'Two.']);
  assert.deepEqual(splitClaim('AI 能学会审美吗？这是我关心的问题。'), ['AI 能学会审美吗？', '这是我关心的问题。']);
  assert.deepEqual(splitClaim('甲，乙。'), ['甲，', '乙。']);
  assert.deepEqual(splitClaim('A — b c.'), ['A —', 'b c.']);
  assert.deepEqual(splitClaim('甲 —— 乙。'), ['甲 ——', '乙。']);
});

test('research map follows the profile map: three phases, AutoDesign on the curve, LongCat-2.5 as the loop', () => {
  assert.deepEqual(mapNodes.map(n => n.col), [0, 0, 0, 1, 1, 1, 2, 2]);
  const loop = mapNodes.find(n => n.lab === 'loop');
  assert.equal(loop.name, 'LongCat-2.5');
  assert.equal(mapNodes.find(n => n.id === 'ad').lab, 'br');
  for (const [W, H] of [[620, 640], [780, 700], [900, 860]]) for (const lang of ['en', 'zh']) {
    const {svg} = mapSVG(W, H, lang, {motion: false});
    assert.equal((svg.match(/class="node/g) || []).length, 8);
    const start = svg.match(/class="trk" d="M([\d.]+) ([\d.]+)/);
    assert.ok(+start[2] <= H && +start[1] >= 0, 'curve lead-in stays inside the first column');
    assert.ok(!svg.includes('animateMotion'));
  }
});

test('on a short desktop the map labels clear the phase text and pencil line', () => {
  for (const [w, h] of [[552, 345], [628, 383], [805, 414]]) {
    for (const lang of ['zh', 'en']) {
      const {svg, loop, pts} = mapSVG(w, h, lang, {motion: false});
      const note = +svg.match(/class="note" x="[^"]+" y="([^"]+)"/)[1];
      for (const id of ['gmod', 'ngc']) {
        const label = +svg.split('data-id="' + id + '"')[1].match(/class="nm" x="[^"]+" y="([^"]+)"/)[1];
        assert.ok(label - note >= 17);
        assert.ok(label < pts.find(p => p[2] === id)[1]);
      }
      const loopLabel = +svg.match(/class="nm lp" x="[^"]+" y="([^"]+)"/)[1];
      const subtitle = +[...svg.matchAll(/class="phs" x="[^"]+" y="([^"]+)"/g)].at(-1)[1];
      assert.ok(loopLabel - subtitle >= 18 && loopLabel < loop.y - loop.R);
    }
  }
});

test('a narrow map stacks the phases and runs the curve down a lane clear of every word', () => {
  for (const W of [308, 338, 450, COMPACT_MAP - 1]) for (const lang of ['en', 'zh']) {
    const {svg, h} = mapSVG(W, 0, lang, {motion: false});
    assert.ok(svg.includes('class="compact"') && h > 600 && svg.includes(`viewBox="0 0 ${W} ${h}"`), 'the compact map sets its own height');
    assert.equal((svg.match(/class="node/g) || []).length, 8);
    assert.equal((svg.match(/class="phase"/g) || []).length, 3);
    const words = [...svg.matchAll(/<text class="(?:num|yr|ph|phs|nm[^"]*|vn)" x="([\d.]+)"/g)].map(m => +m[1]);
    const lane = [...svg.matchAll(/<circle class="(?:o|orbit)" cx="([\d.]+)" cy="[\d.]+" r="([\d.]+)"/g)].map(m => +m[1] + +m[2]);
    assert.ok(Math.min(...words) >= Math.max(...lane) + 8, 'names and headers start past the lane');
    const curve = svg.match(/class="crv" d="M([\d.]+) ([\d.]+)/);
    assert.ok(+curve[2] > 0 && +curve[1] < Math.min(...words), 'the curve starts inside the first band, in the lane');
    assert.ok(!svg.includes('animateMotion'));
  }
  assert.ok(!mapSVG(COMPACT_MAP, 600, 'en').svg.includes('class="compact"'), 'from COMPACT_MAP up, the three columns');
});

test('hover cards carry truthful credits and real links', () => {
  for (const n of mapNodes) for (const lang of ['en', 'zh']) {
    const html = cardHTML(n.id, lang);
    assert.ok(html.includes(n.name.replace(/&/g, '&amp;')) && !html.includes('undefined'));
    if (n.pub) {
      const paper = publications.find(p => p.id === n.pub);
      assert.ok(paper, n.pub);
      const role = publicationRole(paper).en.toLowerCase();
      assert.equal(n.role[0], role === 'co-author' ? 'co-author' : role, n.id);
      for (const link of paper.links.filter(l => ['Paper', 'Code'].includes(l.label.en))) assert.ok(html.includes(link.url));
    }
  }
});

test('the landing never pulls three.js: only the game entry registers published Three assets', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const landing = readFileSync(new URL('../src/landing/landing.js', import.meta.url), 'utf8');
  assert.ok(!main.includes('published-three-assets'));
  assert.ok(!/from ['"]three/.test(landing));
  assert.ok(readFileSync(new URL('../src/game.js', import.meta.url), 'utf8').startsWith("import './published-three-assets.js';"));
});

test('the board is one page in two renderings: four sheets of real HTML that the plain page shows as they are', () => {
  for (const lang of ['en', 'zh']) {
    const html = renderLanding(lang);
    assert.ok(html.startsWith('<section class="welcome landing board"'));
    assert.deepEqual([...html.matchAll(/<div class="layer[^"]*" id="(\w+)"/g)].map(m => m[1]), ['text', 'mapl', 'ground', 'notes'], 'text, study sheet, ground and annotations');
    assert.equal((html.match(/<h1 class="name"/g) || []).length, 1, 'one real heading for selection, search and screen readers');
    assert.ok(html.includes(lang === 'zh' ? '<h1 class="name" lang="zh-CN">罗亚鑫</h1>' : '<h1 class="name">Yaxin Luo</h1>'), 'the Chinese hero name is 罗亚鑫 alone');
    assert.equal((html.match(/class="btn/g) || []).length, 4, 'four calls to action');
    assert.ok(/<div class="layer" id="notes" aria-hidden="true">/.test(html) && html.includes('>Designer<') && html.includes('>Critic<'), 'the brush and the pencil are decoration');
    assert.ok(!/ec-rx|ec-insp|ec-cur|Text · H1/.test(html), 'the editable-canvas chrome is gone');
    assert.ok(html.includes(site.top(lang)) && html.includes(site.hero(lang)) && html.includes(site.mapWindow(lang)) && html.includes(site.status(lang)), 'the board draws the same pieces');
  }
  assert.ok(BOARD_MIN.width >= 1200 && BOARD_MIN.height >= 560);
});

test('the board\'s top bar opens the site\'s own sections, places and switches', () => {
  for (const lang of ['en', 'zh']) {
    const top = site.top(lang), t = landingCopy[lang];
    const sections = [...top.matchAll(/<a href="#section\/(\w+)" data-action="section" data-id="(\w+)">([^<]+)<\/a>/g)];
    assert.deepEqual(sections.map(m => m[1]), ['about', 'research', 'publications', 'projects']);
    for (const [, id, dataId, label] of sections) {
      assert.equal(id, dataId);
      assert.deepEqual(parseContentRoute('#section/' + id), {kind: 'section', id}, 'each link is a real route');
      assert.equal(label, t.nav[id]);
    }
    assert.ok(top.includes('href="/blog/') && /files\/CV_YaxinLuo(_zh)?\.pdf/.test(top));
    assert.equal((top.match(/data-action="language"/g) || []).length, 2);
    assert.ok(top.includes(`aria-pressed="${lang === 'zh'}" lang="zh-CN"`));
    assert.ok(top.includes('data-action="theme"') && top.includes('data-action="mascot-toggle"'));
    assert.ok(top.includes('data-portfolio') && top.includes('href="#section/games"'));
  }
});

test('phases that are still running say so, on the map and in the blog', () => {
  const years = lang => [...mapSVG(900, 700, lang, {motion: false}).svg.matchAll(/<text class="yr"[^>]*>([^<]+)</g)].map(m => m[1]);
  assert.deepEqual(years('en'), ['2024–25', '2025 → present', '2026 → present']);
  assert.deepEqual(years('zh'), ['2024–25', '2025 → 至今', '2026 → 至今']);
  assert.equal(phases.eval.years, '2025 → present');
  assert.equal(phases['post-training'].years, '2026 → present');
  assert.ok(!mapNodes.some(n => /llmsurgeon/i.test(n.id + (n.pub || '') + n.name)), 'LLMSurgeon stays off the research map');
});

test('the painted ribbon follows the same lead, cubic segments and end as the research links', () => {
  for (const [w, h] of [[390, 0], [546, 350], [657, 574], [1140, 1080]]) {
    const map = mapSVG(w, h, 'en', {motion: false});
    const {total, pointAt} = sampleRidge(map);
    let distance = 0, previous = map.start;
    const verify = point => {
      distance += Math.hypot(point[0] - previous[0], point[1] - previous[1]);
      const {x, y} = pointAt(distance);
      assert.ok(Math.hypot(x - point[0], y - point[1]) < .12, 'within a fraction of a CSS pixel');
      previous = point;
    };
    verify(map.start);
    verify(map.segments[0][0]);
    for (const [p, a, b, q] of map.segments) {
      // Independent finer integration, using the de Casteljau construction.
      for (let i = 1; i <= 512; i++) {
        const t = i / 512;
        const mix = (x, y) => x + t * (y - x);
        verify([0, 1].map(k => {
          const mid = mix(a[k], b[k]);
          return mix(mix(mix(p[k], a[k]), mid), mix(mid, mix(b[k], q[k])));
        }));
      }
    }
    assert.ok(Math.abs(distance - total) < .12);
  }
});

test('the map hands the board its geometry: node centres in curve order and the loop', () => {
  for (const [W, H] of [[620, 640], [400, 0]]) {
    const map = mapSVG(W, H, 'en', {motion: false});
    assert.deepEqual(map.pts.map(p => p[2]), [...mapNodes.filter(n => n.lab !== 'loop').map(n => n.id), 'lc']);
    assert.ok(map.pts.every(p => p[0] >= 0 && p[0] <= W && p[1] > 0) && map.loop.R > 0 && map.curve.length >= 7);
  }
});

test('the sheets get their painted pieces as extra, class-scoped markup the 3D panels hide', () => {
  const css = readFileSync(new URL('../src/board/board.css', import.meta.url), 'utf8');
  assert.match(css, /\.sheet-dab,\.sheet-phases,\.sheet-mix\{display:none\}/);     // hidden unless the landing shows them
  for (const lang of ['en', 'zh']) {
    // Publications: one dab per paper, in the colour of its phase on the map (a ring when it is off the map)
    const pubs = renderJournal('publications', lang), code = {multimodal: 'mm', eval: 'ev', 'post-training': 'pt'};
    for (const paper of selectedPublications) {
      const phase = WORKS[paper.id]?.phase;
      assert.ok(pubs.includes(`id="paper-${paper.id}"><i class="sheet-dab sheet-dab-${phase ? code[phase] : 'off'}"`), `${paper.id} dab`);
    }
    assert.equal((pubs.match(/class="sheet-dab /g) || []).length, selectedPublications.length);
    assert.match(pubs, /<details class="paper-authors"><summary>/);                 // authors stay collapsed behind a toggle
    assert.match(renderPaperDetail('autodesign', lang), /<strong>Yaxin Luo<\/strong>/);
    // Research: three washes with the map's phases and works, then model and harness as two mixed dabs
    const research = renderJournal('research', lang);
    assert.equal((research.match(/class="sheet-phase sheet-phase-\d"/g) || []).length, 3);
    mapPhases[lang].forEach(phase => { assert.ok(research.includes(`<b>${phase[0]}</b>${phase[1]}`)); assert.ok(research.includes(`<h3>${phase[2]}</h3>`)); });
    for (const node of mapNodes) assert.ok(research.includes(`class="sheet-node-link"${node.pub ? ` data-action="paper" data-id="${node.pub}"` : node.project ? ` data-action="project" data-id="${node.project}"` : ''}>${node.name}<`), `${node.id} in its wash`);
    assert.match(research, /class="journal-research-opening"><div class="sheet-mix" role="img" aria-label="[^"]+">/);
    assert.ok(research.includes('class="sheet-mix-model"') && research.includes('class="sheet-mix-harness"'));
    // About / Experience: the entry that runs to the present is marked for the orange dab
    for (const section of ['about', 'journey']) assert.match(renderJournal(section, lang), /journal-timeline-item journal-timeline-now"/);
    // Projects: the prints use the real project images; the first one is the wide one
    const projects = renderJournal('projects', lang);
    assert.match(projects, /class="folio-project folio-project-featured"><button type="button" class="folio-image" data-action="project" data-id="autodesign"[^>]*><img src="[^"]+"/);
  }
});

test('the board opens as its stack of sheets only on a fresh, unrouted, moving page', () => {
  assert.equal(opensExploded(), true);
  assert.equal(opensExploded({navigation: 'reload', entered: true}), true);           // a fresh load replays it
  assert.equal(opensExploded({navigation: 'navigate', entered: true}), true);
  assert.equal(opensExploded({navigation: 'back_forward', entered: true}), false);    // history back to an entered page does not
  assert.equal(opensExploded({navigation: 'back_forward', entered: false}), true);
  assert.equal(opensExploded({effects: false}), false);                               // ?fx=off, or no HTML-in-Canvas
  assert.equal(opensExploded({reducedMotion: true}), false);
  assert.equal(opensExploded({reading: true}), false);
  for (const hash of ['#section/research', '#paper/autodesign', '#project/figmirror', '#map']) assert.equal(opensExploded({hash}), false, hash);
  for (const hash of ['', '#', '#stats', '#still']) assert.equal(opensExploded({hash}), true, hash || '(none)');
});

test('the opening hint, the layers label and the scrape control are in the page in both languages', () => {
  for (const lang of ['en', 'zh']) {
    const t = landingCopy[lang], html = renderLanding(lang);
    const hint = enterHintHTML(lang);
    assert.ok(html.includes(hint));
    assert.match(hint, /^<button class="enter-hint" type="button" tabindex="-1">/);
    for (const key of ['enterHold', 'enterKey', 'enterOr', 'enterDo', 'layersHint']) assert.ok(hint.includes(t[key]), key);
    assert.match(html, new RegExp(`<button class="xbtn" type="button" aria-pressed="false" data-tip="${t.layersTip}">`));
    assert.match(html, /<button class="xbtn scrape" type="button" title="[^"]+">/);
    assert.match(html, /<button class="xbtn save" type="button"/);
  }
  assert.equal(landingCopy.zh.enterHold + landingCopy.zh.enterKey, '按住空格');
});

test('the top bar carries the peony crest as its mark, linked home, and the nav stays real links', () => {
  for (const lang of ['en', 'zh']) {
    const html = renderLanding(lang);
    assert.match(html, /<a class="brand" href="#" data-action="home" aria-label="[^"]+"><svg class="crest" viewBox="0 0 100 100" aria-hidden="true">/);
    assert.equal((html.match(/class="crest"/g) || []).length, 1);
    assert.ok(!/class="seal"/.test(html));
    assert.match(html, /<nav class="nav" aria-label="[^"]+"><a href="#section\/about" data-action="section" data-id="about">/);
  }
});

test('the study sheet carries its pencil apparatus: baseline, year ticks, construction lines and a note', () => {
  for (const lang of ['en', 'zh']) {
    const svg = mapSVG(640, 640, lang, {motion: false}), html = typeof svg === 'string' ? svg : svg.html || svg.svg || JSON.stringify(svg);
    assert.match(html, /<g class="study" aria-hidden="true"><path class="rule"/);
    assert.equal((html.match(/class="cons"/g) || []).length, 2);
    for (const year of ['2024', '2025', '2026 →']) assert.ok(html.includes(`>${year}</text>`), year);
    assert.match(html, /<text class="note"[^>]*>[^<]{8,}<\/text>/);
    assert.ok(!/class="thumb"/.test(html), 'no pencil thumbnails on the sheet: the diagrams are in the hover cards');
    assert.match(html, /<path class="ext" d="M[^"]+"\/>/, 'the dotted continuation past the loop');
    assert.ok(html.includes(lang === 'zh' ? '>进行中</text>' : '>in progress</text>'), 'its note');
    assert.equal((html.match(/class="node"/g) || []).length, mapNodes.length - 1);      // every node is still there (the loop has its own class)
  }
});

test('the Games sheet lists each game and offers a play link only once a game has a url', async () => {
  const {renderGames} = await import('../src/journal.js');
  const {games} = await import('../src/content.js');
  const {parseContentRoute} = await import('../src/exhibition-state.js');
  assert.deepEqual(parseContentRoute('#section/games'), {kind: 'section', id: 'games'});
  for (const lang of ['en', 'zh']) {
    const html = renderGames(lang);
    for (const game of games) assert.ok(html.includes(game.title[lang]) && html.includes(game.blurb[lang]));
    assert.equal((html.match(/journal-button-primary/g) || []).length, games.filter(game => game.url).length);
    assert.match(html, /data-cover="muye" aria-hidden="true"><canvas>/);
    assert.equal(html.split('/muye.html?lang='+lang).length,2);
    assert.doesNotMatch(html, /folio-type-cover/);
    assert.ok(games.some(game => game.url) || html.includes(lang === 'zh' ? '制作中' : 'In progress'));
  }
});

test('the first screen is the crest, sketched then painted, and every way the page can settle lifts it', async () => {
  const fs = await import('node:fs');
  const read = file => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
  const shell = read('../index.html'), landing = read('../src/landing/landing.js');
  const boot = shell.slice(shell.indexOf('<div id="boot"'), shell.indexOf('<div id="app">'));
  const crest = /const CREST = `([\s\S]*?)`;/.exec(landing)[1];
  const petals = text => [...text.matchAll(/<path[^>]* d="([^"]+)"/g)].map(m => m[1]);
  assert.equal(petals(crest).length, 21);
  assert.deepEqual(petals(boot), petals(crest), 'the first screen draws the same peony as the top bar');
  assert.equal((boot.match(/--k:/g) || []).length, 22, '21 petals and the heart take paint one by one');
  assert.ok(shell.indexOf('id="boot"') < shell.indexOf('src="/src/main.js"'), 'it is in the page before any script is fetched');
  assert.match(boot, /<noscript><style>#boot\{display:none\}<\/style><\/noscript>/);
  assert.match(boot, /setTimeout\(function\(\)\{window\.__boot\.done\(\);\},25000\)/, 'it never stays for good');
  for (const key of [...boot.matchAll(/(\w+):\['[^']+','[^']+'\]/g)].map(m => m[1])) assert.ok(new RegExp(`'${key}'`).test(read('../src/board/index.js') + read('../src/main.js') + landing + boot), key);
  assert.equal((landing.match(/window\.__boot\?\.done\(\)/g) || []).length, 4, 'plain for good, plain until the window grows, the board whole, the board failed');
});
