// Project lighting, tools and the swallow into the shared homepage scene.
// Layout, input dispatch and canvas uploads stay with the board.
import {readFileSync} from 'node:fs';
import {plate} from './pigment.mjs';

export function extendFlight(source,{shared=false}={}){
  const read=name=>readFileSync(new URL(name,import.meta.url),'utf8').trim();
  function replace(anchor,sub){
    if(source.split(anchor).length!==2)throw Error('Flight hook changed: '+anchor.slice(0,96));
    source=source.replace(anchor,()=>sub);
  }
  const after=(anchor,add)=>replace(anchor,anchor+'\n    '+add);
  const before=(anchor,add)=>replace(anchor,add+'\n    '+anchor);
  // Both the visible palette and the wet layer use the same bristle
  // coverage, material recipes and seeded noise. Stop just before lighting.
  const stamp=source.slice(source.indexOf('vec4 pressDabC('),source.indexOf('vec2 sl = vec2(dFdx(h), dFdy(h)) * (3. + wet);'));
  if(!stamp.includes('h *= 1. + .35 * wet;'))throw Error('Palette hook changed.');
  const palette='uniform sampler2D uNoise;\n'+
    'vec4 tn(vec2 p){return texture(uNoise,(p+.5)/256.); }\n'+
    stamp+'return vec4(min(ink*mix(1.36,1.,body),1.),max(0.,h)*cover); }\n';
  after('loadBaked(app); study.reset();','flight.init(app,SHEET_VS,PAINT_GLSL+'+JSON.stringify(palette)+');');
  after("showHint('layers');",'flight.enter();');
  after("if (quiet()) { setTimeout(burst, 1500); return; }", 'if(flight.tool(el,run,period)){setTimeout(burst,period*1000);return;}');
  replace('const A = NAMEPAINT.strokes(PaintSim, lay.slots, scale),','const A = flight.marks(lay.slots,scale),');
  replace('const N = NAMEPAINT.paint(PaintSim, lang, lay.nameSize, scale),',
    'const N = flight.autograph(lang,lay.nameSize,scale),');
  replace('(!paintJob.key || performance.now() - lay.changedAt > 220)',
    'flight.ready(app,langNow(),lay,paintJob)');
  before('const T = paintJob.tex;', 'flight.print(app,lay,N,lang,paintJob);');
  before('paintJob.ms = performance.now() - t0;', 'flight.printed(app,paintJob);');
  before("const on = els.map.querySelector('.mapbox .node.on');",'flight.hit(app,pose,mapSite,!!current);');
  after('const studyKey=study.step(app,pose,lay,mapSite?.map,ray&&spin(...ray),on,STILL,!!current);',
    'const flightKey=flight.step(app,pose,lay,paintJob,paint,study.active,!!current,project,toSheet,noiseTex);');
  replace('const key = [studyKey,','const key = [flightKey, studyKey,');
  before('g.clip = clip;\n    if (e > 0)', 'if(clip)flight.extend(clip);');
  before('g.draw(sheetProgram, null,','flight.sheet(i,uniforms);');
  after('g.draw(sheetProgram, null, { vao: quad.vao, mode: gl.TRIANGLE_STRIP, count: 4 }, uniforms, { blend: true });',
    '  if(i===1)flight.overlay(uniforms);');
  before('if (lifted > .003) {','flight.above();');
  before('g.clip = null;\n    if (clip) return;', 'if(!clip)flight.finishFrame();');
  before('pressBar(app, event);', 'if(flight.handling(event))return;');
  after('bakedVer++;','if(item.slot==="ground")flight.artwork(name,c);');
  replace('if (L > 1.2 && L < 70 && !current', 'if (L > 1.2 && L < 70 && flight.canNudge(lay,paint.hover,here) && !current');
  replace('base = over(pressDabC(p, at, 8.2 + 2.4 * hash11(float(i) + 2.), pc, float(i) * 3.1 + 1.4, 0.), base);',
    'float nearWell=uSun.w*uPtr.z*(1.-smoothstep(7.,22.,length(at-uPtr.xy)));\n'+
    '      base=over(pressDabC(p,at,(8.2+2.4*hash11(float(i)+2.))*(1.+.21*nearWell),pc,float(i)*3.1+1.4,.43*nearWell),base);');
  before('ground = mix(ground, mix(vec3(.29, .31, .40)', 'guide*=1.-uSun.z;');
  before('float shadowOf(sampler2D s,',read('light.glsl'));
  before('float written(float when)',read('ripple.glsl'));
  before('vec4 mountains(vec2 p, float px) {',read('nocturne.glsl'));
  before('// the paint: lit as impasto by the board', 'ground=landscape(p,ground);dots*=uDark>.5?.29:.38;');
  before('float contact = (.6 * smoothstep(.03, .45, near)',`
    if(uDark>.5 && cover>.0){
      vec2 v=(p-uBloom.xy)/max(1.,uBloom.z);
      float flower=1.-smoothstep(.92,1.08,length(v));
      float ivory=dot(paintC,vec3(.34,.51,.15));
      vec3 petals=mix(vec3(.08,.07,.27),vec3(.48,.53,.93),smoothstep(.08,.59,ivory));
      petals+=vec3(.61,.52,.31)*smoothstep(.51,1.05,ivory);
      float pollen=smoothstep(.04,.26,paintC.r-paintC.b);
      petals=mix(petals,vec3(1.,.69,.21)*(.56+ivory),pollen);
      float silver=clamp(.82-.27*v.y-.23*v.x+.34*nearPtr,.52,1.34);
      paintC=mix(paintC,petals*silver,flower);
      float stem=step(uBakedBox[1].y,p.y)*smoothstep(.01,.14,paintC.g-paintC.r);
      paintC=mix(paintC,paintC*vec3(.56,.92,1.34),stem);
    }`);
  before('paint = over(strokeLayer(p), over(mountains(p, aa), washes));',`
    if(uDark>.5){
      vec2 a=(p-uMapBox.xy)/uMapBox.zw;
      float air=smoothstep(.12,.39,a.y)*(1.-smoothstep(.58,.95,a.y));
      washes.rgb+=air*(vec3(.023,.045,.085)+stardust(p,uFlight.z,45.)*.65);
    }`);
  replace('vec2 geo = vPos;', 'vec2 geo = refractPaper(vPos);');
  // A bead of light follows the real arc length of the publication curve.
  before('return vec4(col, 1.) * cover;\n}\n\nvoid main() {',`
    if(uDark>.5){
      float d=fract(uFlight.z*.089)-t;
      float glow=smoothstep(-.004,.001,d)*(1.-smoothstep(.001,.085,d));
      col=mix(col,vec3(1.,.88,.60),glow*.89);
    }`);
  before('float written(float when)',read('inscription.glsl')+'\n'+read('tools.glsl'));
  // Dry pigment goes below the real letters and map labels. Wet pigment is
  // immediately beneath the two moving instruments on the annotation sheet.
  after('vec4 base = vec4(ground, 1.);',`
    if(uImprint.x>0.||uImprint.w<1.&&uImprint.y>0.){
      vec4 oil=dryInk(geo)*onSheet;
      if(oil.a>.001){
        float ink=smoothstep(.014,.12,textureLod(uS0,p/uView,1.).a);
        float nearText=max(ink,.72*quiet);
        base=over(oil*mix(.91,.15,nearText),base);
      }
    }`);
  before('if (uCard.z > 1.) paint *=',`
    if(uImprint.x>0.||uImprint.w<1.&&uImprint.y>0.){
      float inMap=1.-smoothstep(-1.,1.,sdRound(p,uWin,12.));
      paint=over(dryInk(geo)*(.49*inMap),paint);
    }`);
  replace('c = tex;\n  }\n  // a sheet', 'c = uSun.w>0. ? annotations(p,tex) : tex;\n    if(uImprint.w>0.&&uImprint.y>0.)c=over(c,freshInk(stagePx())*uImprint.w);\n  }\n  // a sheet');
  replace('paint.rgb *= 1. + nearPtr * (.16 + .5 * smoothstep(.62, 1., max(paint.r, max(paint.g, paint.b))));',
    'paint.rgb *= 1. + nearPtr * mix(.16 + .5 * smoothstep(.62, 1., max(paint.r, max(paint.g, paint.b))),.092,uSun.w);');
  replace('vec2 nuv = (p - uName.xy) / uName.zw;', 'vec2 nuv = (p - uTextMask.xy) / uTextMask.zw;');
  after('o = over(line, c);','if(uSun.w>0.)o.rgb*=sunlight(geo);');
  replace('return mix(d.g, d.r, written(d.a));',
    'return mix(d.g, d.r, written(d.a)) + knifeHeight(uv,d);');
  after('vec4 c = mix(texture(uNameG, uv), texture(uNameC, uv), on);',
    'c.rgb = knifeColour(uv,d,c.rgb);');
  replace('float here = mix(d.g, d.r, on);','float here = mix(d.g, d.r, on) + knifeHeight(uv,d);');
  before('return vec4(col, 1.) * c.a;\n}\n// one of the small PaintSim strokes',
    'if(uSun.w>0.)col=catchLight(col,vec2(hx,hy),here,p);\n  if(uFlight.x>=0.) c.a*=onPaper(uv);');
  if(shared)return "import {makeFlight} from '../board-flight/flight.js';\n"+
    "import {imprint} from '../board-moments/plate.js';\nconst flight=makeFlight(await imprint());\n"+source;
  return "import {makeFlight} from '../board-flight/flight.js';\nconst flight=makeFlight("+
    JSON.stringify(plate())+");\n"+source;
}
