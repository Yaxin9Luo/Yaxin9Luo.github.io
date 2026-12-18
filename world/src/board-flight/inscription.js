// Reuse the signature samplers only on sheets where no signature is drawn.
// The board already uses all sixteen fragment samplers on small GPUs.
export function inscription(g){
  const {gl}=g;
  let version=-1,mark=null;
  function patch(){
    let image,last=-1;
    return source=>{
      if(last===source.rev)return image;
      last=source.rev;
      const {canvas,box}=source;
      if(image&&(!box||canvas.width!==image.w||canvas.height!==image.h)){
        gl.deleteTexture(image.tex);image=null;
      }
      if(!box)return;
      image??=g.texture(null,canvas.width,canvas.height,{wrap:'clamp'});
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,image.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      try{gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,canvas)}
      finally{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)}
      return image;
    };
  }
  const archive=patch(),line=patch(),bloom=patch();
  function update(ink){
    if(!ink||version===ink.rev)return version;
    version=ink.rev;
    const base=archive(ink.page),trace=line(ink.trail),head=bloom(ink.head);
    mark=null;
    if(!base&&!trace&&!head)return version;
    mark={uImprint:[+!!base,+!!trace,+!!head,ink.front]};
    if(base)mark.uNameG=base;
    if(trace){mark.uNameD=trace;mark.uTrail=ink.trail.box}
    if(head){mark.uNameC=head;mark.uCorolla=ink.head.box}
    return version;
  }
  const empty=[0,0,0,0];
  function sheet(i,u){
    if(i===1)return;
    if(mark)Object.assign(u,mark);
    else u.uImprint=empty;
  }
  return {update,sheet};
}
