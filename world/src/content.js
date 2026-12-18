// Factual portfolio content. Magical place names and game progress are fictional.
// Sources, translation choices, and resolved conflicts: docs/world-content-sources.md.
import openSourceSnapshot from '../../_data/open-source.json' with { type: 'json' };
const bilingual = (en, zh) => ({ en, zh });
const paper = (url) => ({ label: bilingual('Paper', '论文'), url });
const code = (url) => ({ label: bilingual('Code', '代码'), url });
const project = (url) => ({ label: bilingual('Project', '项目主页'), url });
const demo = (url) => ({ label: bilingual('Demo', '演示'), url });

export const profile = {
  name: bilingual(
    'Yaxin Luo',
    '罗亚鑫 · Yaxin Luo',
  ),
  role: bilingual('Machine Learning PhD Student', '机器学习博士生'),
  // One-line positioning and the author's own research statement (shared by the landing, About and _data/portfolio.json).
  positioning: bilingual(
    'I study post-training for AI agents. My focus is design taste and craftsmanship.',
    'AI 能学会审美吗？我想让模型既有眼光，也有手艺。',
  ),
  intro: bilingual(
    'My research on artifact design spans websites, interactive art, and game art. At Meituan, I work on LongCat 2.5, exploring how models learn to choose a creative direction and carry it through to the smallest detail.',
    '从网页设计到交互艺术、游戏美术，我偏爱风格鲜明、细节经得起推敲的作品。我在美团参与 LongCat 2.5 的后训练，想弄清楚模型怎样才能练出这样的本领。',
  ),
  affiliation: bilingual('MBZUAI · VILA Lab', 'MBZUAI · VILA 实验室'),
  bio: bilingual(
    'I’m a PhD student in machine learning at MBZUAI’s VILA Lab, advised by Prof. Zhiqiang Shen. I started out studying how models connect words to images. Now I’m interested in how they make creative decisions, from the overall feel of a piece to the details that bring it to life.',
    '我在 MBZUAI 的 VILA 实验室读机器学习博士，导师是 Zhiqiang Shen 教授。最早做视觉定位时，我关心的是模型能不能根据一句话，在图里找对东西。现在，轮到模型自己创作了，我更好奇它为什么会这样设计，又怎么判断作品已经足够好。',
  ),
  portrait: '/images/Yaxin.JPG',
};

export const research = [
  {
    id: 'capability-placement',
    title: bilingual(
      'What does the model learn from its harness?',
      '撤掉提示，模型学会了什么？',
    ),
    description: bilingual(
      'A design agent can use tools, follow instructions and get feedback on drafts. Together, these form its harness. I use the harness as a training environment and study which decisions a model can learn to make on its own.',
      '设计智能体有一套配合它工作的工具、指令和反馈机制，统称为 harness。我用这套系统搭建训练环境，研究模型能从中学会哪些判断，以后不必每次都靠外部提醒。',
    ),
    questions: [
      {title: bilingual('Evaluation', '分清能力从哪来'), text: bilingual('How much does a design improve when we change the harness but keep the model fixed? What if we switch models instead?', '固定模型，换一套工作流程，作品能好多少？反过来，沿用同一套流程，换模型又有多大差别？')},
      {title: bilingual('Training', '让模型学会判断'), text: bilingual('I select examples from design sessions for mid-training and supervised fine-tuning. For reinforcement learning, I use feedback from the evaluators as rewards.', '我从多轮设计记录中挑出值得学习的例子，用于中期训练和监督微调。做强化学习时，再把评测结果转化为奖励。')},
      {title: bilingual('Iteration', '跟着模型调整训练'), text: bilingual('As the model improves, I look for tasks that still challenge it and check whether the rewards still distinguish good work from bad.', '模型进步后，哪些任务还值得练？原来的评分标准，还能分出两份设计的高下吗？')},
    ],
    next: bilingual(
      'Can a model carry what it learns about composition and visual hierarchy from web design into game art?',
      '模型在网页设计中学到的构图和主次关系，换到游戏美术里还能用得上吗？',
    ),
  },
];

export const publications = [
  {
    id: 'autodesign',
    title: bilingual('AutoDesign: Meta-Harness Optimization for Long-Horizon Agentic Design', 'AutoDesign：面向长程智能体设计的 Meta-Harness 优化'),
    venue: 'arXiv', year: 2026,
    authors: 'Yaxin Luo*, Haobin Jiang*, Jialv Zou, Xu Huang, Wenhao Yan, Haodong Li, Zhengrong Yue, Jing Li, Xiaofu Chen, Xiaohan Zhao, Jiacheng Liu, Jiacheng Cui, Zhiqiang Shen, Xiaotong Li',
    summary: bilingual(
      'AutoDesign uses feedback from past designs to improve the workflow for the next one. On PosterBench, which covers 100 papers, our best run scored 78.32, beating Claude Design by 7.45 points under the same conditions.',
      '做完一张海报，能给下一张留下什么经验？AutoDesign 根据每次设计的过程和评分改进工作流程。在涵盖 100 篇论文的 PosterBench 上，最高得分为 78.32，比同等配置下的 Claude Design 高 7.45 分。',
    ),
    image: '/images/autodesign.webp',
    links: [paper('https://arxiv.org/abs/2608.13560'), code('https://github.com/Yaxin9Luo/AutoDesign'), project('https://autodesign.designanything.ai/'), demo('https://designanything.ai/')],
  },
  {
    id: 'llmsurgeon',
    title: bilingual('LLMSurgeon: Diagnosing Data Mixture of Large Language Models', 'LLMSurgeon：诊断大语言模型的训练数据配比'),
    venue: 'ACL', year: 2026,
    authors: 'Yaxin Luo*, Jiacheng Cui*, Xiaohan Zhao, Xinyi Shang, Jiacheng Liu, Xinyue Bi, Zhaoyi Li, Zhiqiang Shen',
    summary: bilingual(
      'What can a model’s writing tell us about its training data? LLMSurgeon estimates the share of each predefined domain from generated text under a label shift assumption. We built LLMScan to test those estimates.',
      '只看模型写出的文字，能反推出它的训练数据中各类材料占多少吗？我们在预先给定领域分类和标签偏移假设下估算这一比例，并用 LLMScan 检验估算结果。',
    ),
    image: '',
    links: [paper('https://aclanthology.org/2026.acl-long.1964/'), code('https://github.com/Yaxin9Luo/LLMSurgeon')],
  },
  {
    id: 'nextgen-captchas',
    title: bilingual('Next-Gen CAPTCHAs: Leveraging the Cognitive Gap for Scalable and Diverse GUI-Agent Defense', 'Next-Gen CAPTCHAs：利用认知差异构建可扩展、多样化的 GUI 智能体防御'),
    venue: 'ICML', year: 2026,
    authors: 'Jiacheng Liu*, Yaxin Luo*, Jiacheng Cui, Xinyi Shang, Xiaohan Zhao, Zhiqiang Shen',
    summary: bilingual(
      'We designed interactive CAPTCHAs around tasks that people find intuitive but GUI agents struggle with. The puzzles test how people and agents perceive change, remember earlier states and decide what to do next.',
      '有些操作，人凭直觉就能完成，智能体却容易出错。我们把这些差异设计成交互式验证码，考察人和智能体如何察觉变化、记住先前的画面，再决定下一步怎么做。',
    ),
    image: '/images/nextgen-captchas.png',
    links: [paper('https://arxiv.org/abs/2602.09012'), code('https://github.com/MetaAgentX/NextGen-CAPTCHAs'), project('https://greenoso.github.io/NextGen-CAPTCHAs_webpage/'), demo('https://huggingface.co/spaces/zcahjl3/NextGen-CAPTCHAs')],
  },
  {
    id: 'opencaptchaworld',
    title: bilingual('Open CaptchaWorld: A Comprehensive Web-based Platform for Testing and Benchmarking Multimodal LLM Agents', 'Open CaptchaWorld：用于测试与评估多模态大模型智能体的综合网页平台'),
    venue: 'NeurIPS', year: 2025,
    authors: 'Yaxin Luo*, Zhaoyi Li*, Jiacheng Liu, Jiacheng Cui, Xiaohan Zhao, Zhiqiang Shen',
    summary: bilingual(
      'Across 225 interactive CAPTCHAs in 20 categories, people solved 93.3% of tasks. The best agent we tested solved 40.0%. We introduced CAPTCHA Reasoning Depth to measure how much reasoning each task requires.',
      '我们把 20 类网页验证码做成了 225 道交互任务。人的成功率是 93.3%，表现最好的受测智能体只有 40.0%。我们还提出了 CAPTCHA Reasoning Depth，用来衡量解题需要多深的推理。',
    ),
    image: '/images/opencaptchaworld.png',
    links: [paper('https://arxiv.org/abs/2505.24878'), code('https://github.com/MetaAgentX/OpenCaptchaWorld'), demo('https://huggingface.co/spaces/YaxinLuo/Open_CaptchaWorld')],
  },
  {
    id: 'dvin',
    title: bilingual('DViN: Dynamic Visual Routing Network for Weakly Supervised Referring Expression Comprehension', 'DViN：用于弱监督指代表达理解的动态视觉路由网络'),
    venue: 'CVPR', year: 2025,
    authors: 'Xiaofu Chen, Yaxin Luo, Gen Luo, Jiayi Ji, Henghui Ding, Yiyi Zhou',
    summary: bilingual(
      'Different phrases call for different visual cues. DViN selects features from several vision encoders for each expression and learns to match them to the text with weak supervision.',
      '找出“穿红衣服的人”和“站在车旁的人”，需要的视觉线索不同。DViN 根据描述从多个视觉编码器中选取特征，在弱监督下学习文字和图像的对应关系。',
    ),
    image: '/images/DViN.png',
    links: [paper('https://openaccess.thecvf.com/content/CVPR2025/html/Chen_DViN_Dynamic_Visual_Routing_Network_for_Weakly_Supervised_Referring_Expression_CVPR_2025_paper.html'), code('https://github.com/XxFChen/DViN')],
  },
  {
    id: 'gamma-mod',
    title: bilingual('γ-MoD: Exploring Mixture-of-Depth Adaptation for Multimodal Large Language Models', 'γ-MoD：探索多模态大语言模型的混合深度适配'),
    venue: 'ICLR', year: 2025,
    authors: 'Yaxin Luo, Gen Luo, Jiayi Ji, Yiyi Zhou, Xiaoshuai Sun, Zhiqiang Shen, Rongrong Ji',
    summary: bilingual(
      'Not every token needs to pass through every layer. We use the rank of attention maps to identify layers where a shared router can let image and text tokens skip computation.',
      '图像和文字中的每个 token 都需要经过模型的每一层吗？我们用注意力矩阵的秩筛选出适合跳过的层，再由同一个路由器决定哪些图像和文本 token 可以跳过计算。',
    ),
    image: '/images/MoD.png',
    links: [paper('https://arxiv.org/abs/2410.13859'), code('https://github.com/Yaxin9Luo/gamma-MoD')],
  },
  {
    id: 'apl',
    title: bilingual('APL: Anchor-Based Prompt Learning for One-Stage Weakly Supervised Referring Expression Comprehension', 'APL：用于单阶段弱监督指代表达理解的锚点提示学习'),
    venue: 'ECCV', year: 2024,
    authors: 'Yaxin Luo, Jiayi Ji, Xiaofu Chen, Yuxin Zhang, Tianhe Ren, Gen Luo',
    summary: bilingual(
      'APL learns to locate objects from descriptions without bounding box labels. We add position, color and category cues to visual anchors. On RefCOCO, APL improved on RefCLIP by 6.44%.',
      '没有人工标注的边界框，模型也能学会在图里找到一句话描述的物体。我们给锚点加上位置、颜色和类别提示，在 RefCOCO 上比 RefCLIP 提升了 6.44%。',
    ),
    image: '/images/APL.png',
    links: [paper('https://link.springer.com/chapter/10.1007/978-3-031-72624-8_12'), code('https://github.com/Yaxin9Luo/APL')],
  },
];

// Public-facing publications follow the author's contribution and research-fit criteria.
// Keep the full source collection above for project detail pages and cross-links.
export const selectedPublications = publications.filter(({ id }) => [
  'autodesign',
  'llmsurgeon',
  'nextgen-captchas',
  'opencaptchaworld',
  'gamma-mod',
  'apl',
].includes(id));

export const experience = [
  {
    id: 'longcat-talent-program',
    role: bilingual('Research Intern · Northern Dipper Talent Program', '北斗计划研究实习生'),
    organization: bilingual(
      'Meituan · M17 LongCat',
      '美团 · M17 LongCat',
    ),
    period: bilingual('Sep 2026 – Present · Beijing, China', '2026 年 9 月至今 · 中国北京'),
    description: bilingual(
      'I lead research on improving the harness for LongCat 2.5 and training the model to rely on it less. I designed and built Evolvarium, the open-source system our team uses for slides, posters, websites and 3D modeling. On our slides benchmark, changing only the harness raised Kimi K3’s score from 57.6 to 74.7 and Qwen3.8-27B’s from 52.6 to 65.0. I also co-designed an RL reward that checks usability before a blind review of visual quality.',
      '我负责 LongCat 2.5 设计任务中的两项研究，先改进智能体的工作流程，再把其中有效的做法教给模型。我主导开发了开源项目 Evolvarium，团队用它训练模型制作幻灯片、海报、网页和 3D 模型。仅调整工作流程，Kimi K3 在幻灯片评测中的得分就从 57.6 提高到 74.7，Qwen3.8-27B 从 52.6 提高到 65.0。我也参与设计了强化学习的奖励机制，先检查作品能否正常使用，再通过盲评判断设计好坏。',
    ),
  },
  {
    id: 'longcat-research-intern',
    role: bilingual('Research Intern', '研究实习生'),
    organization: bilingual('Meituan · M17 LongCat', '美团 · M17 LongCat'),
    period: bilingual('Apr 2026 – Sep 2026 · Beijing, China', '2026 年 4 月至 9 月 · 中国北京'),
    description: bilingual(
      'I worked on AutoDesign, building a reusable design workflow and ways to evaluate the finished work.',
      '我参与了 AutoDesign 的研发，搭建设计智能体的工作流程，并制定评测成品的标准。',
    ),
  },
  {
    id: 'mbzuai-ra',
    role: bilingual('Research Assistant', '研究助理'),
    organization: bilingual('MBZUAI · VILA Lab', 'MBZUAI · VILA 实验室'),
    period: bilingual('Jan 2025 – Aug 2025 · Abu Dhabi, UAE', '2025 年 1 月至 8 月 · 阿联酋阿布扎比'),
    description: bilingual(
      'With Prof. Zhiqiang Shen, I studied how to transfer language models to vision tasks using random labels. I also built Open CaptchaWorld, a benchmark for browser agents published at NeurIPS 2025.',
      '在 Zhiqiang Shen 教授指导下，我研究如何利用随机标签，把语言模型预训练时学到的知识迁移到视觉任务上。这期间我还搭建了浏览器智能体评测平台 Open CaptchaWorld，相关论文被 NeurIPS 2025 接收。',
    ),
  },
  {
    id: 'cybermatics-service',
    role: bilingual('Conference Local Team Member', '会议本地工作组成员'),
    organization: bilingual('IEEE Cybermatics Congress 2024', 'IEEE Cybermatics Congress 2024'),
    period: bilingual('Aug 2024', '2024 年 8 月'),
    description: bilingual('Conference helper and session chair for the Smart Data workshop.', '协助会议事务，并担任 Smart Data 研讨会的分会场主持。'),
  },
  {
    id: 'scisec-service',
    role: bilingual('Conference Helper', '会议志愿协助'),
    organization: bilingual('SciSec 2024', 'SciSec 2024'),
    period: bilingual('Aug 2024', '2024 年 8 月'),
    description: bilingual('Supported the SciSec 2024 conference.', '协助 SciSec 2024 会议工作。'),
  },
  {
    id: 'pku-intern',
    role: bilingual('Summer Intern', '暑期实习生'),
    organization: bilingual('Institute of Social Science Survey, Peking University', '北京大学中国社会科学调查中心'),
    period: bilingual('Jul 2019 – Sep 2019', '2019 年 7 月至 9 月'),
    description: bilingual('Contributed to a public psychological healthcare project led by China’s Ministry of Civil Affairs.', '参与由中国民政部牵头的公共心理健康项目。'),
  },
];

export const journey = [
  {
    id: 'phd',
    role: bilingual('PhD in Machine Learning', '机器学习博士在读'),
    organization: bilingual('MBZUAI', '穆罕默德·本·扎耶德人工智能大学（MBZUAI）'),
    period: bilingual(
      'Aug 2025 – Present',
      '2025 年 8 月至今',
    ),
    description: bilingual(
      'I work with Prof. Zhiqiang Shen on post-training agents for complex tasks, starting with design.',
      '我跟随 Zhiqiang Shen 教授研究智能体后训练，从设计入手，探索模型如何完成需要多步决策的专业任务。',
    ),
  },
  {
    id: 'dtu',
    role: bilingual('Bachelor of General Engineering · Machine Learning', '通用工程学士 · 机器学习方向'),
    organization: bilingual('Technical University of Denmark', '丹麦技术大学'),
    period: bilingual(
      'Sep 2021 – Apr 2025',
      '2021 年 9 月至 2025 年 4 月',
    ),
    description: bilingual(
      'Prof. Dimitrios Papadopoulos supervised my bachelor’s thesis. I also worked with Dr. Gen Luo and Prof. Rongrong Ji on efficient deep learning.',
      '我的本科论文由 Dimitrios Papadopoulos 教授指导。读本科时，我还和 Gen Luo 博士、Rongrong Ji 教授一起研究如何提高深度学习模型的计算效率。',
    ),
  },
  {
    id: 'edinburgh',
    role: bilingual('Mathematics and Physics', '数学与物理'),
    organization: bilingual('University of Edinburgh', '爱丁堡大学'),
    period: bilingual(
      'Sep 2020 – Apr 2021 · Undergraduate studies',
      '2020 年 9 月至 2021 年 4 月 · 本科学习经历',
    ),
    description: bilingual(
      'I studied pure mathematics and physics and was fascinated by string theory. My tutor, Prof. Ana Rita Pires, encouraged me to pursue research. I left Edinburgh before graduating to study engineering in Denmark.',
      '在爱丁堡读纯数学和物理时，我一度迷上了弦论。在导师 Ana Rita Pires 教授的鼓励下，我开始认真考虑做研究。后来我没在爱丁堡读完学位，转去丹麦学工程。',
    ),
  },
  {
    id: 'brisbane',
    role: bilingual('Biomedicine', '生物医学'),
    organization: bilingual('University of Queensland · Brisbane', '昆士兰大学 · 布里斯班'),
    period: bilingual('Before Edinburgh', '赴爱丁堡前'),
    description: bilingual(
      'While studying biomedicine and preparing for medical school, I also ran a boutique in Brisbane’s South Bank that stocked several fashion labels.',
      '在布里斯班读生物医学时，我一边准备报考医学院，一边在南岸经营一家服装买手店。',
    ),
  },
];

// Games shown on the Games sheet. A game with an empty `url` is shown as in progress.
export const games = [
  {
    id: 'muye',
    title: { en: 'Muye', zh: '牧野' },
    kind: { en: 'Survival battle · ink, shadow puppets and paint', zh: '割草生存 · 水墨、皮影与颜料' },
    blurb: {
      en: 'The eastern campaign of King Wu in one thirty-minute battle, from the siege of Xiqi to the gates of Zhaoge. You only steer: treasures, troops and generals of the Investiture of the Gods fight by themselves, ten bosses stand in the way, and every run builds differently. Keyboard.',
      zh: '武王东征，一局三十分钟：从西岐之围打到兵临朝歌。你只管走位，封神演义里的法宝、兵阵与神将自行出手，十位首领拦路，每一局的搭配都不一样。需要键盘。',
    },
    url: '/muye.html',
  },
];

export const news = [
  {
    date: '2026-08-13',
    title: bilingual('AutoDesign is on arXiv, with open-source code and a project website.', 'AutoDesign 论文已在 arXiv 发布，代码和项目主页也已公开。'),
    url: 'https://arxiv.org/abs/2608.13560',
  },
  {
    date: '2026-02-10',
    title: bilingual('We released Next-Gen CAPTCHAs, a set of interactive puzzles for testing GUI agents.', '我们发布了 Next-Gen CAPTCHAs，探索如何用交互式验证码区分人和智能体。'),
    url: 'https://arxiv.org/abs/2602.09012',
  },
  {
    date: '2025-09-18',
    title: bilingual('Open CaptchaWorld accepted at NeurIPS 2025.', 'Open CaptchaWorld 被 NeurIPS 2025 接收。'),
    url: 'https://github.com/MetaAgentX/OpenCaptchaWorld',
  },
];

export const links = {
  scholar: 'https://scholar.google.com/citations?user=tEaSCzYAAAAJ&hl=en',
  github: 'https://github.com/Yaxin9Luo',
  email: 'mailto:Yaxin.Luo@mbzuai.ac.ae',
  linkedin: 'https://www.linkedin.com/in/yaxin-luo-a76037219',
  twitter: 'https://twitter.com/YaxinLuo999999',
  cv: '/files/CV_YaxinLuo.pdf',
  cvZh: '/files/CV_YaxinLuo_zh.pdf',
};

export const cvForLanguage = (lang = 'en') => lang === 'zh' ? links.cvZh : links.cv;
export const openSource = openSourceSnapshot;
