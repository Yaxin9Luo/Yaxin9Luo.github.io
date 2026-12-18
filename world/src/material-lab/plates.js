import {paletteKnife} from './knife.js';

export function knifeStudy(index,before=false,dense=true){
  const s=PaintSim.create({width:640,height:320,scale:2,seed:37,
    ground:{base:'canvas',color:'#f6f4ee',tooth:.19,pitch:2.15}});
  const {pull,seal,settle}=paletteKnife(s,dense);
  const night='#101657',blue='#1837af',sky='#3873d4',ice='#97bfeb',cream='#fff2d8';
  const rand=s.random;
  function wave(){
    const colors=[night,'#17247d',blue,'#1f50c3',sky,ice,cream];
    // Drag an underpainting, then cut across its grain with progressively smaller flats.
    const blocks=[
      [90,216,200,135,65,1],[151,176,282,112,88,2],[239,122,355,132,83,0],
      [302,131,437,167,72,1],[376,161,533,148,57,3],[461,157,568,116,22,2],
      [100,206,159,140,45,3],[159,153,259,90,52,4],[226,103,309,84,44,2],
      [282,83,382,111,49,3],[371,123,459,171,41,2],[122,242,243,165,35,0],
      [192,201,288,152,38,1],[296,166,428,184,26,3],[433,182,565,147,9,0]
    ];
    // Broken dry ground peeks through between the thicker knife marks.
    for(const [x,y,X,Y,w,c] of blocks){
      s.paint({material:{base:'oil',color:colors[c],color2:colors[c+1],body:.41,gloss:.10},
        brush:{base:'dry',width:w*1.34,rag:16,clump:3,dry:.88},
        path:[[x-14,y+5],[X+18,Y-5]],load:Math.hypot(X-x,Y-y)*1.34});
    }
    for(const [x,y,X,Y,w,c] of blocks)pull(x,y,X,Y,w,colors[c],.86,{broken:.17});
    seal();
    for(let j=0;j<137;j++){
      const t=rand(),f=rand(),a=102+t*402,b=156-51*Math.sin(5.8*t-.55)-t*33+103*(f-.5)*(1-.42*t);
      const slope=-.72*Math.cos(5.8*t-.55)-.08;
      const len=15+rand()*52;
      const c=clampIndex(Math.floor((1-f)*4+rand()*3-1));
      pull(a,b,a+len,b+len*(slope+rand()*.96-.48),6+rand()*29,colors[c],
        .44+rand()*1.28,{angle:1.6*rand()-.8,side:j%2?1:-1,cut:.27,broken:.27+rand()*.28});
    }
    function clampIndex(c){return Math.min(5,Math.max(0,c));}
    for(let i=0;i<19;i++){
      const a=85+rand()*358,b=166-46*Math.sin((a-121)/65)-(a-100)*.09+rand()*46-23;
      s.paint({material:{base:'oil',color:i%3?sky:ice,body:.53,bury:0},
        brush:{base:'dry',width:4+rand()*17,clump:1.8,rag:7,dry:.84},
        path:[[a,b],[a+41+rand()*37,b-37]],load:79});
    }
    {
      // Long scoops turn through the short marks while the surface is still open.
      const scoops=[
        [112,223,282,106,55,blue,-.22],[132,233,290,138,34,night,-.16],
        [153,163,277,95,27,sky,-.28],[226,109,363,104,29,blue,-.32],
        [208,142,331,116,34,'#264ac3',-.30],[284,132,415,167,54,blue,.14],
        [308,98,428,151,28,sky,-.12],[360,162,502,154,34,'#1744a9',.21],
        [395,176,539,143,23,blue,.23],[449,151,553,115,11,sky,.25],
        [164,190,278,140,10,sky,-.26],[244,109,301,98,10,ice,-.21]
      ];
      for(const [x,y,X,Y,w,color,bend] of scoops)
        pull(x,y,X,Y,w,color,1.5,{bend,side:bend<0?-1:1,cut:.38,broken:.25});
    }
    if(dense){
      // Leave a few loaded, turning strokes above the worked ground.
      pull(118,202,214,127,46,'#2252be',2.25,{bend:-.12,angle:-.46,cut:.51,side:-1,lift:.8});
      pull(177,170,279,117,49,'#1933a0',2.36,{bend:-.16,angle:.55,cut:.39,lift:.67});
      pull(193,132,269,96,22,'#477fe1',2.14,{bend:-.21,angle:.28,side:-1});
      pull(251,100,352,107,47,'#244bc3',2.31,{bend:-.16,cut:.61,side:-1});
      pull(335,114,413,154,36,'#2f64ce',1.86,{bend:-.1,cut:.44,lift:.7});
      pull(412,170,511,156,34,'#1640ac',2.07,{bend:.13,angle:-.44,cut:.55});
    }
    // A warm counterstroke cuts through the cool bank.
    pull(211,223,465,122,36,ice,1.1,{cut:.8,broken:.25});
    pull(251,216,423,137,32,cream,1.85,{bend:.09,side:-1,broken:.16,cut:.55});
    pull(349,161,501,97,27,'#fffcf4',1.62,{bend:.12,cut:.38});
    pull(423,121,551,65,13,cream,1.23,{broken:.43});
    {
      pull(234,217,415,143,27,'#fff6df',1.97,{bend:.11,cut:.22,broken:.18,side:-1});
      pull(336,182,486,106,18,'#fffaf0',1.55,{bend:.14,cut:.12,broken:.32});
      pull(420,139,543,74,12,cream,1.16,{bend:.28,broken:.27,side:-1});
    }
    pull(165,217,231,186,10,sky,.66,{broken:.53});
    pull(108,210,209,126,8,ice,.64,{broken:.56});
    pull(380,177,467,155,9,ice,.96,{broken:.56});
    pull(228,228,383,168,4,cream,1.34,{broken:.36});
    pull(251,230,354,184,8,cream,1.4);
    pull(301,193,360,161,12,'#fffefa',1.25,{side:-1});
    pull(193,169,316,117,8,sky,1.48);
    for(let i=0;i<17;i++){
      const a=189+rand()*245,b=246-(a-189)*.41+rand()*61-34;
      pull(a,b,a+rand()*29,b-rand()*19,1+rand()*8,i%4?cream:ice,.73,{broken:.54});
    }
    if(dense){
      pull(238,213,336,181,35,'#ffefcb',2.25,{bend:.09,cut:.61,angle:-.42,broken:.21});
      pull(280,208,379,159,28,'#fff9ed',2.12,{bend:.19,side:-1,cut:.51,broken:.18,lift:.93});
      pull(354,168,449,124,28,'#fffae9',2.35,{bend:.11,cut:.46,broken:.23,angle:-.48});
    }
  }
  if(index===0||index===6)wave();
  else{
    pull(148,186,481,122,123,sky,1.02,{broken:.1});
    pull(181,208,453,151,52,ice,.79);
    seal();
    pull(152,184,493,138,108,blue,2.15,{broken:.09});
    pull(167,184,465,137,64,'#1939a9',1.5,{broken:.24});
    if(before){settle();return s;}
    if(index===1)pull(172,167,463,144,85,blue,.93,{cut:1,broken:.05,lift:.05});
    if(index===2)pull(182,186,400,154,64,null,.68,{cut:.97});
    if(index===3)pull(193,224,441,99,47,null,0,{cut:1});
    if(index===4)pull(219,215,402,114,63,cream,1.98,{lift:1.6,broken:.04,cut:.5});
    if(index===5){
      pull(228,224,354,109,57,cream,1.58,{broken:.21,cut:.41});
      seal();
      pull(304,213,418,111,55,cream,1.58,{broken:.21,cut:.41});
    }
  }
  settle();
  return s;
}
