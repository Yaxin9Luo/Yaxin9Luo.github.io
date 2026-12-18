export const fragment=`#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D paint,leaves,nearTree,midTree,farTree;
uniform bool legacy;
uniform int scene,mode;
uniform vec2 lamp;
uniform float altitude,softness,sizeLight,kelvin,ambient,exposure,clockTime;
const vec2 dim=vec2(960,510);
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float rect(vec2 p,vec2 r,float f){vec2 d=abs(p)-r;return 1.-smoothstep(-f,f,max(d.x,d.y));}
float heightAt(vec2 p){return texture(paint,p/dim).a*8.;}
float norm(float x){return exp(-x*x);}
vec3 daylight(float k){
 return k<5500.?mix(vec3(1.27,.69,.34),vec3(1.04,1.,.94),sat((k-2200.)/3300.)):
 mix(vec3(1.04,1.,.94),vec3(.72,.88,1.18),sat((k-5500.)/3900.));
}
float crinkle(vec2 p){
 return abs(noise(p*.19)-.5)+.36*noise(p*.61)+.13*noise(p*1.36);
}
// Approximate an extended sun with samples over its disk. Each layer
// projects a different penumbra and parallax onto raised surfaces.
float shade(sampler2D mask,vec2 at,float width){
 vec2 uv=(at+160.)/vec2(1280.,832.);
 float lod=max(.0,log2(width)-1.25);
 vec2 off=vec2(width,0.);
 float sum=textureLod(mask,uv,lod).r;
 for(int i=0;i<12;i++){
   off=rot(2.39996)*off;
   sum+=textureLod(mask,uv+off*sqrt((float(i)+.5)/12.)/vec2(1280.,832.),lod).r;
 }
 vec2 margin=min(uv,1.-uv)*vec2(1280.,832.);
 return sum/13.*smoothstep(0.,max(30.,width),min(margin.x,margin.y));
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,765.-gl_FragCoord.y)/1.5;
 float grain=hash(floor(p*1.5))-.5;
 vec4 oil=texture(paint,p/dim);
 vec3 base=oil.rgb;
 float h=oil.a*8.,wet=smoothstep(.09,.52,h);
 vec2 dx=vec2(.75,0),dy=dx.yx;
 vec2 slope=vec2(heightAt(p+dx)-heightAt(p-dx),heightAt(p+dy)-heightAt(p-dy));
 vec3 n=normalize(vec3(-slope*.86,1.));
 vec2 pos=lamp*dim;
 vec2 delta=pos-p;
 float dist=length(delta);
 bool local=scene>=5;
 vec2 ray=local?delta:pos-dim*.5;
 vec2 D=length(ray)<.01 ? vec2(0.,-1.) : normalize(ray);
 float el=radians(altitude);
 vec3 L=local?normalize(vec3(delta,40.+altitude*4.)):vec3(D*cos(el),sin(el));
 vec3 H=normalize(L+vec3(0,0,1));
 float spread=softness*.01;
 float radius=sizeLight*.01;
 float pen=1.+spread*27.;
 float beam=1.;
 vec3 sun=daylight(kelvin);
 vec3 sky=vec3(.83,.9,1.06)*ambient;
 // Work in display-referred pigment values, reserving headroom for glints.
 if(scene==0)sun*=.59;
 if(scene==1||scene==4)sun*=.70;
 if(scene==2)sun*=.78;
 if(scene==3)sun*=.81;
 if(scene==5)sun*=.69;
 if(scene==6)sun*=.81;
 vec2 q=p-(pos-vec2(220,80))*.53;
 bool garden=scene==4&&!legacy;
 if(garden){
   vec2 card=rot(.122)*(p-vec2(760,393));
   float z=h*.32+rect(card,vec2(124,70),.6)*(4.+19.*pow(sat((card.x+108.)/230.),4.));
   vec2 surface=p+D*z*min(2.,1./tan(el));
   vec2 shift=(pos-vec2(220,80))*vec2(.33,.45)+D*(39.-altitude)*1.3;
   float width=.43+spread*1.8;
   float nearMask=shade(nearTree,surface-shift*.49,4.8*width);
   float midMask=shade(midTree,surface-shift*.89,10.8*width);
   float farMask=shade(farTree,surface-shift*1.32,26.*width);
   float openSky=(1.-.94*nearMask)*(1.-.88*midMask)*(1.-.82*farMask);
   float pool=norm(length((q-vec2(475,223))*vec2(.84,1.15))/(290.+450.*radius));
   beam=pow(openSky,.94)*(.42+.67*pool);
   sky=ambient*vec3(1.02,1.12,1.29)*(1.05-.15*farMask+.055*pool);
   sky+=vec3(.019,.023,.006)*(midMask+nearMask);
   sun*=vec3(.82,.75,.63);
 }else if(scene==1||scene==3||scene==4){
   vec2 win=vec2(q.x-.46*q.y,q.y+.13*q.x);
   float frame=rect(win-vec2(325.,300.),vec2(363.,277.)*(.5+radius),pen);
   frame*=1.-rect(win-vec2(192,300),vec2(12,800),pen);
   frame*=1.-rect(win-vec2(375,183),vec2(900,9),pen);
   beam=.035+.965*frame*(1.04-.16*p.y/510.);
   if(scene==4){
     vec2 wind=vec2(12.*sin(clockTime+q.y*.019),7.*cos(clockTime*.81+q.x*.018));
     vec2 uv=(q+wind)/dim;
     vec2 blur=vec2(.011,.018)*spread;
     float mask=texture(leaves,uv).r*.4;
     mask+=.15*(texture(leaves,uv+blur).r+texture(leaves,uv-blur).r+
        texture(leaves,uv+vec2(blur.x,-blur.y)).r+texture(leaves,uv+vec2(-blur.x,blur.y)).r);
     beam*=.09+.91*mask;
   }
 }else if(scene==5){
   beam=1.35*norm(dist/(85.+radius*405.))*(1.-smoothstep(.74-spread*.48,1.,dist/(175.+radius*480.)));
 }else if(scene==6){
   beam=1.08*norm(length(delta*vec2(.82,1.19))/(190.+radius*390.));
 }else if(scene==7){
   float band=p.y-pos.y-67.*sin((p.x-pos.x)/144.+clockTime*.45);
   beam=1.6*norm(band/(29.+radius*115.))+.65*norm(dist/150.);
   sun*=.9+.67*cos(vec3(.2,2.,4.3)+p.x*.009+clockTime);
 }else if(scene==0)beam=1.1-.31*dist/(550.+radius*480.);
 else if(scene==2)beam=.92+.12*radius;
 float gloss=.035+.26*wet,shine=42.,occlusion=1.;
 float cavity=1.;
 // Height-field horizon samples along the projected light ray.
 if(wet>.0){
   float block=0.;
   for(int i=1;i<=8;i++){
     float t=float(i)*1.17;
     block=max(block,heightAt(p+D*t)-h-t*L.z/max(.1,length(L.xy)));
   }
   occlusion=1.-.66*smoothstep(0.,1.5+spread*4.,block);
   cavity=clamp(1.+.105*(h-.25*(heightAt(p+dx*3.)+heightAt(p-dx*3.)+heightAt(p+dy*3.)+heightAt(p-dy*3.))),.72,1.1);
 }
 // Lifted paper, tape and a steel pin.
 vec2 paper=rot(.122)*(p-vec2(760,393));
 float curl=pow(sat((paper.x+108.)/230.),4.);
 float page=rect(paper,vec2(124,70),.68);
 float raised=4.+19.*curl;
 vec2 offset=rot(.122)*D*raised*min(3.,.64/L.z);
 float shadow=rect(paper+offset,vec2(124,70),1.+raised*(.23+spread));
 occlusion*=1.-.75*shadow;
 cavity*=1.-.20*rect(paper,vec2(127,73),6.);
 if(page>.0){
   base=mix(base,vec3(1.,.975,.907)+grain*.04,page);
   n=normalize(vec3(-.36*curl,.06*curl,1.));gloss=.018;occlusion=1.;cavity=1.;
   if(local)sky+=vec3(.18,.17,.16);
 }
 vec2 tape=rot(.255)*(paper-vec2(5,-69));
 if(rect(tape,vec2(49.+grain*2.,12.),.5)>.5){
   base=mix(base,vec3(.85,.77,.55),.43);gloss=.53;shine=62.;
   n=normalize(vec3(.16*sin(tape.x*.34)+.1*grain,.14,1.));occlusion=1.;
 }
 vec2 pin=paper-vec2(-104,-50);
 occlusion*=1.-.78*sat((9.-length(pin+D*7.))/(2.+spread*5.));
 if(length(pin)<6.7){
   n=normalize(vec3(rot(-.122)*pin,sqrt(max(.0,45.-dot(pin,pin)))));
   base=vec3(.37,.40,.42)+.26*n.y;gloss=2.5;shine=14.;occlusion=1.;
 }
 // Torn gold leaf: creased facets carry a coloured reflection.
 vec2 f=rot(-.31)*(p-vec2(175,412));
 float tear=noise(f/8.)*6.+noise(f/2.)*4.;
 float foil=rect(f,vec2(39,25)-tear,1.)+rect(f-vec2(49,-18),vec2(12,11)-tear*.65,1.);
 if(foil>.5){
   vec2 g=vec2(crinkle(f+dx)-crinkle(f-dx),crinkle(f+dy)-crinkle(f-dy));
   n=normalize(vec3(g*1.8+vec2(.23*sin(f.y*.3),.22*cos(f.x*.28)),1.));
   base=vec3(.73,.46,.12)*(.74+.45*noise(f*.28));gloss=1.14;shine=16.;
 }
 // Glass ball with compressed background, a reflected window and a caustic.
 vec2 ball=p-vec2(786,125);
 float r=length(ball)/55.;
 vec2 ballRay=pos-vec2(786,125);
 vec2 ballD=local&&length(ballRay)>.01?normalize(ballRay):D;
 vec2 b=ball+ballD*55.*min(1.9,.72/L.z);
 float along=dot(b,ballD),across=dot(b,vec2(-ballD.y,ballD.x));
 float bs=length(vec2(along*.69,across))/55.;

 occlusion*=1.-.55*(1.-smoothstep(.62,1.07+spread*.45,bs));
 float caustic=norm((bs-.61)*7.)*norm(across/23.)*step(along,0.)*(1.-.64*spread);
 cavity*=.76+.24*smoothstep(.9,1.14,r);
 vec3 tint=foil>.5?vec3(1.,.78,.29):vec3(1.);
 float lambert=clamp(1.+(.8-.38*spread)*(dot(n,L)-L.z)/max(.32,L.z),.08,1.55);
 float spec=gloss*pow(sat(dot(n,H)),shine/(1.+spread*2.+radius));
 vec3 indirect=base*sky*cavity;
 vec3 direct=sun*beam*(base*lambert*occlusion+caustic*.68);
 vec3 reflection=sun*beam*tint*spec*occlusion;
 if(r<1.){
   vec3 N=vec3(ball/55.,sqrt(1.-r*r));
   vec2 uv=(p+ball*(-2.02-1.4*r*r))/dim;
   vec3 through=texture(paint,uv).rgb*vec3(.88,.96,1.);
   float rim=pow(r,6.);
   vec2 w=rot(-atan(ballD.y,ballD.x))*N.xy;
   float window=rect(w-vec2(.58,.0),vec2(.18,.33),.028);
   window*=smoothstep(.012,.032,abs(w.y))*smoothstep(.016,.032,abs(w.x-.58));
   if(garden){
     vec2 mirror=(vec2(640,416)+N.xy*vec2(-470,330))/vec2(1280,832);
     float twigs=textureLod(midTree,mirror,2.).r;
     window*=1.-.73*twigs;
     through*=1.-.23*twigs;
   }
   if(local)window=norm(length(w-vec2(.52,-.04))*8.);
   float glint=pow(sat(dot(N,H)),145.);
   indirect=through*sky*(.83-.5*rim)+sky*.38*rim;
   direct=through*sun*beam*(.74-.61*rim+.45*norm((r-.76)*8.)*sat(-w.x));
   float arc=norm((r-.86)*16.)*sat(-w.x)*sat(1.-abs(w.y));
   float ring=pow(r,34.)*(.45+.35*sin(atan(w.y,w.x)*4.));
   reflection=(window*.91+glint*1.7+ring+.87*arc)*(sun*beam+sky*.78);
   indirect+=vec3(.042,.073,.103)*N.z*sky;
   occlusion=1.;
 }
 vec3 rgb=indirect+direct+reflection;
 if(mode==1)rgb=direct;
 if(mode==2)rgb=indirect;
 if(mode==3)rgb=reflection;
 if(mode==4)rgb=vec3(occlusion*beam*cavity);
 rgb*=exposure;
 rgb=min(rgb,vec3(.87))+.13*(1.-exp(-max(rgb-.87,vec3(0.))/.13));
 outColor=vec4(rgb+grain*.017,1.);
}`;
