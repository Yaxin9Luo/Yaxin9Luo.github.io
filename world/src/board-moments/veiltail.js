import {T,PI,sin,ease,random,colors,point} from './draw.js';

// Dorsal view. Measure from the lips towards the tail, in hundredths of a
// body length. The trunk leads the turn. The two veils follow it with a lag.
const blue=['#07194a','#0d377e','#145cd4','#27b9d4','#b4f3f2','#f3f4d1'];
const red=['#7c231e','#bf3a18','#f76a20','#ffac37','#ffe390','#fffbe4'];
const pearl=['#243674','#397ad0','#77dffa','#bcf9ff','#f5fbff','#fff4c9'];
const amber=['#79304a','#bc5432','#ff9c43','#ffe18a','#ffedba','#fffbe4'];
export function veiltail(c,phase,bend,warm,dark=false){
  const [deep,ink,paint,light,glaze,cream]=dark?(warm?amber:pearl):(warm?red:blue);
  const rand=random(warm?413:264);
  const curl=sin(phase),flutter=sin(phase-1.7);
  const spine=x=>{
    const a=x/100;
    return a*a*(bend*36+17*sin(phase-5.6*a));
  };
  function line(color,width,draw){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();draw();c.stroke();
  }
  // Each fin is a sheaf of translucent rays with unequal free ends.
  function fin(side,tail){
    const s=side;
    const beat=sin(phase*(tail?1:1.35)+side*.6);
    const x0=tail?43:16,y0=spine(x0)+s*(tail?1.1:6);
    const reach=tail?48+4*beat+3*s:15.5+2*beat;
    const flare=tail?16+5*flutter*s:12+3*beat;
    function ray(t){
      const u=tail?t:t*.85;
      const l=tail?reach*(.58+.48*sin(1.99*u)+.039*sin(14*u+side))+.9*sin(55*t):reach*(.31+.8*sin(2.71*u));
      const x=x0+l;
      const y=spine(x)+(tail?s*(-2+flare*t*t)+3*sin(phase-2*t)+s*3.4*sin(t*4):s*(7+flare*t));
      return [x0+l*.23,y0+s*(tail?3*t:6*t)+spine(x0+l*.23)-spine(x0),
        x0+l*.62,spine(x0+l*.62)+s*(tail?1+24*t+4*beat:9+15*t),x,y];
    }
    const [a,b,d,e,x,y]=ray(1),inner=ray(0);
    const g=colors(c.createLinearGradient(x0,y0,x,y),ink+'ee',[.36,paint+'cb'],[.76,light+'7e'],glaze+'24');
    c.fillStyle=g;c.beginPath();c.moveTo(x0,y0);c.bezierCurveTo(a,b,d,e,x,y);
    for(let j=18;j>=0;j--){
      const r=ray(j/19);c.lineTo(r[4],r[5]);
    }
    c.bezierCurveTo(inner[2],inner[3],inner[0],inner[1],x0,y0);c.fill();
    const n=tail?22:10;
    for(let j=0;j<=n;j++){
      const r=ray(j/n);
      const tint=[ink+'55',paint+'99',light+'ce',glaze+'bf',cream+'78'][j%5];
      line(j===n?ink+'b8':tint,.25+.63*rand(),()=>{
        c.moveTo(x0,y0+(rand()-.5)*2);c.bezierCurveTo(...r);
      });
    }
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  for(const s of [-1,1]){fin(s,false);fin(s,true)}
  // Taper the peduncle into the rays. All scale markings follow the spine.
  const width=x=>10.7*Math.pow(Math.max(0,sin(PI*(x+.3)/54)),.51)*(1.4-.023*x)+2.4*ease(37,51,x);
  function trunk(){
    c.beginPath();
    for(const s of [-1,1])for(let j=0;j<=54;j++){
      const x=s<0?j:54-j;
      c.lineTo(x,spine(x)+s*width(x));
    }
    c.closePath();
  }
  trunk();c.fillStyle=colors(c.createLinearGradient(0,0,52,0),deep,paint,ink,paint);c.fill();
  c.save();c.clip();
  c.fillStyle=colors(c.createLinearGradient(0,-11,0,10),deep+'bb',light+'bb',paint+'22',deep+'ec');
  c.fillRect(-1,-32,60,64);
  for(let i=0;i<14;i++){
    const x=3+rand()*44,dy=(rand()-.5)*16;
    c.fillStyle=[glaze+'84',deep+'86',light+'d9',cream+'da'][i%4];
    c.beginPath();c.ellipse(x,spine(x)+dy,1.7+4.1*rand(),.8+rand()*2.1,.4*curl,0,T);c.fill();
  }
  for(let i=0;i<9;i++)for(let j=-3;j<=3;j++){
    const x=15+i*3.52,y=spine(x)+j*2.78+(i%2)*1.4;
    line(rand()>.46?glaze+'aa':deep+'84',.31+.56*rand(),()=>{
      c.moveTo(x,y-1.47);c.quadraticCurveTo(x+2.9,y,x,y+1.55);
    });
  }
  for(let i=0;i<57;i++){
    const x=3+rand()*47,y=spine(x)+width(x)*(rand()*2-1);
    point(c,x,y,.18+rand()*.75,i%4?cream+'b4':'#ffb438');
  }
  line(cream+'c7',1.16,()=>{
    c.moveTo(4,-3);c.bezierCurveTo(16,-9,23,-3,42,spine(42)-1.9);
  });
  c.restore();
  trunk();c.strokeStyle=deep+'bf';c.lineWidth=.61;c.stroke();
  for(const s of [-1,1]){
    line(glaze+'df',.93,()=>{
      c.moveTo(12,spine(12)+s*9.8);c.quadraticCurveTo(19,s*5.2,14,s*3.4);
    });
    point(c,6.7,s*7.65,2.14,deep);point(c,6.65,s*7.74,1.36,'#eab260');
    point(c,6,s*7.8,.99,'#08203e');point(c,5.72,s*7.45,.46,'#fff7de');
  }
  // Fine dorsal ridge, with dry flecks catching the same light as the page.
  line(ink+'ed',2.3,()=>{
    c.moveTo(18,spine(18));c.quadraticCurveTo(35,spine(35)+2*curl,51,spine(51));
  });
  line(cream,.65,()=>{
    c.moveTo(19,spine(19)-.56);c.quadraticCurveTo(32,spine(32)+curl,43,spine(43)-.9);
  });
  c.restore();
}

// Small silver fry, viewed edge-on as they roll into a turn.
export function fry(c,beat,warm){
  const d=2.6*sin(beat);
  c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-3,-3.8,4,d*.37-.48);
  c.lineTo(8,d-2.1);c.lineTo(6.4,d);c.lineTo(8,d+2);
  c.lineTo(4,d*.37+.6);c.quadraticCurveTo(-4,3.34,-7,0);
  c.fillStyle=warm?'#e26428':'#0c4d93';c.fill();
  c.strokeStyle=warm?'#ffd589':'#80e0e9';c.lineWidth=.8;c.beginPath();
  c.moveTo(-5,-.43);c.quadraticCurveTo(-2,-1.6,3,d*.25);c.stroke();
}
