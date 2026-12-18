// Day and night skies on the gesso. Reuse the map sampler on this sheet.
// Separate the stars from the canvas grain so only the light changes.
float nightGlow(vec2 d, float r) { return exp(-dot(d,d)/(r*r)); }
vec3 stardust(vec2 p, float t, float spacing) {
  vec2 id=floor(p/spacing);
  vec2 seed=textureLod(uNoise,(mod(id,255.)+.5)/256.,0.).rg;
  vec2 h=fract(seed*vec2(37.21,55.32)+id.yx*.317);
  vec2 d=mod(p,spacing)-spacing*(.18+.64*h);
  float size=fract(h.x*13.+h.y*3.);
  float pulse=.62+.38*cos(t*(.63+size)+62.*h.y);
  float hot=smoothstep(.82,.99,size)*pulse;
  float core=nightGlow(d,.49+hot*1.12);
  float rays=nightGlow(d*vec2(.21,1.),.75)+nightGlow(d*vec2(1.,.23),.72);
  return mix(vec3(.39,.69,1.),vec3(1.,.79,.42),h.y)*
    (core*(.32+hot)+hot*(.37*rays+.18*nightGlow(d,6.)));
}
vec3 landscape(vec2 p, vec3 canvas){
  float t=uFlight.z;
  float w=max(uWin.x+12.,uView.x*.44);
  vec2 uv=p/vec2(w,uView.y);
  // Preserve the round moon across aspect ratios. Stretch only empty sky.
  float right=(uName.x+uName.z)/w;
  float room=mix(.31*uView.y,max(148.,(uName.y-15.)/.83),smoothstep(.675,.77,right));
  float band=min(room,min(.31*uView.y,w*.375));
  float y=uv.y;
  if(y<.5) y=mix(.3*p.y/band,y,smoothstep(band,.5*uView.y,p.y));
  float zoom=clamp(band/(w*.375),.49,1.);
  float offset=.817*(1.-zoom);
  float x=mix(uv.x,(uv.x-offset-.092*(1.-zoom))/zoom,
             smoothstep(.23,.79,uv.x)*(1.-smoothstep(.29,.54,y)));
  vec2 at=vec2(x,y);
  float head=smoothstep(.045,.154,uv.y);
  float edge=1.-smoothstep(.94,1.01,uv.x);
  if(edge>0. && uFlight.w>.5){
    vec3 oil=textureLod(uMount,at,0.).rgb;
    if(uDark<.5){
      // Leave clear paper under the navigation and the bottom status line.
      float sky=smoothstep(.045,.146,uv.y);
      float shore=smoothstep(.82,.914,y);
      float pigment=.57+.43*max(shore,1.-smoothstep(.29,.46,y));
      vec2 sun=vec2((.81+.092*(1.-zoom))*w,band*.57);
      float glow=nightGlow(p-sun,.128*w);
      oil+=vec3(.08,.068,.12)*glow*(.52+.27*sin(t*.91)+uPtr.z*nightGlow(uPtr.xy-sun,110.));
      if(y>.94){
        float glint=sin(p.y*1.31+t*1.5+sin(p.x*.092+t));
        oil+=vec3(.24,.19,.095)*oil.r*glint;
      }
      return mix(canvas,oil,edge*pigment*(.19+.81*sky)*(1.-.89*smoothstep(.943,.978,uv.y)));
    }
    oil*=1.-.72*smoothstep(.932,.981,uv.y);
    canvas=mix(canvas,oil+vec3(.012,.015,.034),edge*(.25+.75*head));
    vec2 moon=vec2((.817+.092*(1.-zoom))*w,band*.58);
    float nearMoon=uPtr.z*nightGlow(uPtr.xy-moon,126.);
    float glow=nightGlow(p-moon,.132*w);
    canvas+=vec3(.135,.113,.064)*glow*(.5+.12*sin(.91*t)+nearMoon);
    // A fine broken line of reflected light on the water below the moon.
    if(uv.y>.94){
      float flicker=sin(p.y*1.44+t*1.8+sin(p.x*.084+t));
      canvas+=vec3(.22,.194,.09)*oil.r*flicker*edge;
    }
  }
  if(uDark<.5)return canvas;
  float field=1.-smoothstep(.29,.47,uv.y)*(1.-smoothstep(.73,.94,uv.y))
             *(1.-smoothstep(.61,.88,uv.x));
  canvas+=stardust(p,t,38.)*(.18+.82*field)*(.27+.73*head);
  // A single, short meteor crossing the empty space above the signature.
  float sweep=mod(t+1.1,14.);
  if(sweep<2. && uv.y<.38){
    vec2 d=p-vec2(w*(.74-.38*sweep),band*(.22+.39*sweep));
    vec2 dir=normalize(vec2(-.38*w,.39*band));
    float u=dot(d,dir),v=dot(d,vec2(-dir.y,dir.x));
    float trail=smoothstep(-136.,0.,u)*(1.-smoothstep(0.,2.,u))*exp(-v*v*1.65);
    canvas+=vec3(1.,.82,.51)*sin(sweep*1.5708)*(.69*trail+nightGlow(d,2.4)+.21*nightGlow(d,8.));
  }
  return canvas;
}
