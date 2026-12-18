// A few grains leave the top edge as the pointer arrives. These strokes
// start and finish exactly on the brush ridge sampled on the CPU.
in vec2 aCorner;
in vec4 aOrigin;
uniform float uBeat;
uniform mat3 uRot;
uniform vec4 uPose;
uniform float uEye;
out vec2 vWing;
out vec4 vInk;
out float vBeat,vWingWidth;
void main(){
  float id=float(gl_InstanceID);
  vec2 variation=hash22(vec2(id,3.61));
  float t=clamp((uBeat-.024*id)/(.69+.10*variation.y),0.,1.);
  float arc=sin(3.141593*t);
  float z=aOrigin.z;
  vec2 at=aOrigin.xy;
  at.x+=aOrigin.w*(.31+.88*z)*57.*arc+8.*sin(6.283*t);
  at.y-=min(at.y-63.,28.+z*39.)*arc;
  float tilt=aOrigin.w*(t-.5)*1.31;
  float raise=smoothstep(0.,.23,t)*(1.-smoothstep(.72,1.,t));
  vBeat=sin(31.*t+variation.y*6.2);
  vWing=aCorner;
  float width=2.1+raise*(3.75+7.2*z);
  vWingWidth=width;
  at+=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*aCorner*width;
  vec3 w=uPose.y*(uRot*vec3(at-uView*.5,uPose.x+arc*18.))+vec3(uPose.zw,0.);
  float q=(uEye-w.z)/uEye;
  vec4 c=toClip((uView*.5+w.xy/q)*uK);
  gl_Position=vec4(c.xy*q,0.,q);
  vec3 blue=mix(vec3(.062,.156,.49),vec3(.20,.38,.92),variation.x);
  vInk=vec4(mix(blue,vec3(.72,.854,1.),uDark*.72),smoothstep(0.,.36,arc));
}
