in vec2 vWing;
in vec4 vInk;
in float vBeat,vWingWidth;
uniform float uShadow;
void main(){
  vec2 q=vWing;
  if(uShadow>.5){
    float a=exp(-3.4*dot(q,q))*vInk.a*.0105;
    o=vec4(vInk.rgb,1.)*a;
    return;
  }
  // Two curved wings. Each individual banks and changes its apparent
  // wingspan while the whole flock advances.
  float x=abs(q.x);
  float span=1.-x;
  float y=(.76*vBeat-.04)*x+.31*(1.-x*x)-.22*sin(x*3.14159);
  float width=.067*span+.17*sin(x*3.14159)+.112*exp(-38.*x*x);
  float d=abs(q.y-y)-width;
  d=min(d,length(vec2(2.1*q.x,q.y-.29))-.24);
  float aa=min(.38,.86/max(1.,vWingWidth*uK));
  float alpha=(1.-smoothstep(-aa,aa,d))*(1.-smoothstep(.86,1.,x));
  o=vec4(vInk.rgb,1.)*(alpha*vInk.a);
}
