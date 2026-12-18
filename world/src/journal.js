import { profile, research, publications, selectedPublications, experience, journey, news, links, cvForLanguage, openSource, games } from './content.js';
import {selectedProjects, getProject, getProjectMedia, publicationRole} from './exhibition-content.js';
import {clampMedia} from './exhibition-state.js';
import {explainerFor} from './blog/work-links.js';
import {PHASES, OFF_MAP, WORKS} from './blog/taxonomy.js';
import {mapNodes, mapPhases} from './landing/landing.js';

const escape = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const local = (value, lang) => typeof value === 'string' ? value : value?.[lang] || value?.en || '';
const copy = (lang, en, zh) => lang === 'zh' ? zh : en;
const safeURL = (url) => /^(https?:\/\/|mailto:|\/(?!\/))/.test(String(url)) ? url : '#';

// Pieces only the landing's painted sheets show (board.css); the 3D world's panels keep them hidden.
const DAB = { multimodal: 'mm', eval: 'ev', 'post-training': 'pt' };
/** A dab of paint in the colour of the paper's phase on the research map. */
function phaseDab(id, lang) {
  const phase = WORKS[id]?.phase || null;
  return `<i class="sheet-dab sheet-dab-${phase ? DAB[phase] : 'off'}" title="${escape((phase ? PHASES[phase] : OFF_MAP)[lang])}" aria-hidden="true"></i>`;
}
const isPresent = (period) => /Present|至今/.test(period);
/** The research map as three washes, each with its works and the question each one asks. */
function phaseWashes(lang) {
  const k = lang === 'zh' ? 1 : 0, pick = (value) => Array.isArray(value) ? value[k] : value;
  return `<ol class="sheet-phases">${mapPhases[lang].map((phase, index) => `<li class="sheet-phase sheet-phase-${index}"><div class="sheet-wash"><p class="sheet-phase-year"><b>${escape(phase[0])}</b>${escape(phase[1])}</p><h3>${escape(phase[2])}</h3></div><p class="sheet-phase-about">${escape(phase[3])}${lang === 'zh' ? '' : ' '}${escape(phase[4])}</p><ul>${mapNodes.filter((node) => node.col === index).map((node) => {
    const action = node.pub ? `data-action="paper" data-id="${escape(node.pub)}"` : node.project ? `data-action="project" data-id="${escape(node.project)}"` : '';
    return `<li><p class="sheet-node">${action ? `<button type="button" class="sheet-node-link" ${action}>${escape(node.name)}</button>` : `<span class="sheet-node-link">${escape(node.name)}</span>`}<span>${escape(pick(node.venue))}</span></p><p class="sheet-node-question">${escape(pick(node.q))}</p></li>`;
  }).join('')}</ul></li>`).join('')}</ol>`;
}
/** Model and harness as two dabs pulled into each other while wet. */
function loopMix(lang) {
  return `<div class="sheet-mix" role="img" aria-label="${escape(copy(lang, 'The model and its harness improve each other in a loop', '模型与 harness 在循环中互相改进'))}"><svg viewBox="0 0 300 190" aria-hidden="true"><path d="M150 14 C226 14 286 52 286 96 C286 142 226 178 150 178 C74 178 14 142 14 96 C14 52 74 14 150 14"/><path class="sheet-mix-arrow" d="M141 7 L152 14 L141 21"/><path class="sheet-mix-arrow" d="M159 171 L148 178 L159 185"/></svg><span class="sheet-mix-model">${escape(copy(lang, 'model', '模型'))}</span><span class="sheet-mix-harness">harness</span></div>`;
}

function icon(name) {
  const paths = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/>',
    book: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1ZM12 6v14"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8ZM14 3v5h5M8 12h8M8 16h6"/>',
    orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-35 12 12)"/><path d="m8 2 1 3m6 14 1 3"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6ZM12 1v2M12 21v2M1 12h2M21 12h2"/>',
    spark: '<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z"/>',
  };
  return `<svg class="journal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.arrow}</svg>`;
}

function anchor(url, label, className = 'journal-link', symbol = 'external') {
  const destination = safeURL(url);
  const external = destination !== '#' && !destination.startsWith('mailto:');
  return `<a class="${escape(className)}" href="${escape(destination)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escape(label)}${icon(symbol)}</a>`;
}

function sectionButton(section, label, className = 'journal-button') {
  return `<button type="button" class="${escape(className)}" data-action="section" data-id="${escape(section)}">${escape(label)}${icon('arrow')}</button>`;
}

function head(eyebrow, title, description, lang) {
  return `<header class="journal-heading"><p class="journal-eyebrow">${escape(eyebrow)}</p><h2>${escape(title)}</h2>${description ? `<p class="journal-intro">${escape(description)}</p>` : ''}</header>`;
}

function sourceLinks(item, lang) {
  const repo = openSource.repositories[item.id];
  const stars = repo ? `<span class="project-stars" title="${escape(copy(lang, 'GitHub stars checked on ', 'GitHub Star 核实于 ') + openSource.checked_on)}">${anchor(repo.url, `☆ ${repo.stars} Stars`, 'paper-link')}<small>${escape(openSource.checked_on)}</small></span>` : '';
  // A blog Explainer about this paper or project, when one is published.
  const explainer = explainerFor(item.id);
  const blog = explainer ? `<a class="paper-link paper-link-blog" href="${escape(explainer.href[lang === 'zh' ? 'zh' : 'en'])}">${escape(copy(lang, 'Explainer', '解读'))} →</a>` : '';
  return `<div class="paper-links">${item.links.map((link) => anchor(link.url, local(link.label, lang), 'paper-link')).join('')}${blog}${stars}</div>`;
}

function venue(item, lang = 'en') {
  return `<span class="paper-venue${item.venue === 'arXiv' ? ' paper-venue-preprint' : ''}">${escape(item.kind==='software'?copy(lang,'Open source','开源项目'):item.venue)} <span>${escape(item.year)}</span></span>`;
}

function authorList(item, lang) {
  return `<details class="paper-authors"><summary>${escape(copy(lang, 'Authors', '作者'))}<span aria-hidden="true">+</span></summary><p>${escape(item.authors).replace(/Yaxin Luo/g, '<strong>Yaxin Luo</strong>')}</p></details>`;
}

function timeline(items, lang, full = false) {
  return `<ol class="journal-timeline${full ? ' journal-timeline-full' : ''}">${items.map((item) => `<li class="journal-timeline-item${isPresent(local(item.period, lang)) ? ' journal-timeline-now' : ''}"><div class="journal-timeline-marker" aria-hidden="true"></div><p class="journal-date">${escape(local(item.period, lang))}</p><h3>${escape(local(item.role, lang))}</h3><p class="journal-organization">${escape(local(item.organization, lang))}</p><p class="journal-description">${escape(local(item.description, lang))}</p></li>`).join('')}</ol>`;
}

function primaryLinks(lang) {
  return `<div class="journal-actions">${anchor(cvForLanguage(lang), copy(lang, 'Read my CV', '阅读简历'), 'journal-button journal-button-primary', 'file')}${anchor(links.scholar, 'Google Scholar', 'journal-button journal-button-outline', 'book')}${anchor(links.github, 'GitHub', 'journal-button journal-button-outline')}</div>`;
}

function about(lang) {
  return `<section class="journal-profile">
    <div class="journal-profile-main"><p class="journal-eyebrow">${escape(copy(lang, 'A RESEARCHER’S NOTEBOOK', '研究者的笔记'))}</p><h2 class="journal-name">${escape(local(profile.name, lang))}<span class="journal-name-dot" aria-hidden="true">.</span></h2><p class="journal-role">${escape(local(profile.role, lang))}</p><p class="journal-affiliation">${escape(local(profile.affiliation, lang))}</p><div class="journal-profile-rule" aria-hidden="true"></div><p class="journal-profile-tagline">${escape(local(profile.positioning, lang))}</p></div>
    <figure class="journal-portrait"><img src="${escape(profile.portrait)}" alt="${escape(local(profile.name, lang))}" width="180" height="226"><figcaption>${escape(copy(lang, 'Curiosity, across disciplines.', '好奇心，不分学科。'))}</figcaption></figure>
  </section>
  ${primaryLinks(lang)}
  <section class="journal-section journal-bio"><p class="journal-statement">${escape(local(profile.intro, lang))}</p><p>${escape(local(profile.bio, lang))}</p></section>
  <section class="journal-section"><div class="journal-section-top"><div><p class="journal-eyebrow">${escape(copy(lang, 'WHAT I AM EXPLORING', '我正在探索'))}</p><h2>${escape(copy(lang, 'One question, three parts', '一个问题，三个部分'))}</h2></div>${sectionButton('research', copy(lang, 'Research direction', '研究方向'), 'journal-text-button')}</div><div class="journal-highlights journal-highlights-single">${research.map(item => `<article class="journal-highlight"><span class="journal-highlight-symbol" aria-hidden="true">${icon('orbit')}</span><h3>${escape(local(item.title, lang))}</h3><p>${escape(local(item.description, lang))}</p>${researchQuestions(item, lang)}</article>`).join('')}</div></section>
  <section class="journal-section"><div class="journal-section-top"><div><p class="journal-eyebrow">${escape(copy(lang, 'RESEARCH & SERVICE', '研究与服务'))}</p><h2>${escape(copy(lang, 'Experience', '经历'))}</h2></div>${sectionButton('journey', copy(lang, 'Education & my story', '教育与我的故事'), 'journal-text-button')}</div>${timeline(experience, lang)}</section>
  <section class="journal-section"><div class="journal-section-top"><div><p class="journal-eyebrow">${escape(copy(lang, 'FROM THE NOTEBOOK', '笔记更新'))}</p><h2>${escape(copy(lang, 'Recent notes', '近期动态'))}</h2></div></div><ol class="journal-news">${news.map((item) => `<li><time datetime="${escape(item.date)}">${escape(item.date)}</time>${anchor(item.url, local(item.title, lang), 'journal-news-link')}</li>`).join('')}</ol></section>
  <div class="journal-next"><div><span class="journal-eyebrow">${escape(copy(lang, 'CONTINUE READING', '继续阅读'))}</span><p>${escape(copy(lang, 'Ideas take shape in papers and projects.', '在论文与项目中，认识这些想法。'))}</p></div>${sectionButton('publications', copy(lang, 'Browse publications', '浏览论文'))}</div>`;
}

function publicationView(lang) {
  const years = [...new Set(selectedPublications.map((item) => item.year))].sort((a, b) => b - a);
  return `${head(copy(lang, 'THE RESEARCH COLLECTION', '研究作品集'), copy(lang, 'Publications', '论文'), copy(lang, 'Selected first-author and co-first-author work, plus agentic-task research.', '精选一作、共同一作论文，以及智能体任务相关研究。'), lang)}
  <div class="journal-reading-tools"><p class="journal-caption">${escape(copy(lang, `${selectedPublications.length} selected papers · * Equal contribution`, `精选 ${selectedPublications.length} 篇论文 · * 表示共同一作`))}</p>${anchor(links.scholar, copy(lang, 'View Google Scholar', '查看 Google Scholar'), 'journal-text-link')}</div>
  ${years.map((year) => `<section class="journal-section paper-year-section"><div class="paper-year-heading"><h3>${year}</h3><span aria-hidden="true"></span></div><div class="paper-list">${selectedPublications.filter((item) => item.year === year).map((item) => `<article class="paper-entry${item.image ? ' paper-entry-illustrated' : ''}" id="paper-${escape(item.id)}">${phaseDab(item.id, lang)}${item.image ? `<figure class="paper-thumbnail"><img src="${escape(item.image)}" alt="${escape(copy(lang, `${local(item.title, lang)} — project figure`, `${local(item.title, lang)}——项目配图`))}" loading="lazy" decoding="async"></figure>` : ''}<div class="paper-body">${venue(item,lang)}<h3><button class="paper-title-button" data-action="paper" data-id="${escape(item.id)}">${escape(local(item.title, lang))}</button></h3>${lang === 'zh' ? `<p class="paper-original-title" lang="en">${escape(item.title.en)}</p>` : ''}<p class="paper-summary">${escape(local(item.summary, lang))}</p>${authorList(item, lang)}${sourceLinks(item, lang)}</div></article>`).join('')}</div></section>`).join('')}
  <div class="journal-next"><div><p>${escape(copy(lang, 'Want to see the work in action?', '想看看研究如何变成可用的作品？'))}</p></div>${sectionButton('projects', copy(lang, 'Explore projects', '探索项目'))}</div>`;
}

function projectView(lang) {
  return `${head(copy(lang, 'SELECTED RESEARCH', '精选研究'), copy(lang, 'Ideas, made tangible.', '让想法成为作品。'), copy(lang, 'Explore a project in the atelier, or read it here. The complete collection is always open.', '在工坊的展台里观看项目，或在这里直接阅读。全部作品始终开放。'), lang)}
  <div class="folio-grid">${selectedProjects.map((item, index) => `<article class="folio-project${index === 0 ? ' folio-project-featured' : ''}">${item.media.length ? `<button type="button" class="folio-image" data-action="project" data-id="${escape(item.id)}" aria-label="${escape(copy(lang, `Read ${item.shortTitle.en}`, `阅读 ${item.shortTitle.zh}`))}"><img src="${escape(item.media[0].src)}" alt="${escape(local(item.media[0].title, lang))}" loading="lazy" decoding="async"><span class="folio-image-label">${escape(local(item.media[0].kind==='output'?{en:'Actual output',zh:'真实产物'}:{en:'Research figure',zh:'研究图'},lang))}</span></button>` : `<div class="folio-type-cover" aria-hidden="true"><span>LLM</span><i>→</i><span>DATA</span></div>`}<div class="folio-body"><div class="folio-meta"><span class="journal-eyebrow">${escape(local(item.category, lang))}</span>${venue(item,lang)}</div><h3><button class="paper-title-button" data-action="project" data-id="${escape(item.id)}">${escape(local(item.shortTitle, lang))}</button></h3><p class="project-role">${escape(local(item.role,lang))}</p><p>${escape(local(item.question, lang))}</p><div class="folio-open-actions"><button class="journal-button journal-button-primary" data-action="exhibition" data-id="${item.id}">${escape(copy(lang,'View in the atelier','前往展台'))}${icon('compass')}</button><button class="journal-text-button" data-action="project" data-id="${item.id}">${escape(copy(lang,'Read project','阅读项目'))}${icon('arrow')}</button></div>${sourceLinks(item, lang)}</div></article>`).join('')}</div>
  <div class="journal-next"><div><p>${escape(copy(lang, 'The complete publication collection.', '完整的论文作品集。'))}</p></div>${sectionButton('publications',copy(lang,'All publications','全部论文'))}</div>`;
}

// One link per playable work, shared by the picture and the Play label.
function gamePrint(item, lang) {
  const id = escape(item.id), title = escape(local(item.title, lang));
  const tag = item.url ? 'a' : 'div';
  const link = item.url ? ` href="${escape(item.url + (item.url.includes('?') ? '&' : '?') + 'lang=' + lang)}" aria-labelledby="play-${id} title-${id}"` : '';
  return `<article><${tag} class="game-print"${link}>
    <span class="cover-art" data-cover="${id}" aria-hidden="true"><canvas></canvas></span>
    <div class="game-info">
      <p class="journal-eyebrow">${escape(local(item.kind, lang))}</p>
      <h3 id="title-${id}">${title}</h3>
      <p class="game-copy">${escape(local(item.blurb, lang))}</p>
      ${item.url ? `<span class="journal-button journal-button-primary" id="play-${id}">${copy(lang,'Play','开始游戏')}${icon('arrow')}</span>` : `<span class="game-status">${copy(lang,'In progress','制作中')}</span>`}
    </div>
  </${tag}></article>`;
}
export function renderGames(lang = 'en') {
  const language = lang === 'zh' ? 'zh' : 'en';
  return `<div class="journal-page journal-page-games" lang="${language === 'zh' ? 'zh-CN' : 'en'}">
    ${head(copy(language, 'GAME DEVELOPMENT', '游戏开发'), copy(language, 'Games', '游戏作品集'), copy(language, 'Small games I design and build. Each one opens here when it is ready to play.', '我自己设计和开发的小游戏。做好一个，就在这里开放一个。'), language)}
    ${games.map(item => gamePrint(item, language)).join('')}
  </div>`;
}

function researchQuestions(item, lang) {
  if (!item.questions) return '';
  return `<ol class="journal-research-questions">${item.questions.map(q => `<li><b>${escape(local(q.title, lang))}</b><span>${escape(local(q.text, lang))}</span></li>`).join('')}</ol>${item.next ? `<p class="journal-research-next">${escape(local(item.next, lang))}</p>` : ''}`;
}

function researchView(lang) {
  return `${head(copy(lang, 'AT THE EDGE OF WHAT WE KNOW', '在已知与未知之间'), copy(lang, 'Research direction', '研究方向'), local(profile.positioning, lang), lang)}
  ${phaseWashes(lang)}
  <div class="journal-research-opening">${loopMix(lang)}<span aria-hidden="true">${icon('orbit')}</span><p>${escape(copy(lang, 'Today, much of what an agent can do over a long task comes from the harness around it. Post-training decides how much of that the model can carry on its own.', '现在，agent 在长程任务上的很多能力来自它外面的 harness。后训练决定了其中有多少能由模型自己承担。'))}</p></div>
  <div class="journal-research-list">${research.map((item, index) => `<article class="journal-research-item"><span class="journal-research-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><div><p class="journal-eyebrow">${escape(copy(lang, 'RESEARCH DIRECTION', '研究方向'))}</p><h3>${escape(local(item.title, lang))}</h3><p>${escape(local(item.description, lang))}</p>${researchQuestions(item, lang)}</div></article>`).join('')}</div>
  <div class="journal-next"><div><p>${escape(copy(lang, 'Follow these questions into the published work.', '从这些问题出发，继续阅读相关论文。'))}</p></div>${sectionButton('publications', copy(lang, 'Read publications', '阅读论文'))}</div>`;
}

function journeyView(lang) {
  return `${head(copy(lang, 'A PATH WITH MANY TURNS', '一条不断转弯的路'), copy(lang, 'The journey so far', '一路走来的故事'), copy(lang, 'From an early chapter in Brisbane, through mathematics in Edinburgh and engineering in Denmark, to machine learning research in Abu Dhabi.', '从布里斯班的早期经历，到爱丁堡的数学、丹麦的工程，再到阿布扎比的机器学习研究。'), lang)}
  <div class="journal-journey-note">${icon('compass')}<p>${escape(copy(lang, 'Curiosity has been the thread. Each change of direction helped shape the researcher I am becoming.', '贯穿其中的，是好奇心。每一次转向，都在塑造我正在成为的研究者。'))}</p></div>
  ${timeline(journey, lang, true)}
  <section class="journal-section"><div class="journal-section-top"><div><p class="journal-eyebrow">${escape(copy(lang, 'ALONG THE WAY', '沿途的经历'))}</p><h2>${escape(copy(lang, 'Research & service', '研究与服务'))}</h2></div></div>${timeline(experience, lang)}</section>
  <div class="journal-next"><div><p>${escape(copy(lang, 'The formal version, all in one place.', '正式简历，完整呈现。'))}</p></div>${anchor(cvForLanguage(lang), copy(lang, 'Open CV · PDF', '打开简历 · PDF'), 'journal-button journal-button-primary', 'file')}</div>`;
}

function contactView(lang) {
  const contacts = [
    { title: 'Google Scholar', detail: copy(lang, 'Publications and research profile', '论文与学术主页'), url: links.scholar, symbol: 'book' },
    { title: 'GitHub', detail: copy(lang, 'Code, projects, and ongoing work', '代码、项目与持续探索'), url: links.github, symbol: 'spark' },
    { title: 'LinkedIn', detail: copy(lang, 'Professional connections', '职业联系'), url: links.linkedin, symbol: 'external' },
    { title: 'X / Twitter', detail: copy(lang, 'Notes and updates', '随想与近况'), url: links.twitter, symbol: 'external' },
  ];
  return `${head(copy(lang, 'THE START OF A CONVERSATION', '一段交流的开始'), copy(lang, 'Let’s connect', '保持联系'), copy(lang, 'For research conversations and questions about the work, you can find me here.', '如果想交流研究，或讨论这些工作，欢迎通过下面的方式联系我。'), lang)}
  <section class="journal-contact-letter"><div class="journal-letter-mark" aria-hidden="true">${icon('mail')}</div><p class="journal-eyebrow">${escape(copy(lang, 'WRITE TO ME', '写一封信'))}</p><h3>${escape(local(profile.name, lang))}</h3><p>${escape(local(profile.role, lang))}<br>${escape(local(profile.affiliation, lang))}</p>${anchor(links.email, links.email.replace(/^mailto:/, ''), 'journal-email', 'arrow')}<button class="journal-button copy-email" data-action="copy-email">${escape(copy(lang,'Copy email address','复制邮箱地址'))}</button><span class="journal-letter-seal" aria-hidden="true">YL</span></section>
  <div class="journal-contact-grid">${contacts.map((item) => `<a class="journal-contact-card" href="${escape(safeURL(item.url))}" target="_blank" rel="noopener noreferrer"><span class="journal-contact-symbol" aria-hidden="true">${icon(item.symbol)}</span><div><h3>${escape(item.title)}</h3><p>${escape(item.detail)}</p></div>${icon('external')}</a>`).join('')}</div>
  <div class="journal-cv-note"><div>${icon('file')}<div><h3>${escape(copy(lang, 'Curriculum vitae', '个人简历'))}</h3><p>${escape(copy(lang, 'Education, research, and experience in a downloadable PDF.', '可下载的 PDF，包含教育、研究与工作经历。'))}</p></div></div>${anchor(cvForLanguage(lang), copy(lang, 'Open CV', '打开简历'), 'journal-button journal-button-primary', 'arrow')}</div>`;
}

const mediaKind=(kind,lang)=>copy(lang,({output:'ACTUAL OUTPUT',method:'RESEARCH FIGURE',process:'REVISION PROCESS'})[kind]||'RESEARCH MEDIA',({output:'真实产物',method:'研究图',process:'修订过程'})[kind]||'研究媒体');
function mediaFigure(project,lang,index=0){
  const media=getProjectMedia(project.id,index);if(!media)return `<div class="project-text-edition">${icon('book')}<p>${escape(copy(lang,'A text-first research record. Read the original paper for figures, evidence and limitations.','以文字呈现这项研究。图表、证据与限制详见原始论文。'))}</p></div>`;
  return `<section class="project-media" aria-label="${escape(copy(lang,'Project media','项目媒体'))}"><div class="project-media-top"><span>${mediaKind(media.kind,lang)}</span><span>${String(index+1).padStart(2,'0')} / ${String(project.media.length).padStart(2,'0')}</span></div><figure><button class="media-image-button" data-action="media-enlarge" aria-label="${escape(copy(lang,'Enlarge image','放大图片'))}"><img src="${escape(media.src)}" alt="${escape(local(media.title,lang))}" decoding="async"><span class="media-enlarge-label">${escape(copy(lang,'Enlarge','放大'))} ↗</span></button><figcaption><strong>${escape(local(media.title,lang))}</strong><p>${escape(local(media.caption,lang))}</p>${anchor(media.source,local(media.sourceLabel,lang),'journal-text-link')}</figcaption></figure>${mediaControls(project,lang,index)}</section>`;
}
function mediaControls(project,lang,index){return `<div class="media-controls" role="group" aria-label="${escape(copy(lang,'Media navigation. Arrow keys change media while focused here.','媒体导航。焦点在此时可用方向键切换。'))}" data-media-controls><button data-action="media-prev" aria-label="${escape(copy(lang,'Previous image','上一张图片'))}" ${index===0?'disabled':''}>←</button><div class="media-dots">${project.media.map((m,i)=>`<button data-action="media-select" data-id="${i}" aria-label="${escape(local(m.title,lang))}" aria-pressed="${i===index}"><span>${String(i+1).padStart(2,'0')}</span></button>`).join('')}</div><button data-action="media-next" aria-label="${escape(copy(lang,'Next image','下一张图片'))}" ${index>=project.media.length-1?'disabled':''}>→</button></div>`;}
function entityHeader(item,lang,kind){
  return `<nav class="entity-breadcrumb" aria-label="${escape(copy(lang,'Breadcrumb','路径'))}">${sectionButton(kind==='paper'?'publications':'projects',copy(lang,kind==='paper'?'All publications':'All projects',kind==='paper'?'全部论文':'全部项目'),'journal-text-button')}<button class="journal-text-button" data-action="share-content">${escape(copy(lang,'Copy link','复制链接'))}${icon('external')}</button></nav><header class="entity-heading">${venue(item,lang)}<h2 id="entity-title" tabindex="-1">${escape(local(item.title,lang))}</h2>${lang==='zh'?`<p class="entity-original" lang="en">${escape(item.title.en)}</p>`:''}<div class="entity-facts"><span>Yaxin Luo</span><span>${escape(local(publicationRole(item),lang))}</span><span>${escape(item.kind==='software'?copy(lang,'Open-source project','开源项目'):item.venue==='arXiv'?copy(lang,'Preprint','预印本'):copy(lang,'Published paper','已发表论文'))}</span></div></header>`;
}
export function renderPaperDetail(id,lang='en'){
  const paper=publications.find(p=>p.id===id);if(!paper)return renderJournal('publications',lang);
  return `<article class="journal-page entity-page paper-detail" data-entity-id="${escape(id)}" lang="${lang==='zh'?'zh-CN':'en'}">${entityHeader(paper,lang,'paper')}<p class="entity-summary">${escape(local(paper.summary,lang))}</p>${sourceLinks(paper,lang)}${paper.image?`<figure class="paper-detail-figure"><a href="${escape(paper.image)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(copy(lang,'Open original figure','打开原始研究图'))}"><img src="${escape(paper.image)}" alt="${escape(local(paper.title,lang))}" decoding="async"></a><figcaption>${escape(copy(lang,'Original research figure · Open to inspect at full size.','原始研究图 · 点击查看完整尺寸。'))}</figcaption></figure>`:''}<section class="entity-authors"><h3>${escape(copy(lang,'Authors','作者'))}</h3><p>${escape(paper.authors).replace(/Yaxin Luo/g,'<strong>Yaxin Luo</strong>')}</p>${paper.authors.includes('*')?`<small>${escape(copy(lang,'* Equal contribution','* 表示共同一作'))}</small>`:''}</section>${getProject(id)?`<div class="journal-next"><p>${escape(copy(lang,'See the project and its media.','查看项目与媒体。'))}</p><button class="journal-button journal-button-primary" data-action="project" data-id="${id}">${escape(copy(lang,'View project','查看项目'))}${icon('arrow')}</button></div>`:''}<footer class="journal-footer"><span>${escape(copy(lang,'Chinese titles are editorial translations. The English title is the publication title.','中文标题为本站译文，英文标题保留论文原名。'))}</span></footer></article>`;
}
export function renderProjectDetail(id,lang='en',mediaIndex=0){
  const project=getProject(id);if(!project)return renderJournal('projects',lang);const index=clampMedia(id,mediaIndex);
  return `<article class="journal-page entity-page project-detail" data-entity-id="${escape(id)}" lang="${lang==='zh'?'zh-CN':'en'}">${entityHeader(project,lang,'project')}<p class="project-question">${escape(local(project.question,lang))}</p><div class="project-detail-actions"><button class="journal-button journal-button-primary" data-action="exhibition" data-id="${id}">${escape(copy(lang,'View in the atelier','前往展台'))}${icon('compass')}</button>${sourceLinks(project,lang)}</div>${mediaFigure(project,lang,index)}<section class="project-explanation"><div data-project-section="method"><p class="journal-eyebrow">${escape(copy(lang,'THE APPROACH','方法'))}</p><h3>${escape(copy(lang,'How the work takes shape','如何展开这项工作'))}</h3><p>${escape(local(project.approach,lang))}</p></div><div><p class="journal-eyebrow">${escape(copy(lang,'THE OUTPUT','产物'))}</p><h3>${escape(copy(lang,'What it produces','它产出了什么'))}</h3><p>${escape(local(project.output,lang))}</p></div></section><section class="entity-authors" data-project-section="role"><h3>${escape(copy(lang,project.kind==='software'?'My contribution':'Research team',project.kind==='software'?'我的贡献':'研究团队'))}</h3><p>${project.kind==='software'?escape(local(project.contribution,lang)):escape(project.authors).replace(/Yaxin Luo/g,'<strong>Yaxin Luo</strong>')}</p><small>${escape(local(project.role,lang))} · ${project.year}</small></section>${project.kind==='software'?`<div class="journal-next"><p>${escape(copy(lang,'Explore the implementation and examples.','查看实现与示例。'))}</p>${anchor(project.links[0].url,copy(lang,'Open repository','打开代码仓库'),'journal-button')}</div>`:`<div class="journal-next"><p>${escape(copy(lang,'Read the complete paper record.','阅读完整论文条目。'))}</p><button class="journal-button" data-action="paper" data-id="${id}">${escape(copy(lang,'Paper details','论文详情'))}${icon('book')}</button></div>`}</article>`;
}
export function renderExhibitionHUD(id,lang='en',mediaIndex=0){
  const p=getProject(id);if(!p)return '';const index=clampMedia(id,mediaIndex),media=getProjectMedia(id,index);
  return `<div class="exhibition-intro"><p>${escape(copy(lang,'THE ATELIER · SELECTED RESEARCH','工坊 · 精选研究'))}</p><h2 id="exhibition-title" tabindex="-1">${escape(local(p.shortTitle,lang))}</h2><div><span>${p.year} · ${p.venue}</span><span>${escape(local(p.role,lang))}</span></div></div><div class="exhibition-toolbar"><div class="exhibition-caption"><span class="exhibition-caption-kind">${media?mediaKind(media.kind,lang):escape(copy(lang,'RESEARCH RECORD','研究条目'))}</span><strong title="${escape(media?local(media.title,lang):local(p.category,lang))}">${escape(media?local(media.title,lang):local(p.category,lang))}</strong>${media?`<span class="exhibition-media-count">${index+1} / ${p.media.length}</span><details class="exhibition-media-notes"><summary>${escape(copy(lang,'About','说明'))}</summary><div class="exhibition-notes-body"><span>${mediaKind(media.kind,lang)}</span><strong>${escape(local(media.title,lang))}</strong><p>${escape(local(media.caption,lang))}</p>${anchor(media.source,local(media.sourceLabel,lang),'exhibition-source')}</div></details>${anchor(media.source,copy(lang,'Source','来源'),'exhibition-source')}`:`<span class="exhibition-text-note">${escape(copy(lang,'Paper & code in the project details','详情提供论文与代码'))}</span>`}</div><div class="exhibition-control-row">${p.media.length?`<div class="exhibition-media-navigation" data-media-controls role="group" aria-label="${escape(copy(lang,'Images','图片'))}"><span class="exhibition-control-label">${escape(copy(lang,'Image','图片'))}</span><button data-action="media-prev" ${index===0?'disabled':''} aria-label="${escape(copy(lang,'Previous image','上一张'))}">←</button><button class="exhibition-enlarge" data-action="media-enlarge">${escape(copy(lang,'Enlarge','放大'))} ↗</button><button data-action="media-next" ${index>=p.media.length-1?'disabled':''} aria-label="${escape(copy(lang,'Next image','下一张'))}">→</button></div>`:`<div class="exhibition-media-navigation exhibition-no-image">${escape(copy(lang,'Research record','研究条目'))}</div>`}<div class="exhibition-project-navigation"><span class="exhibition-control-label">${escape(copy(lang,'Project','项目'))}</span><button data-action="project-prev" aria-label="${escape(copy(lang,'Previous project','上一个项目'))}">←</button><select id="exhibition-project" data-project-select aria-label="${escape(copy(lang,'Choose a project','选择项目'))}">${selectedProjects.map(item=>`<option value="${item.id}" ${item.id===id?'selected':''}>${escape(local(item.shortTitle,lang))}</option>`).join('')}</select><button data-action="project-next" aria-label="${escape(copy(lang,'Next project','下一个项目'))}">→</button></div><button class="exhibition-read" data-action="project" data-id="${id}">${escape(copy(lang,'Read project','阅读项目'))}${icon('arrow')}</button><button class="exhibition-return" data-action="exhibition-close">${escape(copy(lang,'Back','返回'))}<kbd>ESC</kbd></button></div></div>`;
}

/** Return a complete readable section. Navigation and travel are delegated to the shell. */
export function renderJournal(section, lang = 'en', progress = {}) {
  const language = lang === 'zh' ? 'zh' : 'en';
  const renderers = { about, publications: publicationView, projects: projectView, research: researchView, journey: journeyView, contact: contactView };
  const current = Object.hasOwn(renderers, section) ? section : 'about';
  return `<div class="journal-page journal-page-${current}" lang="${language === 'zh' ? 'zh-CN' : 'en'}">${renderers[current](language)}<footer class="journal-footer"><span>${escape(copy(language, 'Yaxin Luo · Research notebook', 'Yaxin Luo · 研究笔记'))}</span><button type="button" class="journal-travel" data-action="travel" data-id="${current}">${escape(copy(language, 'Visit this place in the world', '前往世界中的这个地点'))}${icon('compass')}</button></footer></div>`;
}
