// Spline lofts for the body, throat, flukes and pectorals share a spine.
// The camera and the undulation are uniforms. No texture readbacks.
import {sin,cos,T,PI,pow,exp,ease,mix,clamp,random} from './draw.js';

export function cetacean(surface){
 const gl=surface.getContext('webgl2',{alpha:true,depth:true,antialias:true,failIfMajorPerformanceCaveat:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 const info=gl.getExtension('WEBGL_debug_renderer_info');
 if(info&&/SwiftShader|llvmpipe|Software Rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))){
   gl.getExtension('WEBGL_lose_context')?.loseContext();return null;
 }
 const verts=[],faces=[];
 function grid(nx,ny,kind,fn){
  const first=verts.length/7;
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
   verts.push(...fn(i/nx,j/ny),kind);
   if(i&&j){const n=first+i*(ny+1)+j;faces.push(n-ny-2,n-1,n,n-ny-2,n,n-ny-1)}
  }
 }
 const form=[
  [0,11,0,0,0],[.004,12,7,12,25],[.018,11,18,29,49],
  [.055,11,24,56,78],[.115,8,39,88,107],[.181,8,57,115,122],
  [.247,6,79,131,133],[.32,3,102,140,141],[.398,3,114,138,141],
  [.48,3,115,125,129],[.57,1,105,102,108],[.67,-2,82,77,79],
  [.757,0,63,57,57],[.84,-4,45,41,35],[.93,-13,30,26,20],
  [.98,-18,21,19,22],[1,-21,16,13,26]
 ];
 function value(u,k){
  let i=0;while(i<form.length-2&&form[i+1][0]<u)i++;
  const a=form[Math.max(0,i-1)],b=form[i],c=form[i+1],d=form[Math.min(form.length-1,i+2)];
  const s=c[0]-b[0],t=clamp((u-b[0])/s),p=(c[k]-a[k])*s/(c[0]-a[0]),q=(d[k]-b[k])*s/(d[0]-b[0]);
  return mix(b[k],c[k],t*t*(3-2*t))+p*t*(1-t)**2-q*t*t*(1-t);
 }
 function section(u,a){
  const h=sin(a),w=cos(a),v=h*(h>0?value(u,2):value(u,3));
  const t=ease(.01,.08,u)*(1-ease(.18,.25,u));
  const line=-.16+.065*cos(17*u);
  const knob=1+.016*t*sin(234*u)*exp(-((h-line+.2)**2)*5);
  const z=w*value(u,4)*(1-.041*exp(-pow(15*(h-line),2))*t)*knob;
  return [534-u*1000,value(u,1)+v*knob,z,u,h,u];
 }
 grid(200,96,0,(u,v)=>section(u,v*T-PI));
 function ellipse(p,rx,ry,rz,kind){
  grid(kind===6?5:14,kind===6?8:20,kind,(u,v)=>{const a=(u-.5)*PI,b=T*v;
   return [p[0]+rx*cos(a)*sin(b),p[1]+ry*sin(a),p[2]+rz*cos(a)*cos(b),u,v,p[5]]})
 }
 for(const side of [1,-1]){
  const eye=section(.235,-.222);
  eye[2]*=side;
  ellipse(eye,14,8,4,3);
  eye[2]+=3.6*side;ellipse(eye,7,5.4,3.7,4);
  eye[0]+=1.1;eye[1]+=1.8;eye[2]+=3.42*side;ellipse(eye,1.9,1.5,1.4,5);
  for(let row=0;row<3;row++)for(let j=0;j<11-row*2;j++){
    const u=.012+j*.0155+.004*row;
    const p=section(u,row===0?-.255:row===1?.07+.13*sin(j/2):1.12+.12*sin(j*2));p[2]*=side;
    const r=3.5+1.6*cos(j*4+row);ellipse(p,r*1.24,r,r*.87,6)
  }
  // Pectoral fins have a thick, scalloped leading edge and a flexible wrist.
  grid(91,22,2*side,(s,a)=>{
   const d=a*T,k=sin(d),e=cos(d),span=pow(Math.max(.0001,sin(PI*(.09+.91*s))),.58);
   const scallop=pow(.5+.5*cos(51*s+.89*sin(s*19)),3)*12*span;
   const half=(81-34*s+13*cos(s*9))*span;
   const chord=half*k+(k>0?scallop*k**3:0);
   const x=260-(side>0?348:139)*s+14*sin(s*PI*1.45)+chord;
   const y=-54-(side>0?332:133)*s-37*sin(s*PI)+chord*(.24-.48*s);
   const z=side*(95+(side>0?226:262)*s+34*sin(s*PI)+.12*chord)+e*(27-19*s)*span;
   return [x,y,z,s,k,.278];
  });
  // Two separately tapered lobes, with a deep notch on the trailing edge.
  grid(75,18,1,(s,a)=>{
   const k=cos(a*T),h=sin(a*T),f=.055+.945*s;
   const x=-452-142*s-44*s*s+12*sin(s*PI);
   const w=70*pow(sin(PI*f),.73)*(1.06-.19*s)+22*(1-s)**4;
   const y=-18+20*s*s+15*h*(1-s*.88)+k*11*s*sin(s*PI);
   return [x+k*w,y,side*(193*s+3*sin(s*PI)),s,k,1];
  })
 }
 // Dorsal fin.
 grid(30,14,7,(s,a)=>{
  const w=(1-s)**.75;
  return [-135-69*s+7*sin(s*3)+73*cos(a*T)*w,56+61*s,15*sin(a*T)*w,s,cos(a*T),.69+.05*s];
 });
 const vs=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 P;
 layout(location=1) in vec3 attr;
 layout(location=2) in float kind;
 uniform vec4 motion;
 out vec3 local,world;
 out vec2 param;
 flat out float tag;
 mat2 R(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  float t=motion.x;
  vec3 p=P;
  float u=attr.z;
  float tail=smoothstep(.45,1.06,u);
  float h=sin(t*1.3-3.1*u+.9);
  float ph=(t*1.3-3.1+.9);
  if(kind==1.){
   p.y+=.25*(p.x+466.)*cos(ph+.5)+attr.x*attr.x*(18.*sin(ph-.62));
   p.z*=.96+.04*cos(ph);
  }
  if(abs(kind)==2.){
   float b=attr.x*attr.x;
   float wing=sin(.94*t-.92*attr.x+.36*kind);
   p.y+=b*(wing*26.+14.);
   p.z+=b*wing*31.;
   p.x+=b*(26.*cos(t*.94+.43*kind)-11.);
  }
  float roll=-.29-.09*cos(t*.74)+tail*(-.54+.25*cos(ph));
  p.yz=R(roll)*p.yz;
  p.y+=tail*(129.+87.*h);
  p.z+=tail*(35.+54.*sin(t*.79-2.1*u));
  p.x+=tail*(33.+16.*h);
  p.xz=R(.285+.095*sin(t*.36))*p.xz;
  p.xy=R(.142+.044*sin(t*.67)+.052*motion.z)*p.xy;
  world=p;local=P;param=attr.xy;tag=kind;
  float z=(2070.-p.z)/2070.;
  vec2 pos=p.xy*motion.w+z*vec2(-8.+motion.y*45.+sin(t*.52)*31.,-24.+19.*sin(t*.96-.21)+motion.z*21.);
  gl_Position=vec4(pos/vec2(720.,520.),-p.z/800.,z);
 }`;
 const fs=`#version 300 es
 precision highp float;
 in vec3 local,world;
 in vec2 param;
 flat in float tag;
 uniform sampler2D patina;
 uniform vec4 motion;
 out vec4 col;
 float n(vec2 p){return textureLod(patina,p/256.,0.).r;}
 float turb(vec2 p){return .52*n(p)+.26*n(p*2.1)+.15*n(p*4.43)+.07*n(p*9.22);}
 void main(){
  vec3 N=normalize(cross(dFdx(world),dFdy(world)));
  if(N.z<0.)N=-N;
  float u=param.x,v=param.y,t=motion.x;
  vec2 p=local.xy+local.z*vec2(.27,-.61);
  float small=n(p*.64);
  float fleck=n(p*.22+6.*small);
  float ink=turb(p*vec2(.022,.053));
  float rough=(small-.5)*.097+(ink-.5)*.25;
  float underside=0.;
  if(tag==0.){
    float trim=.39*smoothstep(.49,.73,u);
    underside=1.-smoothstep(-.51,-.31,v+trim+.15*(ink-.5)+.084*(fleck-.5));
  }
  if(abs(tag)==2.)underside=smoothstep(.21,.43,u+.08*ink)*smoothstep(-.78,-.19,v+.66*(ink-.47));
  if(tag==1.)underside=.16*smoothstep(.65,.95,abs(v));
  vec3 back=mix(vec3(.025,.068,.178),vec3(.13,.39,.56),smoothstep(.11,.99,ink+rough));
  vec3 belly=mix(vec3(.42,.61,.705),vec3(.92,.955,.87),ink);
  vec3 pigment=mix(back,belly,underside);
  float ripple=0.;
  if(tag==0.){
    float rib=acos(clamp(-v,-.999,.999))*46.+3.1*sin(u*5.)+3.2*u+3.*v+.34*n(p*.044);
    float throat=(1.-smoothstep(.51,.699,u))*(1.-smoothstep(-.39,-.22,v));
    float line=max(0.,.5+.5*cos(rib));
    pigment*=1.-.45*pow(line,3.)*throat;
    ripple=.17*throat*sin(rib);
    float lip=abs(v+.157-.065*cos(u*17.)+.035*smoothstep(.17,.23,u));
    pigment*=1.-.92*(1.-smoothstep(.014,.036,lip))*(1.-smoothstep(.20,.243,u));
    pigment+=vec3(.33,.32,.27)*(1.-smoothstep(.027,.063,lip))*(1.-smoothstep(.2,.232,u));
    float mask=length(vec2(6.5*(u-.235),v+.221));
    pigment*=1.-.53*(1.-smoothstep(.064,.19,mask));
  }
  if(tag==3.)pigment=vec3(.18,.12,.088);
  if(tag==4.)pigment=vec3(.015,.019,.032);
  if(tag==5.)pigment=vec3(1.);
  if(tag==6.)pigment=mix(back,belly,.26);
  // Irregular pale barnacle scars and small abrasions in the oil.
  float spots=smoothstep(.795,.96,n(p*.239+.53*ink))*(.32+.68*smoothstep(.42,.8,ink));
  if(tag<3.)pigment=mix(pigment,vec3(.84,.96,.92),.63*spots);
  N=normalize(N+vec3(.34*rough,rough+ripple,.13*rough));
  vec3 L=normalize(vec3(.34,.859,.29));
  float sun=clamp(dot(N,L),0.,1.);
  float fres=pow(1.-max(0.,N.z),2.);
  float relief=.28+.72*sun+.26*max(0.,N.z);
  vec3 rgb=pigment*(relief*vec3(.79,1.,1.06)+vec3(.012,.038,.094));
  rgb+=pigment*max(0.,-N.y)*vec3(.13,.19,.27);
  vec2 a=world.xz*.0076+world.y*vec2(.005,.012)+t*vec2(.13,-.073);
  vec2 b=a+vec2(n(a+2.+.17*t),n(a*1.3-.22*t));
  float caustic=1.-smoothstep(.0,.086,abs(turb(b*1.3)-.51));
  float rays=.38+.62*turb(vec2(world.x*.015-world.y*.009,.16*t));
  rgb+=vec3(.23,.614,.76)*sun*sun*rays*(.47+.75*caustic);
  rgb+=vec3(.55,.98,1.)*pow(max(0.,dot(N,normalize(vec3(.23,.82,.57)))),18.)*(.32+.67*ink);
  rgb+=fres*vec3(.25,.75,.88)*(.29+.97*sun);
  rgb+=.052*(n(gl_FragCoord.xy*.995)-.5);
  rgb=mix(rgb,vec3(.026,.304,.502),(1.-smoothstep(-380.,10.,world.z))*.64);
  col=vec4(rgb,1.);
 }`;
 const prog=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(prog,sh);
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
 const buf=(type,a)=>{const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,a,gl.STATIC_DRAW)};
 buf(gl.ARRAY_BUFFER,new Float32Array(verts));buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(faces));
 for(const [index,size,offset] of [[0,3,0],[1,3,12],[2,1,24]]){gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,size,gl.FLOAT,false,28,offset)}
 const tex=gl.createTexture(),rng=random(546);
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>rng()*256));
 const motion=gl.getUniformLocation(prog,'motion');
 return {draw(t,x,y,size){
  gl.viewport(0,0,surface.width,surface.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform4f(motion,t,x,y,size);
  gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_INT,0);
 },dispose(){gl.getExtension('WEBGL_lose_context')?.loseContext()}};

}
