// xyzw = dry marks, wet line, flower, proportion above the paper.
// Everything here is premultiplied, just like the browser's HTML textures.
uniform vec4 uImprint, uTrail, uCorolla;
vec4 inkAt(sampler2D sheet, vec4 bounds, vec2 p){
  vec2 q=(p-bounds.xy)/bounds.zw;
  if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return vec4(0.);
  vec4 mark=textureLod(sheet,q,0.);
  if(uDark>.5){
    // Treat fresh and dried paint alike, so a flower keeps its colour
    // when the brush lets go and its marks settle into the paper.
    mark.rgb=mark.rgb*vec3(.91,.91,1.06)+mark.a*vec3(.037,.076,.13);
  }
  return mark;
}
vec4 freshInk(vec2 p){
  vec4 ink=vec4(0.);
  if(uImprint.y>.5)ink=inkAt(uNameD,uTrail,p);
  if(uImprint.z>.5)ink=over(inkAt(uNameC,uCorolla,p),ink);
  return ink;
}
vec4 dryInk(vec2 p){
  vec4 old=vec4(0.);
  if(uImprint.x>.5){
    // Match object-fit: contain on the scrolling version of the board.
    vec2 size=vec2(textureSize(uNameG,0));
    size*=min(uView.x/size.x,uView.y/size.y);
    old=inkAt(uNameG,vec4((uView-size)*.5,size),p);
  }
  if(uImprint.w<1.&&uImprint.y>.5)old=over(freshInk(p)*(1.-uImprint.w),old);
  return old;
}
