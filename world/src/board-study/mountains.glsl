
// Reuse the ground layer's sampler slot on the map layer. A ray intersects
// ten individually lit paper cuts. Glyphs, nodes and the real map card
// are composited above the relief by the original board.
uniform vec4 uRelief;   // open stack, hover strength, map-local pointer
uniform vec4 uViewRay;  // shift across the paper at full height, lamp direction
const int cuts = 10;
const float dz = 1. / 11.;
float heightAt(vec2 p) {
  return dot(textureLod(uPaint, p, 0.).rg, vec2(65280., 255.) / 65535.);
}
vec3 stockTint(float x, float h) {
  vec3 blue = mix(vec3(.16,.32,.635),vec3(.727,.876,.991),h);
  vec3 orange = mix(vec3(.82,.376,.164),vec3(1.,.864,.636),h);
  vec3 green = mix(vec3(.09,.434,.37),vec3(.61,.92,.812),h);
  vec3 ink = mix(mix(blue,orange,smoothstep(.332,.423,x)),green,smoothstep(.653,.764,x));
  return mix(ink, vec3(.992,.97,.884), smoothstep(.77,1.,h)*.92);
}

// Use the existing thickness map as snow and mineral relief, even while
// the visitor unfolds the individual paper contours of a peak.
vec3 moonRock(vec3 pigment,vec2 uv,float face){
  float value=dot(pigment,vec3(.31,.51,.18));
  float peak=1.-smoothstep(.31,.82,uv.y+.14*(value-.5));
  vec3 ice=mix(vec3(.17,.46,1.),vec3(.72,.44,.78),smoothstep(.31,.39,uv.x));
  ice=mix(ice,vec3(.091,.82,.74),smoothstep(.63,.72,uv.x));
  float ridge=clamp(value*.82+face*.21+.13*peak,0.,1.);
  vec3 base=mix(vec3(.022,.055,.16),ice,ridge*ridge);
  float snow=smoothstep(.48,.91,ridge)*(.15+.85*peak);
  return mix(base,vec3(.79,.91,1.),snow)+peak*max(face,0.)*vec3(.19,.17,.13);
}

vec4 cutPaper(vec2 p, float px, vec4 original, float veil) {
  if (uRelief.x+uRelief.y <= .001) return original;
  vec2 box=uMapBox.zw, uv=(p-uMapBox.xy)/box;
  if (uv.x<-.012 || uv.x>1.012 || uv.y<.15 || uv.y>1.) return original;
  float x=uv.x, settled=smoothstep(.0,.15,uProgress*1.15-x);
  float locality=1.-smoothstep(.097,.341,abs(uv.x-uRelief.z));
  float spread=max(uRelief.x,locality*uRelief.y);
  float open=spread*settled;
  if (open<.002) return original;
  vec2 dx=vec2(1./box.x,0.),dy=vec2(0.,1./box.y);
  // A short parallax arc follows the pointer over one peak. The original
  // ridge remains still, so the node that the visitor is aiming at cannot move.
  float centre=mix(mix(.182,.518,smoothstep(.27,.395,x)),.812,smoothstep(.64,.766,x));
  vec2 swing=vec2(clamp((uRelief.z-centre)*.219,-.034,.029),
                  clamp((uRelief.w-.62)*.211,-.049,.038));
  vec2 view=uViewRay.xy/box+uRelief.y*swing*(1.-uRelief.x);
  view.x*=1.-smoothstep(.646,1.,x);
  // Looking along the camera ray, stop on the first page above its own
  // contour. Separate layers can slide over one another in perspective.
  vec2 q=uv;
  float z=0.,height=0.;
  for(int i=cuts;i>0;--i){
    float level=float(i)*dz;
    float up=smoothstep(.008+.11*level,.62+.38*level,open);
    vec2 at=uv-view*(level*up);
    float h=heightAt(at);
    if(h>=level){z=level;q=at;height=h;break;}
  }
  float strength=smoothstep(.0,.73,open);
  float lightLift=.28+.72*open;
  vec2 lamp=uViewRay.zw*lightLift/box;
  // Directional soft shadows are cast by the actual silhouettes of the
  // overlying sheets, including the shadow that falls on the white page.
  float contact=0.,shadeSum=0.;
  for (int i=1;i<=5;i++){
    float k=float(i),upper=z+dz*k;
    float dist=heightAt(q-lamp*k)-upper;
    float edge=.018+.02*k;
    float sh=smoothstep(-edge,.008*k,dist);
    if(i==1)contact=sh;
    shadeSum=max(shadeSum,sh*(1.-.14*k));
  }
  float ink=clamp(.32*contact+.68*shadeSum,0.,1.);
  vec4 paper=vec4(vec3(.067,.072,.157),1.)*(.37*ink);
  if(z>0.){
    float detail=textureLod(uPaint,q,0.).b;
    vec2 grad=.5*vec2(heightAt(q+dx)-heightAt(q-dx),heightAt(q+dy)-heightAt(q-dy));
    float d=(height-z)/max(.00025,length(grad));
    vec2 normal=-normalize(grad+vec2(1.e-6));
    float sun=dot(normal,-normalize(uViewRay.zw));
    float aa=max(.8,px);
    float occlusion=1.-smoothstep(.001,.049,z+dz-height);
    float side=1.-smoothstep(.27*aa,1.16*aa,d);
    float fibre=(.66*tn(p*1.45).x+.34*tn(vec2(q.x*114.,q.y*49.)).y)-.5;
    vec3 tint=stockTint(q.x,z);
    vec4 pigment=textureLod(uMount,q,0.);
    // The original dry-brush tracks are the colour on each piece of paper.
    vec2 tick=1.35/box;
    vec2 slope=vec2(textureLod(uMountR,q+vec2(tick.x,0.),0.).r-textureLod(uMountR,q-vec2(tick.x,0.),0.).r,
                    textureLod(uMountR,q+vec2(0.,tick.y),0.).r-textureLod(uMountR,q-vec2(0.,tick.y),0.).r);
    float localLight=clamp(dot(slope,normalize(uViewRay.zw))*1.75,-.148,.148);
    vec3 grain=pigment.rgb/max(pigment.a,.07);
    tint=mix(tint,grain,clamp(pigment.a*(.35+.17*z),.0,.45));
    vec3 col=tint*(1.+.124*(detail-.48)+.185*fibre+.069*sun+.47*localLight);
    col*=1.-.337*ink-.105*occlusion;
    // A pale raw fibre along the lit rim, a thin compressed edge in shade.
    float inlay=1.-smoothstep(.35,1.27*aa,abs(d-1.45));
    col=mix(col,mix(col*.41,vec3(1.,.97,.844),.51+.29*sun),side*.96);
    col+=vec3(.085,.08,.075)*inlay;
    col+=vec3(.092,.081,.061)*(1.-smoothstep(.7,2.8,abs(d-1.8)))*max(.0,sun);
    if(uDark>.5) col=moonRock(col,q,clamp(localLight*4.+sun*.29,-1.,1.));
    paper=vec4(col,1.);
  }
  float legible=.066+.934*smoothstep(.0,.89,veil);
  float loopKeep=smoothstep(.52,1.18,length((p-uLoop.xy)/uLoop.z));
  float footFade=1.-smoothstep(uFoot-30.,uFoot-10.,p.y);
  float a=strength*footFade*loopKeep;
  return mix(original,over(paper*legible,original*.21),a);
}
