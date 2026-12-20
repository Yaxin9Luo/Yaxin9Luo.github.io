in vec2 aCorner;
in vec4 aStart,aEnd,aOld,aNew,aBird,aInk;
uniform vec4 uFrom,uTo,uPose;
uniform mat3 uRot;
uniform float uEye,uProgress,uJourney,uShadow;
out vec2 vWing;
out vec4 vInk;
out float vBeat,vWingWidth;
const float PI=3.14159265;
vec2 sweep(vec2 a,vec2 b,float x,float seed,float lane,float sense){
  float arch=sin(x*PI);
  float s=x*x*(3.-2.*x);
  // A current runs along each bristle. The innermost and outermost
  // paths keep their neighbours while wheeling round the updraft.
  float turn=sense*(3.4*x+3.2*lane+1.9*seed);
  vec2 curl=vec2(108.*cos(turn)+58.*lane,61.*sin(turn)-25.);
  return mix(a,b,s)+arch*curl;
}
void main(){
  float f=uJourney;
  float t=uProgress,id=float(gl_InstanceID)+.1;
  vec2 rand=hash22(vec2(id,93.11));
  float z=hash11(id*1.84);
  vec2 depart=uFrom.xy+uFrom.zw*aStart.xy;
  vec2 arrive=uTo.xy+uTo.zw*aEnd.xy;
  float leave=.017+.145*(.9*aStart.x+.1*(1.-aStart.y))+.031*rand.x;
  float land=aEnd.z>1.5?.633+.15*aEnd.x+.035*aEnd.y+.025*rand.y:.796+.175*aEnd.z+.01*rand.y;
  float release=clamp((t-leave)/(.345-leave+.062*z),0.,1.);
  float returnAt=.537+.082*rand.x+.044*aEnd.x;
  float settle=clamp((t-returnAt)/max(.09,land-returnAt),0.,1.);
  float visible=smoothstep(leave-.006,leave+.037,t)*(1.-smoothstep(land-.031,land+.023,t));
  float lock=smoothstep(.215,.395,t)*(1.-smoothstep(.61,.827,t));
  float gliding=smoothstep(.24,.78,t);
  vec4 box=mix(uFrom,uTo,smoothstep(.19,.81,t));
  float unit=min(1.2,min(box.z/463.,(box.y+box.w-75.)/277.));
  unit=clamp(unit,.54,1.18);
  vec2 centre=box.xy+box.zw*vec2(.49+.25*gliding,.456+.044*cos(PI*gliding));
  // Leave a wingspan at takeoff and just enough room for the beak
  // before the turn. The central dip is tangent to both banks.
  float crossing=smoothstep(.155,.556,f);
  if(f>=0.){
    unit=min(unit*1.09,uView.y/550.);
    centre.x=mix(.17*uView.x,uView.x-154.*unit,crossing);
    centre.y=mix(box.y+.49*box.w,.36*uView.y,crossing)
             +.148*uView.y*sin(PI*crossing);
    gliding=crossing;
  }
  float span=aBird.w,part=aBird.z;
  float wing=step(.5,part)*(1.-step(2.5,part));
  vec2 bird=aBird.xy;
  float beat=f<0.?t:1.63*f;
  float phi=(beat-.46)*29.-span*.82;
  float flight=sin(phi);
  // Lift at the shoulder and flex at the elbow, with a delayed tip.
  float bend=span*(.42+.58*span);
  bird.y+=wing*bend*(32.*flight+10.*sin(phi-.83));
  bird.x+=wing*(18.*cos(phi-.5)*bend+6.*span*flight);
  bird.y+=wing>0.&&part<1.5?span*13.:0.;
  float tail=step(2.5,part)*(1.-step(4.5,part));
  bird.y+=tail*span*span*12.*sin(beat*20.+part*1.8-1.6*span);
  float scout=step(4.5,part);
  float phase=beat*14.+6.28*rand.y;
  bird+=scout*vec2(37.*sin(phase*.54)+98.*(gliding-.5)-36.,18.*cos(phase));
  float bank=-.09+.106*sin((t-.39)*11.);
  if(f>=0.)bank=.31*cos(PI*crossing)-.12;
  bird=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*bird;
  vec2 goal=centre+unit*(bird+vec2(0.,-8.*sin(PI*gliding)));
  float spanSeed=.95*z+.05*rand.x;
  vec2 position;
  float loft;
  float orbit=rand.x*6.28;
  if(f<.215){
    // The language swap stays above the affiliation. On the long route
    // all the paint has joined the silhouette by the end of takeoff.
    position=t<.5?sweep(depart,goal,release,spanSeed,aStart.y,1.)
                 :sweep(goal,arrive,settle,spanSeed,aEnd.y,-1.);
    loft=sin(PI*(t<.5?release:1.-settle));
    if(f<0.){
      float floorY=max(uTo.y+uTo.w-12.,centre.y+10.);
      float low=max(0.,position.y-floorY);
      position.y-=low-(1.-exp(-low*.035))*7.;
    }
  }else{
    // Peel away from the tips in staggered ribbons. A common tangent
    // within each ribbon keeps the returning flock legible at a distance.
    float lane=floor(5.*rand.y);
    float phaseOut=.515-.039*span+.024*rand.x;
    float burst=smoothstep(phaseOut,.614+.026*z,f);
    float home=.55+(land-.43)*(.45/.57);
    float back=smoothstep(.56+.056*rand.x,home,f);
    float height=(lane-2.)*.111;
    float spread=burst*(1.-back);
    vec2 fan=vec2(.83-.09*z+.038*sin(lane*3.),
                  .425+height+.035*(rand.x-.5))*uView;
    float arc=sin(PI*back);
    vec2 stream=mix(mix(goal,fan,burst*.88),arrive,back);
    // A restrained spread at the turn, then five calligraphic currents.
    stream.y+=arc*uView.y*(.085+height*.62+.067*sin(5.*back+lane*.72));
    stream.x+=arc*uView.x*.047*cos(lane*2.7+back*3.);
    position=stream;
    loft=max(spread,arc);
  }
  if(f>=0.)lock=smoothstep(.09,.2,f)*(1.-smoothstep(.64,.91,f));
  float flutter=f<0.?20.:8.;
  position+=unit*(.94+z*2.1+flutter*loft)*vec2(cos(phase+orbit),sin(1.24*phase-orbit))*(1.-.75*scout);
  float depth=visible*unit*(15.+z*19.+loft*50.+scout*34.+wing*span*17.);
  position+=uShadow*vec2(6.+depth*.13,6.+depth*.26);
  float size=unit*(2.15+1.86*rand.x)*aInk.a*(.89+.68*loft+.15*z);
  size*=mix(.9,1.27,scout);
  if(f>=0.)size*=1.-.34*smoothstep(.51,.64,f);
  size+=uShadow*(2.5+.052*depth);
  float tilt=mix(-.36,.19,smoothstep(.36,.68,t))+loft*sin(phase)*.65+.36*(rand.y-.5);
  vBeat=sin(phase*2.+7.*z);
  vWingWidth=size;
  vec2 q=aCorner*size;
  vec2 at=position+mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*q;
  vec3 w=uPose.y*(uRot*vec3(at-uView*.5,uPose.x+depth*(1.-uShadow)))+vec3(uPose.zw,0.);
  float persp=(uEye-w.z)/uEye;
  vec4 c=toClip((uView*.5+w.xy/persp)*uK);
  gl_Position=vec4(c.xy*persp,0.,persp);
  if(visible<.002)gl_Position=vec4(2.,2.,0.,1.);
  vWing=aCorner;
  vec3 material=mix(aOld.rgb,aNew.rgb,smoothstep(.28,.74,t));
  vec3 pigment=mix(material,aInk.rgb,lock);
  pigment+=vec3(.076,.145,.27)*uDark*(1.-.7*pigment.r);
  float shine=pow(max(.0,.5+.5*cos(phase+9.*span)),8.);
  float highlight=.38*max(aOld.a,aNew.a)+.04*min(3.,mix(aStart.w,aEnd.w,t));
  pigment+=vec3(.48,.72,1.)*(shine*highlight)*(.55+scout);
  // A few gilded feathers turn as the blue ink lifts off the night sky.
  if(uDark>.5){
    float gild=smoothstep(.78,.95,rand.y);
    vec3 moonlit=mix(vec3(.38,.65,1.),vec3(1.,.78,.32),gild);
    pigment=mix(pigment,moonlit+shine*vec3(.36,.42,.31),(.45+.46*gild)*loft);
  }
  float alpha=visible*mix(.82,.99,rand.y);
  if(f>=0.)alpha*=1.-.36*smoothstep(.51,.65,f);
  vInk=vec4(mix(pigment,vec3(.023,.04,.12),uShadow),alpha);
}
