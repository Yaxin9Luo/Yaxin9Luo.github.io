uniform vec4 uBrush,uPencil; // rest and live nib positions, in sheet coordinates
uniform vec4 uDab,uRing;     // placement, progress and remaining paint
uniform vec4 uGrip;          // tilt, label alpha, lift and pencil angle
uniform vec4 uWorking;

bool toolArea(vec2 d,bool brush){
  return brush?(d.x> -9.&&d.x<91.&&d.y> -181.&&d.y<13.):
    (d.x> -6.&&d.x<max(100.,162.*uWorking.z+11.)&&d.y> -10.&&d.y<71.);
}
vec4 utensil(vec2 p,vec4 tool,float angle,bool brush){
  vec2 d=p-tool.zw;
  mat2 back=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
  vec2 q=back*d;
  vec4 c=vec4(0.);
  if(toolArea(q,brush)){
    c=textureLod(uTex,(tool.xy+q)/uView,0.);
    if(brush){
      if(q.x>=24.&&q.y> -43.&&q.y< -25.)c*=uGrip.y;
    }else{
      if(q.x>60.*uWorking.z&&q.y<10.)c*=1.-uWorking.w;
    }
  }
  if(brush&&uGrip.z>0.){
    // The soft contact shadow follows the ferrule as it rises and turns.
    vec2 a=back*(d+uLamp.xy*uGrip.z*1.25);
    float t=clamp(dot(a,vec2(.3746,-.9272)),4.,181.);
    float dist=length(a-vec2(.3746,-.9272)*t);
    float shade=exp(-dist*dist/(47.+uGrip.z*7.))*.14*smoothstep(0.,4.,uGrip.z);
    c=over(c,vec4(.08,.086,.19,1.)*shade);
  }
  return c;
}
vec4 annotations(vec2 p,vec4 tex){
  if(uWorking.x>.5&&toolArea(p-uBrush.xy,true))tex=vec4(0.);
  if(uWorking.y>.5&&toolArea(p-uPencil.xy,false))tex=vec4(0.);
  vec4 mark=vec4(0.);
  vec2 q=p-uDab.xy;
  if(uDab.w>0.&&uDab.z>.001&&q.x> -8.&&q.x<83.&&abs(q.y)<18.){
    float t=clamp(q.x/74.,0.,1.);
    float x=(54.+12.*uDab.z+8.*uDab.z*uDab.z)*uDab.z;
    float v=t*(1.24-.24*t),s=1.-v;
    float y=-27.*v*s*s+15.*v*v*s-7.*v*v*v;
    vec2 loc=vec2(.12+.68*t,.48+(q.y-y)*.057);
    vec4 oil=textureLod(uPaint,loc,0.);
    float d=length(vec2(q.x-clamp(q.x,0.,x),q.y-y));
    float opacity=1.-smoothstep(4.,5.85,d+.51*hash12(floor(q))-.67*oil.a);
    float bristle=textureLod(uPaint,loc+vec2(0.,.039),0.).a-oil.a;
    vec3 pigment=mix(vec3(.063,.115,.52),oil.rgb,.59)+clamp(bristle,-.2,.3);
    mark=vec4(pigment,1.)*(uDab.w*opacity);
  }
  vec2 ring=p-uRing.xy;
  if(uRing.w>0.&&uRing.z>.001&&dot(ring,ring)<440.){
    vec2 point=ring/vec2(14.9,12.1);
    float a=mod(atan(point.y,point.x)+6.28318,6.28318);
    float t=smoothstep(a-.036,a+.055,uRing.z*6.67);
    float r=length(ring-vec2(14.9*cos(a),12.1*sin(a)+.9*cos(a*2.)));
    float rim=1.-smoothstep(.34,1.54,r);
    mark=vec4(.95,.32,.083,1.)*(rim*t*uRing.w*(.82+.18*hash12(floor(p))));
  }
  tex=over(tex,mark);
  if(uWorking.y>.5)tex=over(utensil(p,uPencil,uGrip.w,false),tex);
  if(uWorking.x>.5)tex=over(utensil(p,uBrush,uGrip.x,true),tex);
  return tex;
}
