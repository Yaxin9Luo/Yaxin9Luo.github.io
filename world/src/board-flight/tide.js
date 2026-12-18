import fragment from './tide.glsl?raw';

// Refraction needs two different exposures of the same live board. Take
// the last light frame in the capture phase, before the native control
// changes the theme. Re-read the moving new board until the wave passes.
export function tide(g){
  const {gl}=g;
  const effect=g.prog(fragment,'tide • varnish');
  let pass=null;
  const free=()=>{
    if(!pass)return;
    gl.deleteTexture(pass.before.tex);gl.deleteTexture(pass.after.tex);
    pass=null;
  };
  function capture(texture){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,texture.tex);
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,texture.w,texture.h);
  }
  function start({app,clock},origin){
    const {pw,ph}=app.view;
    free();
    // The homepage requests alpha:false. WebGL forbids copying RGB
    // drawing buffers into RGBA textures with copyTexSubImage2D.
    const format=gl.getContextAttributes().alpha?gl.RGBA8:gl.RGB8;
    const make=()=>{
      const tex=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texStorage2D(gl.TEXTURE_2D,1,format,pw,ph);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      return {tex,w:pw,h:ph};
    };
    pass={before:make(),after:make(),origin,start:clock.time,
      dark:app.dark,t:0};
    capture(pass.before);
    app.dirty();
  }
  function step(ctx){
    if(!pass)return '';
    const {app,pose,reading}=ctx;
    if(reading||pose.e>.02||pass.before.w!==app.view.pw||pass.before.h!==app.view.ph){free();return ''}
    const age=ctx.clock.time-pass.start;
    if(app.dark===pass.dark&&age<.32)return 'prime'+age;
    if(age>=1.48||app.dark===pass.dark){free();return ''}
    pass.t=age/1.48;
    return 'tide'+age.toFixed(5);
  }
  function finish(light,knife){
    if(!pass)return;
    capture(pass.after);
    g.screen(effect,{uBefore:pass.before,uAfter:pass.after,uKnife:knife,
      uCentre:pass.origin,uTide:pass.t,uLamp:light.lamp});
  }
  return {start,step,clear:free,finish,get active(){return !!pass}};
}
