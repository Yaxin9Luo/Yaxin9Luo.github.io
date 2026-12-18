// One strip of the incoming sheet bends on a cylinder. The live DOM texture
// keeps its own arc length, including where the strip leaves the cylinder.
const flat=[0,0,0,0];
const angleLimit=1.38;

function lattice(g,program){
  const nx=52,ny=46,uv=new Float32Array((nx+1)*(ny+1)*2),index=new Uint16Array(nx*ny*6);
  let v=0,k=0;
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
    uv[v++]=j/nx;uv[v++]=i/ny;
    if(i===ny||j===nx)continue;
    const a=i*(nx+1)+j,b=a+nx+1;
    index[k++]=a;index[k++]=a+1;index[k++]=b;
    index[k++]=b;index[k++]=a+1;index[k++]=b+1;
  }
  const {vao}=g.geometry(program,[{name:'aUV',size:2,data:uv}],index);
  return {vao,indexed:true,count:k};
}

export function paperMotion(){
  let grid,owner,profile=flat;
  return {
    init(){grid=null;profile=flat;owner=null},
    draw(g,program,quad,uniforms,amount,sheet,enable){
      const [w,h]=uniforms.uSize;
      let bend=flat;
      if(enable&&amount<.997&&w&&h){
        grid??=lattice(g,program);
        // Keep one legible text layer during a turn, even when the outgoing
        // page remains visible in the background for a few frames.
        const opacity=Math.min(1,amount/.275);
        uniforms.uA=opacity*opacity*(3-2*opacity);
        const x=sheet?.swap||!sheet?-.52:.43,y=Math.sqrt(1-x*x);
        const width=Math.abs(x)*w+y*h,extent=.647*width*(1-amount**1.65)**.84;
        bend=[x,y,Math.max(x,0)*w+y*h-extent,.249*Math.min(w,h)];
      }
      if(sheet){owner=sheet;profile=bend}
      g.draw(program,null,bend===flat?quad:grid,{...uniforms,uBend:bend},{blend:true});
    },
    // Intersect a pointer ray with the same arc as the mesh while a sheet
    // opens. Once it lies flat the board's own projection is exact.
    hit(sheet,uv,above){
      if(sheet!==owner||profile===flat)return uv;
      const [nx,ny,hinge,radius]=profile;
      const target=nx*uv[0]+ny*uv[1]-hinge;
      if(target<=0)return uv;
      const elevated=above(100);
      if(!elevated)return uv;
      const rx=(elevated[0]-uv[0])/100,ry=(elevated[1]-uv[1])/100;
      const slope=nx*rx+ny*ry;
      let s=0,arc=0,z=0,lo=0,hi=3*radius+Math.max(0,target)*5;
      for(let i=0;i<15;i++){
        s=.5*(lo+hi);
        const theta=Math.min(s/radius,angleLimit),tail=s-radius*theta;
        arc=radius*Math.sin(theta)+tail*Math.cos(theta);
        z=radius*(1-Math.cos(theta))+tail*Math.sin(theta);
        if(arc-slope*z<target)lo=s;else hi=s;
      }
      return [uv[0]+rx*z+nx*(s-arc),uv[1]+ry*z+ny*(s-arc)];
    }
  };
}
