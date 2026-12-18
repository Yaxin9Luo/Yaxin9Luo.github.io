// A spreading film of varnish. The lifted meniscus and the small drops
// refract the live page on each side of the front independently.
uniform sampler2D uBefore,uAfter,uKnife;
uniform vec2 uCentre;
uniform float uTide;
uniform vec3 uLamp;
const vec3 amber=vec3(1.,.68,.253);
vec2 tex(vec2 p){return vec2(p.x/uView.x,1.-p.y/uView.y);}
float merge(float a,float b,float k){
  float h=clamp(.5+.5*(b-a)/k,0.,1.);
  return mix(b,a,h)-k*h*(1.-h);
}
// Each lens forms at a fixed place on the glass. The approaching front
// increases its size then absorbs it. No grid of drops follows the cursor.
float drop(vec2 p,float radius,float period,float seed,float reach){
  float a=seed*.663;
  mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
  vec2 cell=floor(turn*p/period);
  vec2 h=hash22(cell+seed),random=hash22(cell-seed-9.);
  vec2 center=transpose(turn)*((cell+.317+.366*h)*period);
  float travel=length(center-uCentre)-radius;
  float factor=1.-smoothstep(.24*reach,reach,travel);
  float r=period*(.010+.231*random.x*random.x)*factor;
  vec2 q=(p-center)*vec2(1.,.935+.15*random.y);
  float d=length(q)-r;
  if(r>9.){
    vec2 near=vec2(cos(43.*h.y),sin(43.*h.y));
    d=min(d,length(q-r*1.25*near)-r*.13);
  }
  return d+(1.-factor)*41.+(1.-smoothstep(.21,.34,random.y))*55.+(1.-smoothstep(.6,2.4,r))*35.;
}
vec3 disperse(sampler2D exposure,vec2 p,vec2 f){
  return vec3(textureLod(exposure,tex(p+f),0.).r,
              textureLod(exposure,tex(p),0.).g,
              textureLod(exposure,tex(p-f),0.).b);
}
void main(){
  vec2 pos=stagePx(),p=pos-uCentre;
  float t=uTide;
  float scale=clamp(min(uView.x/1340.,uView.y/804.),.64,1.42);
  float extent=length(max(uCentre,uView-uCentre));
  float eased=t*t*(3.-2.*t)*.69+.31*t;
  float radius=eased*(extent+213.*scale)-61.*scale;
  float dist=length(p);
  float broad=dist-radius;
  if(broad>380.*scale||t<.001){o=textureLod(uBefore,tex(pos),0.);return;}
  if(broad< -220.*scale){o=textureLod(uAfter,tex(pos),0.);return;}
  vec2 dir=p/max(dist,.01);
  float sweep=sin(t*3.14159265);
  float bow=smoothstep(-50.,238.,radius)*scale;
  vec2 flow=dir*4.+p/(497.*scale);
  float fold=(fbm(flow+vec2(1.6*t,-.78*t))-.48)*133.;
  fold+=19.*sin(dot(dir,vec2(11.,-7.))+3.4*t)+7.*sin(dot(dir,vec2(27.,33.))-9.*t);
  float surf=broad+bow*fold*mix(.48,1.,smoothstep(70.,425.,radius));
  float d1=drop(pos,radius,194.*scale,17.,294.*scale);
  float d2=drop(pos,radius,102.*scale,51.,196.*scale);
  float d3=drop(pos,radius,57.*scale,33.,159.*scale);
  float beads=merge(d1,merge(d2,d3,3.),7.)+max(0.,1.-smoothstep(-35.,140.,radius))*125.;
  float d=merge(surf,beads,15.*scale);
  float dd=d/scale;
  vec2 n=vec2(dFdx(dd),-dFdy(dd));
  n/=max(.001,length(n));
  float lens=smoothstep(0.,21.*scale,surf-beads);
  if(dd>54.){o=textureLod(uBefore,tex(pos),0.);return;}
  if(dd< -122.){o=textureLod(uAfter,tex(pos),0.);return;}

  // Surface tension turns up the edge. A thin displaced highlight and
  // dark caustic give the interface a thickness even over white margins.
  float edge=1.-smoothstep(-.92,.92,dd);
  float radiusFactor=mix(1.,.19,lens);
  float inside=min(0.,dd)/radiusFactor;
  float outside=max(0.,dd);
  float under=exp(inside*.038);
  float over=exp(-outside*.127);
  float spec=dot(n,normalize(uLamp.xy));
  float sine=dot(n,vec2(uLamp.y,-uLamp.x));
  float r=clamp(abs(dd),0.,57.);
  float band=(1.-smoothstep(0.,54.,r))*radiusFactor;
  float prism=.88*band+.105;
  vec2 shift=n*scale;
  vec2 ripple=shift*(band*5.6*sin(.188*dd+t*19.)+1.07*cos(.32*dd));
  vec3 day=disperse(uBefore,pos+shift*(over*11.9)+ripple*.45,n*prism);
  vec3 night=disperse(uAfter,pos-shift*(under*29.*radiusFactor)+ripple,n*prism*1.7);
  float strength=max(.0,1.-smoothstep(3.,38.,abs(dd)));
  vec3 reflection=textureLod(uBefore,tex(pos+shift*(12.-dd*1.92)),0.).rgb;
  vec3 colour=mix(day,night,edge);
  colour=mix(colour,reflection,edge*strength*(.21+.61*lens));
  colour*=1.-.37*over*(1.-edge)*(.62-.38*spec);
  colour*=1.-.24*under*edge;
  // Pigment catches at the receding lip. The same V5 relief used behind
  // the actual name is unrolled along the local tangent of the tide.
  vec2 uv=vec2(atan(dir.y,dir.x)*1.114+.12*t,.63+dd*.014);
  uv.x=1.-abs(fract(uv.x*.5)*2.-1.);
  vec4 oil=textureLod(uKnife,uv,0.);
  float ridge=oil.a*2.9-.6;
  vec3 mineral=mix(oil.rgb,mix(vec3(.165,.455,.94),amber,.75+.23*sine),.34);
  float streak=exp(-abs(dd+6.+ridge*4.1)*.17);
  colour=mix(colour,min(vec3(1.),mineral*(1.11+max(.0,ridge)*1.02)),streak*(.51+.47*oil.a)*(1.-.63*lens));
  float glint=pow(max(0.,spec),5.)+.62*pow(max(0.,-spec),9.);
  float highlight=exp(-abs(dd-1.2)*.99)*(.39+.85*glint);
  highlight+=exp(-abs(dd+3.+1.35*ridge)*.67)*(.11+.32*glint);
  highlight+=exp(-abs(dd+14.+5.*ridge)*.23)*(.11+.36*glint)*max(0.,ridge);
  float caustic=exp(-abs(dd+24.+9.*sine)*.13)*max(0.,spec*.34);
  vec3 gold=mix(vec3(1.,.87,.595),vec3(.57,.94,1.),uDark);
  colour+=highlight*mix(gold,vec3(1.),.51)+caustic*gold;
  colour+=gold*max(0.,.018*under*edge*sweep);
  o=vec4(colour,1.);
}
