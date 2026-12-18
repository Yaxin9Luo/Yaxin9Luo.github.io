// Camera and tour choices are shared by the visible controls and simulation.
export const cameraViews={
  follow:{elevation:.30,distance:17,label:{en:'Follow',zh:'跟随'}},
  overlook:{elevation:1.18,distance:49,label:{en:'Bird’s eye',zh:'鸟瞰'}},
  low:{elevation:-.19,distance:19,label:{en:'Look up',zh:'仰视'}},
};

export const tourStops=[
  {id:'about',position:[54,52,62],title:{en:'Hi, I’m Yaxin.',zh:'你好，我是罗亚鑫。'},description:{en:'I’m a PhD student at MBZUAI. I study how AI agents learn to evaluate and revise their own designs.',zh:'我在 MBZUAI 读博士，研究怎样让智能体学会检查和修改自己的设计。'}},
  {id:'publications',position:[-49,25,48],title:{en:'Selected papers',zh:'代表论文'},description:{en:'My papers cover visual grounding, agent evaluation and design.',zh:'这里收录了我在视觉定位、智能体评测和设计方面的部分论文。'}},
  {id:'projects',position:[88,26,78],title:{en:'Research projects',zh:'研究项目'},description:{en:'AutoDesign creates posters, slides and websites. FigMirror turns data into editable scientific figures.',zh:'AutoDesign 能制作海报、幻灯片和网页。FigMirror 能参照论文里的插图，用新数据绘图。'}},
  {id:'research',position:[-55,34,-40],title:{en:'My research',zh:'研究方向'},description:{en:'What can an agent learn from feedback on one design that helps it with the next?',zh:'这一稿收到的反馈，模型下次设计时还能用上吗？'}},
  {id:'journey',position:[-18,22,98],title:{en:'Education and experience',zh:'求学与工作经历'},description:{en:'My path from biomedicine to mathematics, engineering and machine learning.',zh:'从生物医学到数学、工程，再到机器学习，这是我一路走来的经历。'}},
  {id:'contact',position:[108,33,-30],title:{en:'Get in touch',zh:'联系我'},description:{en:'I’m always happy to discuss a paper or a potential collaboration.',zh:'想聊论文或合作，欢迎给我写信。'}},
];
