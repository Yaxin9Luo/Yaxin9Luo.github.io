// One unlit impression of the two real paint layers, in sheet coordinates.
// No photograph or framebuffer colours enter the brush.
uniform sampler2D uGround,uLetters,uRelief,uKnife;
uniform vec4 uBox,uSlotBox[6],uSlotUV[6];
uniform sampler2D uAtlasC,uAtlasD;
uniform vec3 uPal;
void main(){
  vec2 uv=fragPx()/uRes;
  vec4 oil=texture(uGround,uv);
  vec3 col=oil.rgb/max(clamp(oil.a*8.,0.,1.),.001);
  float h=oil.a*1.9;
  vec2 at=(uv*uView-uBox.xy)/uBox.zw;
  if(all(greaterThanEqual(at,vec2(0.)))&&all(lessThanEqual(at,vec2(1.)))){
    vec4 c=textureLod(uLetters,at,0.);
    vec4 d=textureLod(uRelief,at,0.);
    vec4 plate=textureLod(uKnife,at,0.);
    float mixIn=smoothstep(.04,.23,d.g)*smoothstep(1.02,1.88,d.a);
    col=mix(col,mix(c.rgb,plate.rgb,.40*mixIn),c.a);
    h=mix(h,1.13*d.r+mixIn*(plate.a*1.93+.31),c.a);
  }
  vec2 p=uv*uView;
  // The tiny palette at the foot of the actual page now has depth.
  if(uPal.x>0.&&abs(p.y-uPal.y)<30.){
    for(int i=0;i<5;i++){
      vec2 centre=uPal.xy+vec2(uPal.z*float(i),2.2*sin(float(i)*2.3));
      vec3 ink=i==0?ULTRA*1.1:i==1?vec3(.13,.24,.80):i==2?ORANGE:
        i==3?vec3(.04,.46,.34):vec3(.97,.94,.85);
      vec4 well=pressDabC(p,centre,8.2+2.4*hash11(float(i)+2.),ink,float(i)*3.1+1.4,0.);
      if(well.a>.01){col=well.rgb;h=well.a*4.65;}
    }
  }
  // Crossing a painted link can pick up its colour. A press beginning
  // on that link is always handled by the native DOM.
  for(int i=0;i<6;i++){
    vec2 q=(p-uSlotBox[i].xy)/max(uSlotBox[i].zw,vec2(.01));
    if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))continue;
    vec2 coord=uSlotUV[i].xy+q*uSlotUV[i].zw;
    vec4 c=textureLod(uAtlasC,coord,0.);
    col=mix(col,c.rgb,c.a);h=mix(h,textureLod(uAtlasD,coord,0.).r,c.a);
  }
  o=vec4(col,clamp(h/8.,0.,1.));
}
