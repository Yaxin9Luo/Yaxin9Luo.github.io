// The site and its single-file preview share these build-time shader hooks.
// Fail explicitly if a source hook changes.
import {readFileSync} from 'node:fs';
const glsl=name=>readFileSync(new URL(name,import.meta.url),'utf8').trim();

export function extendScene(source){
  function inject(anchor,substitution){
    if(source.split(anchor).length!==2)throw Error('Board hook changed: '+anchor.slice(0,80));
    source=source.replace(anchor,()=>substitution);
  }
  const mountains='vec4 mountains(vec2 p, float px) {';
  inject(mountains,[glsl('mountains.glsl'),glsl('note.glsl'),mountains].join('\n'));
  inject('if (uCard.z > 1.) paint *= smoothstep(-1., 1., sdRound(p, uCard, 14.));',
    'if (uCard.z > 1.) paint *= mix(smoothstep(-1., 1., sdRound(p, uCard, 14.)),1.,uLeaf.w);');
  const split='float lum = dot(tex.rgb, vec3(.3, .5, .2)) / max(tex.a, 1e-3);';
  inject(split,'if (uLeaf.w>0.) tex=beneathNote(p,tex);\n    '+split);
  const compose='c = over(wordPart, over(paint, cardPart));';
  inject(compose,compose+'\n    if (uLeaf.w>0.) c=openNote(p,aa,c);');
  const base='vec4(col, 1.) * (c.a * shown * lift * mix(.40, 1., veil) * (1. - .8 * halo))';
  inject('return '+base+';', 'if(uDark>.5) col=moonRock(col,uv,clamp(-3.*hx-1.4*hy,-1.,1.));\n    return cutPaper(p, px, '+base+', veil);');
  inject('loadBaked(app);','loadBaked(app); study.reset();');
  const origin='const on = els.map.querySelector(\'.mapbox .node.on\');';
  inject(origin,origin+'\n'+
    '    const ray=toSheet(app,2,ptr.sx,ptr.sy);\n'+
    '    const studyKey=study.step(app,pose,lay,mapSite?.map,ray&&spin(...ray),on,STILL,!!current);');
  inject('const key = [view.pw, view.ph','const key = [studyKey, view.pw, view.ph');
  inject('g.draw(sheetProgram, null,','if (i===2) Object.assign(uniforms, study.material());\n      g.draw(sheetProgram, null,');
  const init='panelProgram = g.mesh(PANEL_VS, PANEL_FS, \'panel\');';
  inject(init,init+' paper.init();');
  const pos='vec2 d = vL - uSize * .5;';
  inject(pos,pos+'\n'+glsl('panel.glsl'));
  const vs='const PANEL_VS = ' + '`';
  inject(vs,vs+'\nuniform vec4 uBend;\nout float vAngle;');
  const fs='const PANEL_FS = ' + '`';
  inject(fs,fs+'\nin float vAngle;');
  const z='vec3(p - uView * .5, uPose.x)';
  inject(z,'vec3(p - uView * .5, uPose.x + liftZ)');
  const shadow='vec4 c = vec4(vec3(.04, .05, .15) * sh, sh)';
  inject(shadow,glsl('panel-light.glsl')+'\n  '+shadow);
  for(const [view,sheet] of [['ghost.tex','null'],['L','sheet']]){
    const draw='g.draw(panelProgram, null, { vao: quadPanel.vao, mode: gl.TRIANGLE_STRIP, count: 4 }, {\n          uTex: '+view+',';
    const i=source.indexOf(draw),end='}, { blend: true });';
    if(i<0)throw Error('Panel hook changed: '+view);
    const part=source.slice(i,source.indexOf(end,i)+end.length);
    inject(part,part.replace('g.draw(panelProgram, null,','paper.draw(g, panelProgram,')
      .replace(end,'}, a, '+sheet+', study.active && e<.01);'));
  }
  inject('function toSheet(app, i, x, y) {\n  const { W, H } = app.view, R = pose.R, s = pose.scale, z = zOf(i), d = EYE;',
    'function toSheet(app, i, x, y, altitude = 0) {\n  const { W, H } = app.view, R = pose.R, s = pose.scale, z = zOf(i)+altitude, d = EYE;');
  const hit='return [w / 2 + c * dx + s * dy, h / 2 - s * dx + c * dy];';
  inject(hit,`return paper.hit(sheet,[w/2+c*dx+s*dy,h/2-s*dx+c*dy],height=>{
    const q=toSheet(app,sheet.index,x,y,height);
    if(!q)return null;
    const ux=q[0]-sheet.c[0],uy=q[1]-sheet.c[1];
    return [w/2+c*ux+s*uy,h/2-s*ux+c*uy];
  });`);
  return `import {makeStudy} from '../board-study/relief.js';
    import {paperMotion} from '../board-study/paper.js';
    const study=makeStudy(),paper=paperMotion();\n`+source;
}
