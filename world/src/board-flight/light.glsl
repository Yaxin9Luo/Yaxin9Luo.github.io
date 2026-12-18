// The original sheet program already has 16 texture samplers. Use the two
// *unbound* ground slots on the type sheet, and the unused strokes slot on
// the three other sheets. This also works on 16-unit WebGL2 devices.
uniform vec4 uTextMask;
uniform vec4 uSun;     // light displacement, gust, on
uniform vec4 uFlight;  // time along the flight, hover, night clock, sky ready
vec3 sunlight(vec2 p){
  vec2 at=(p/uView)*vec2(960.,510.);
  vec2 lift=uOpen*(uKind-1.)*vec2(-14.,-19.);
  vec2 q=(at+96.+lift)/vec2(1152.,704.);
  vec2 s=uSun.xy/vec2(1152.,704.);
  vec3 leaves;
  if(uKind>.5&&uKind<1.5){
    leaves=vec3(textureLod(uMatTex,q-s*.49,0.).r,textureLod(uMatTex,q-s*.89,0.).g,textureLod(uMatTex,q-s*1.32,0.).b);
  }else{
    leaves=vec3(textureLod(uAtlasD,q-s*.49,0.).r,textureLod(uAtlasD,q-s*.89,0.).g,textureLod(uAtlasD,q-s*1.32,0.).b);
  }
  float sky=(1.-.94*leaves.r)*(1.-.88*leaves.g)*(1.-.82*leaves.b);
  float shade=1.-pow(sky,.94);
  vec2 dist=(at-vec2(432.,204.)-uSun.xy)/vec2(407.,355.);
  float pool=exp(-dot(dist,dist));
  float paper=1.-smoothstep(.46,.95,uKind);
  // Break up the shadow in a pool of bounced light over the reading area.
  vec2 margin=abs(at-vec2(236.,275.))/vec2(213.,107.);
  float bounce=1.-smoothstep(.52,1.32,length(margin));
  float pen=(.69+.31*paper)*(.95-.22*uOpen)*(1.-.59*bounce);
  vec2 opening=(at-vec2(224.,111.))/vec2(227.,107.);
  pen*=1.-.79*uSun.z*exp(-dot(opening,opening));
  vec3 noon=vec3(1.005,1.002,.998)+pool*vec3(.014,.009,-.002);
  vec3 dusk=noon-(1.-pool)*vec3(.026,.023,.018);
  vec3 shadow=vec3(.198,.168,.13)*shade*pen+vec3(.105,.089,.064)*leaves.r*pen;
  vec3 day=dusk-shadow+vec3(.013,.013,.001)*leaves.r;
  vec3 night=vec3(1.,1.015,1.05)+vec3(.11,.11,.12)*pool-vec3(.34,.31,.255)*shade*pen;
  return mix(day,night,uDark);
}
float knifeMix(vec4 d){
  return uSun.w*smoothstep(.04,.23,d.g)*smoothstep(1.02,1.88,d.a);
}
float knifeHeight(vec2 uv,vec4 d){
  if(uSun.w<=0.)return 0.;
  return knifeMix(d)*(textureLod(uPaint,uv,0.).a-.16)*1.93;
}
vec3 knifeColour(vec2 uv,vec4 d,vec3 col){
  if(uSun.w<=0.)return col;
  return mix(col,textureLod(uPaint,uv,0.).rgb,.40*knifeMix(d));
}
vec3 catchLight(vec3 col,vec2 grad,float h,vec2 p){
  vec3 n=normalize(vec3(-grad,1.));
  vec3 toEye=normalize(vec3((uPtr.xy-p)*.74,165.));
  vec3 halfRay=normalize(uLamp+toEye);
  float edge=smoothstep(.02,.34,h);
  float near=exp(-dot(uPtr.xy-p,uPtr.xy-p)/18400.)*uPtr.z;
  float wet=pow(max(0.,dot(n,halfRay)),38.)*edge;
  return col+vec3(1.,.966,.84)*wet*(.038+.17*near+.16*uSun.z);
}
// Release and restore the original pixels with the same ordering used
// for the instances. A white stroke lands according to its calligraphy.
float onPaper(vec2 uv){
  float t=uFlight.x;
  float grain=hash12(floor(uv*uName.zw*.57));
  float leave=.017+.145*(.90*uv.x+.10*(1.-uv.y))+.031*grain;
  float arrive=.633+.15*uv.x+.035*uv.y+.025*grain;
  return 1.-smoothstep(leave,leave+.044,t)+smoothstep(arrive-.03,arrive+.022,t);
}
