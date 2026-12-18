// One surface wave across all four live HTML sheets. Displace the lookup,
// not the geometry or hit targets. Its derivative also bends the impasto.
uniform vec4 uRipple; // centre in CSS pixels, radius of the crest, amplitude
vec2 refractPaper(vec2 p){
  if(uRipple.w<=.001)return p;
  vec2 delta=stagePx()-uRipple.xy;
  float r=length(delta*vec2(1.,1./.76));
  if(r>202.)return p;
  float d=r-uRipple.z;
  float crest=uRipple.z>0.?sin(d*.19)*exp(-d*d*.002):0.;
  float lens=1.-smoothstep(0.,135.,r);
  return p-delta*(.28*lens+7.*crest/max(r,8.))*uRipple.w*(1.-smoothstep(168.,201.,r));
}
