// Wet Painting V3 studioLight, evaluated in the moving board's light.
// uFilm = unlit rgb + height. uDry is the original coat at the same spot.
in vec2 vPos;
uniform sampler2D uFilm,uDry,uTree;
uniform vec3 uLamp;
uniform vec4 uSun;
uniform vec4 uBounds;
float heightAt(vec2 uv){return textureLod(uFilm,uv,0.).a;}
float rolloff(float x){return x<.839?x:1.-.161*exp((.839-x)/.161);}
void main(){
  if(any(lessThan(vPos,uBounds.xy))||any(greaterThan(vPos,uBounds.zw)))discard;
  vec2 uv=vPos/uView;
  vec4 film=textureLod(uFilm,uv,0.),dry=textureLod(uDry,uv,0.);
  float h=film.a,depth=dry.a*8.;
  vec2 texel=1./vec2(textureSize(uFilm,0));
  vec2 d=normalize(uLamp.xy)*texel;
  float change=max(abs(h-depth),min(1.,h*5.)*length(film.rgb-dry.rgb)*2.8);
  float value=smoothstep(.009,.13,change);
  float shade=0.,edge=0.;
  const float reach[6]=float[6](1.5,3.,5.,7.5,11.,15.);
  for(int i=0;i<6;i++){
    vec2 q=uv+d*reach[i];
    float other=heightAt(q);
    float castBy=max(0.,other-h-reach[i]*.39);
    shade+=castBy;
    edge+=castBy*smoothstep(.06,.24,abs(other-textureLod(uDry,q,0.).a*8.));
  }
  shade=clamp(shade*.173,0.,1.);
  float translucency=smoothstep(.017,.37,h);
  float amount=value*max(translucency,smoothstep(.006,.18,depth));
  float under=min(.28,edge*.043);
  if(amount+under<.003)discard;
  vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
  float a=heightAt(uv-dx-dy),b=heightAt(uv+dx-dy),c=heightAt(uv-dx+dy),e=heightAt(uv+dx+dy);
  vec2 slope=.36*vec2(heightAt(uv-dx)-heightAt(uv+dx),heightAt(uv-dy)-heightAt(uv+dy))
    +.072*vec2(heightAt(uv-2.*dx)-heightAt(uv+2.*dx),heightAt(uv-2.*dy)-heightAt(uv+2.*dy))
    +.067*vec2(a+c-b-e,a+b-c-e);
  vec3 n=normalize(vec3(slope,1.));
  float cavity=h-.25*(heightAt(uv-3.*dx)+heightAt(uv+3.*dx)+heightAt(uv-3.*dy)+heightAt(uv+3.*dy));
  float diffuse=clamp((dot(uLamp,n)/uLamp.z-1.)*.45,-.46,.48);
  float light=(1.+diffuse+clamp(cavity*.046,-.12,.099))*(1.-.336*shade);
  vec3 eye=normalize(vec3((uPtr.xy-vPos)*.33,288.));
  vec3 halfRay=normalize(uLamp+eye);
  vec3 soft=normalize(.62*halfRay+vec3(0.,0.,.38));
  float gloss=min(1.,h*.83)*(.45+.55*min(1.,h*.5));
  float glint=gloss*(.31*pow(max(dot(n,halfRay),0.),52.)+.073*pow(max(dot(n,soft),0.),21.))*(1.-.72*shade);
  vec3 rgb=film.rgb*light+glint;
  rgb=vec3(rolloff(rgb.r),rolloff(rgb.g),rolloff(rgb.b));
  vec3 gesso=mix(vec3(.965,.969,.984),vec3(.046,.054,.128),uDark);
  vec3 base=mix(gesso*(1.-.32*shade),rgb,min(1.,h*5.8));
  vec2 q=(uv*vec2(960.,510.)+96.-uSun.xy*.82)/vec2(1152.,704.);
  vec3 leaf=textureLod(uTree,q,0.).rgb;
  float pen=1.-(1.-.94*leaf.r)*(1.-.88*leaf.g)*(1.-.82*leaf.b);
  base*=1.-vec3(.212,.174,.135)*pen;
  o=vec4(base*amount,amount+under*(1.-amount));
}
