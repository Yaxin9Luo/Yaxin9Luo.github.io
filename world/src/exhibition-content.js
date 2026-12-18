import {publications} from './content.js';

const bi=(en,zh)=>({en,zh});
export const projectIds=['autodesign','figmirror','opencaptchaworld','nextgen-captchas','gamma-mod','apl','dvin'];
const softwareProjects=[{
  id:'figmirror',kind:'software',title:bi('FigMirror: Reference-Driven Scientific Figure Agent','FigMirror：参考图驱动的科研绘图智能体'),
  venue:'Open source',year:2026,authors:'',role:bi('Project contributor','项目贡献者'),
  contribution:bi('I wrote the initial specifications for FigMirror’s method, web interface and revision process. I added support for Codex and Claude and tests for event handling, session state and iterative editing.','我参与制定了 FigMirror 早期的方法、网页界面和多轮改图方案，接入 Codex 和 Claude，并为事件处理、会话状态和多轮修改补充了测试。'),
  links:[{label:bi('Code','代码'),url:'https://github.com/VILA-Lab/FigMirror'}],
}];
const sourceRoot='https://github.com/Yaxin9Luo/AutoDesign/blob/bd635851ef8a2ae257e2bf4c8cd4e984ea3fff1e/';
const autoMedia=(file,title,caption,kind='output',path='demo')=>({
  src:`/media/exhibitions/autodesign-${file}.webp`,title,caption,kind,
  source:`${sourceRoot}assets/readme/${path}/${file}.webp`,sourceLabel:bi('AutoDesign · public repository','AutoDesign · 公开仓库'),
});
const details={
  autodesign:{shortTitle:bi('AutoDesign','AutoDesign'),category:bi('Agentic design','智能体设计'),
    question:bi('Can a design agent improve the way it works from one project to the next?','改完一张海报，能不能让智能体下次少犯同样的错？'),
    approach:bi('A designer drafts the work and a critic reviews it. AutoDesign then uses their interaction history and evaluation scores to improve the shared DesignHarness. It checks each change for regressions before keeping it.','设计智能体出稿，评审智能体提意见。AutoDesign 再回看修改记录和评分，找出工作流程中值得改进的地方。每次改动都要经过验证，确认效果没有退步才会保留。'),
    output:bi('AutoDesign produces editable posters, slides, websites and captioned videos. On the 100-paper PosterBench, its best score was 78.32, beating Claude Design by 7.45 points. Across seven matched configurations, gains ranged from 5.01 to 19.56 points. These scores cover posters only.','AutoDesign 可以制作可编辑的海报、幻灯片、网页和带字幕的视频。我们用 100 篇论文评测了海报设计。在 7 组相同配置的对比中，AutoDesign 比 Claude Design 高出 5.01 至 19.56 分，最高得分为 78.32，领先 7.45 分。'),
    media:[
      autoMedia('poster-autodesign',bi('AutoDesign for AutoDesign','AutoDesign 为自己制作的海报'),bi('An actual academic poster generated from the AutoDesign paper, published as Figure 2 and in the project repository.','依据 AutoDesign 论文生成的真实学术海报，公开于论文图 2 与项目仓库。')),
      autoMedia('poster-underwater-sam-claude',bi('Paper → academic poster','论文 → 学术海报'),bi('A public AutoDesign output for the Underwater SAM paper. This is a design-system example; the underlying underwater-vision research belongs to its listed authors.','AutoDesign 为 Underwater SAM 论文制作的公开海报。这是设计系统的产物示例，原始水下视觉研究属于海报所列作者。')),
      autoMedia('slides-autodesign-formal-academic',bi('A conference talk, in slides','会议报告幻灯片'),bi('Selected slides from the public 24-slide AutoDesign talk. A pilot output in another medium, not an additional PosterBench result.','公开的 24 页 AutoDesign 会议报告中的部分页面。这是另一种媒介的试点产物，不是额外的 PosterBench 评测结果。')),
      autoMedia('webpage-autodesign',bi('A paper as a webpage','论文变成网页'),bi('Preview of the public research webpage generated from the AutoDesign paper. The editable artifact is linked from the source repository.','依据 AutoDesign 论文生成的公开研究网页预览。来源仓库提供可编辑的网页产物。')),
      autoMedia('qualitative-trajectory',bi('From draft to revision','从草稿到修订'),bi('The paper’s selected attempts from one poster-generation trajectory. This figure documents the revision process.','论文展示的一次海报生成轨迹中的若干尝试。这张图记录的是修订过程。'),'process','research'),
    ],
  },
  figmirror:{shortTitle:bi('FigMirror','FigMirror'),category:bi('Scientific figure agents','科研绘图智能体'),
    question:bi('How do you redraw a published figure with your own data and keep the code editable?','看到一张喜欢的论文插图，怎样用自己的数据画出同样的风格？'),
    approach:bi('FigMirror measures the reference figure, plans the layout and writes Matplotlib code for the new data. A reviewer compares the plot with the reference and suggests revisions.','FigMirror 先量出参考图的布局和比例，再用新数据写出 Matplotlib 绘图代码。画完后，评审智能体对照原图提出修改意见，绘图智能体据此反复调整。'),
    output:bi('FigMirror returns editable Matplotlib code and a PDF ready to use in a paper.','你会拿到一份可以直接插入论文的 PDF，以及方便继续修改的 Matplotlib 源码。'),
    media:[{src:'/media/exhibitions/figmirror-generated.jpg',title:bi('A figure generated with FigMirror','FigMirror 生成的科研图表'),caption:bi('An actual generated figure from the official project showcase. The source repository presents its reference and output together.','官方项目 showcase 中的真实生成图表；来源仓库同时提供参考图与生成结果。'),kind:'output',source:'https://github.com/VILA-Lab/FigMirror/blob/d37edebbc7cb80acecfd949d3a3615f44c13929a/docs/assets/showcase/primary-generated.jpg',sourceLabel:bi('FigMirror · official showcase','FigMirror · 官方展示')}],
  },
  opencaptchaworld:{shortTitle:bi('Open CaptchaWorld','Open CaptchaWorld'),category:bi('Interactive evaluation','交互式评估'),question:bi('Can an agent solve a puzzle by interacting with a page, step by step?','智能体看懂了题目，能在网页上一步步做对吗？'),approach:bi('We built 225 browser tasks across 20 types of CAPTCHA to test perception, reasoning and interaction together.','我们选取 20 类网页验证码，设计了 225 道任务。智能体既要看懂题意、推断规则，还要在页面上完成操作。'),output:bi('People solved 93.3% of tasks. The strongest agent we tested solved 40.0%. The benchmark is open source.','人的成功率为 93.3%，受测智能体最高为 40.0%。评测平台和任务已开源。')},
  'nextgen-captchas':{shortTitle:bi('Next-Gen CAPTCHAs','Next-Gen CAPTCHAs'),category:bi('GUI-agent defense','GUI 智能体防御'),question:bi('Which tasks are easy for people but difficult for GUI agents?','哪些人一看就会的操作，智能体却做不好？'),approach:bi('We designed interactive challenges that test how people and agents track changes, remember past states and choose their next action.','我们让人和智能体完成同一组交互任务，比较双方如何观察变化、记住先前的状态，再决定下一步怎么做。'),output:bi('The paper and code show how to build interactive CAPTCHAs around these differences.','论文和开源代码展示了怎样根据这些差异设计交互式验证码。')},
  'gamma-mod':{shortTitle:bi('γ-MoD','γ-MoD'),category:bi('Efficient multimodal models','高效多模态模型'),question:bi('Does every token need every layer of a multimodal model?','多模态模型里的每个 token 都要算完每一层吗？'),approach:bi('We use the rank of attention maps to identify candidate layers. A router shared by vision and language learns which tokens can skip them.','我们先根据注意力矩阵的秩选出候选层，再训练一个图文共用的路由器，判断每个 token 可以跳过哪些层。'),output:bi('The model can skip computation selectively for both image and text tokens.','模型可以根据图像和文字内容，省去一部分不必要的计算。')},
  apl:{shortTitle:bi('APL','APL'),category:bi('Visual grounding','视觉定位'),question:bi('Can a model learn to find objects from descriptions alone?','不给目标框，只凭文字描述，模型能学会在图里找物体吗？'),approach:bi('We add position, color and category cues to anchors, then train the model to reconstruct the text and match it to image regions.','我们在锚点里加入位置、颜色和类别线索，让模型根据图像还原描述，并把文字和对应的图像区域匹配起来。'),output:bi('On RefCOCO, APL improved on RefCLIP by 6.44%.','在 RefCOCO 上，APL 比 RefCLIP 提升了 6.44%。')},
  dvin:{shortTitle:bi('DViN','DViN'),category:bi('Dynamic visual routing','动态视觉路由'),question:bi('Which visual features matter most for a given phrase?','描述换了，模型该关注的图像细节也会变吗？'),approach:bi('For each phrase, a sparse router selects features from several vision encoders. The model learns to align those features with the words under weak supervision.','模型读到一段描述后，通过稀疏路由从多个视觉编码器里选取相关特征，在弱监督下学习这些特征与文字的对应关系。'),output:bi('We released the routing network and code alongside our CVPR paper.','动态视觉路由网络的实现已随 CVPR 论文一同公开。')},
};

/** This is an authorship label, never a claim of project leadership. */
export function publicationRole(paper){
  if(paper.kind==='software')return paper.role;
  // Listed first (even with an equal-contribution mark) means first author; a later starred name is co-first.
  if(/^Yaxin Luo\*?,/.test(paper.authors))return bi('First author','第一作者');
  if(paper.authors.includes('Yaxin Luo*'))return bi('Co-first author','共同一作');
  return bi('Co-author','共同作者');
}
export const selectedProjects=projectIds.map(id=>{
  const paper=publications.find(p=>p.id===id)||softwareProjects.find(p=>p.id===id),detail=details[id];
  const method=paper.image?{src:paper.image,title:bi('Research overview','研究概览'),caption:bi(`${detail.shortTitle.en} — the original research figure from this portfolio’s source collection.`,`本网站原始资料中 ${detail.shortTitle.zh} 对应的研究图。`),kind:'method',source:paper.links[0].url,sourceLabel:bi('Original paper','原始论文')}:null;
  return {...paper,...detail,role:publicationRole(paper),media:[...(detail.media||[]),...(method?[method]:[])]};
});
export const getProject=id=>selectedProjects.find(project=>project.id===id)||null;
export const getProjectMedia=(id,index=0)=>{const p=getProject(id);return p?.media[Math.max(0,Math.min(p.media.length-1,Number(index)||0))]||null;};
