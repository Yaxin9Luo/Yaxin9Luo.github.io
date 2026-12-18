uniform vec4 uLeaf; // axis towards the free edge, time, hand-off to the original card

// Base layer before the card was shown, plus the currently moving paint.
vec4 beneathNote(vec2 p, vec4 tex){
  float d=sdRound(p,uCard,2.);
  if(d>40.)return tex;
  vec2 uv=(p-uMapBox.xy+46.)/(uMapBox.zw+92.);
  return mix(tex,textureLod(uMatTex,uv,0.),uLeaf.w*(1.-smoothstep(20.,40.,d)));
}

float leafMask(vec2 p,float aa){
  float paper=sdRound(p,uCard,2.);
  vec4 tapeBox=vec4(uCard.xy+vec2(uCard.z*.5-31.,-9.),62.,18.);
  return 1.-smoothstep(-aa,aa,min(paper,sdRound(p,tapeBox,.75)));
}

vec4 openNote(vec2 p, float aa, vec4 below){
  if(sdRound(p,uCard,2.)>43.)return below;
  vec2 n=normalize(uLeaf.xy),origin=uCard.xy+step(n,vec2(0.))*uCard.zw;
  float width=dot(abs(n),uCard.zw),t=uLeaf.z;
  float f=smoothstep(-.11,1.02,t),radius=width*(.065-.031*f);
  float hinge=mix(.431*width,width+14.,f);
  float d=dot(p-origin,n)-hinge;
  if(d>radius+29.)return below;
  // Invert the projected arc twice. One solution is printed, the second is
  // the pale back that folds over it. Both stop at the actual page boundary.
  float theta=asin(clamp(d/radius,0.,1.));
  vec2 front=p+n*(radius*theta-max(0.,d));
  vec2 back=p+n*(radius*(3.141593-theta)-min(0.,d)-d);
  float frontMask=leafMask(front,aa),backMask=leafMask(back,aa);
  float span=1.-smoothstep(radius-aa,radius+aa,d);
  float rb=sdRound(p-vec2(3.,7.),uCard,3.);
  float underShade=(1.-smoothstep(-3.,18.,rb))*(1.-smoothstep(radius+1.,radius+23.,d));
  vec4 base=over(vec4(.05,.064,.14,1.)*(.23*underShade*uLeaf.w),below);

  vec4 ink=textureLod(uTex,front/uView,0.);
  float shade=smoothstep(.07,1.58,theta);
  float lip=(1.-smoothstep(.0,12.,abs(d-radius*.41)));
  vec3 face=ink.rgb*(1.-vec3(.31,.275,.20)*shade)+vec3(.071,.06,.047)*lip*(1.-uDark*.6);
  float behind=sdRound(back,uCard,2.);
  face*=1.-.31*(1.-smoothstep(0.,24.,behind));
  vec4 page=over(vec4(face,1.)*(frontMask*span),base);
  vec3 reverse=textureLod(uTex,back/uView,1.).rgb;
  vec3 stock=mix(vec3(.922,.931,.976),vec3(.15,.17,.302),uDark);
  float shine=.093*exp(-pow(abs(d-radius*.42)*.097,2.));
  vec3 paper=mix(stock,reverse,.085)+shine-vec3(.32,.284,.208)*shade;
  paper+=.046*(tn(back*1.8).g-.5)-.035*max(0.,-d)/width;
  page=over(vec4(paper,1.)*(backMask*span),page);
  return mix(below,page,smoothstep(.0,.19,t));
}
