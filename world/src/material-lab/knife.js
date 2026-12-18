// A palette knife on a PaintSim oil surface. The last dry coat sets a hard
// floor. Work in coordinates parallel and perpendicular to each blade pass.
export function paletteKnife(s,dense=true) {
  const {vnoise,smooth,clamp}=PaintSim.util;
  const {HT,CR,CG,CB,WET,SP,RG,PAPER}=s.buffers;
  const W=s.pxWidth,H=s.pxHeight,S=s.scale;
  const channels=[CR,CG,CB];
  let floor,under;
  function seal(){
    if(dense&&floor)settle();
    s.dry();
    floor=HT.slice();
    under=channels.map(c=>c.slice());
  }
  seal();

  const peakLoad=end=>smooth(1-end/6);
  function pull(x,y,X,Y,width,tint,body=1,opts={}){
    const {side=1,lift=.45,cut=0,angle=.19,broken=.32}=opts;
    const length=Math.hypot(X-x,Y-y);
    if(length<.01||width<=0)return;
    const dx=(X-x)/length,dy=(Y-y)/length;
    const seed=1000*s.random(),radius=width*.5;
    const color=tint&&PaintSim.color(tint);
    const noise=(a,b)=>vnoise(a+seed,b+seed)-.5;
    // Curve the contact line with the wrist.
    const bend=tint ? (opts.bend??noise(17,24)*.22)*Math.min(length,width*3) : 0;
    const pad=width+10+Math.abs(bend);
    const left=Math.max(0,Math.floor((Math.min(x,X)-pad)*S));
    const right=Math.min(W,Math.ceil((Math.max(x,X)+pad)*S));
    const top=Math.max(0,Math.floor((Math.min(y,Y)-pad)*S));
    const bottom=Math.min(H,Math.ceil((Math.max(y,Y)+pad)*S));
    // Pick up wet pigment along the blade before moving it. The snapshot keeps
    // transport independent of the direction in which pixels are visited.
    if(right<=left||bottom<=top)return;
    const stride=right-left;
    const source=color ? [WET,...channels].map(field=>{
      const patch=new Float32Array(stride*(bottom-top));
      for(let row=top;row<bottom;row++)
        patch.set(field.subarray(row*W+left,row*W+right),(row-top)*stride);
      return patch;
    }) : null;
    // Delay redistribution until the entire contact patch has been compressed.
    const piles=new Map();
    function push(i,j,depth,k){
      if(i<0||i>=W||j<0||j>=H)return;
      const dest=j*W+i;
      let p=piles.get(dest);
      if(!p){p=[0,0,0,0];piles.set(dest,p);}
      p[0]+=depth;
      for(let c=0;c<3;c++)p[c+1]+=depth*channels[c][k];
    }
    for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
      const k=j*W+i,px=(i+.5)/S-x,py=(j+.5)/S-y;
      const a=px*dx+py*dy,t=clamp(a/length,0,1);
      const bow=4*t*(1-t)*bend;
      const b=side*(py*dx-px*dy-bow);
      if(Math.abs(b)>radius*1.28+2||a< -pad||a>length+pad)continue;
      const u=b/radius;
      const fleck=noise(a/2.3,b/1.4),drag=noise(a/19,b/3.2);
      const warp=noise(a/14,b/11)*.19+fleck*.048;
      const taper=.24*t*t+.09*Math.cos(6*t+.7);
      const bank=radius*(1-.22*t+warp-taper);
      const edge=Math.min(bank-b,radius*(.93-.17*t-warp-taper)+b);
      if(edge<=0)continue;
      const begin=a-angle*b-radius*(.35*u*u+.18*drag+.06*fleck);
      const end=length-a+angle*b-radius*(.65*u*u+.29*drag+.11*fleck);
      const distance=Math.min(edge,begin,end);
      const contact=smooth(distance/(.48+Math.min(3.5,radius*.23)*(.92+drag-.44*u)));
      if(!contact)continue;

      // Shear wet relief down to the inclined blade. Carry part to the lip
      // or leading edge. The rest is picked up and leaves with the knife.
      const wet=HT[k]-floor[k];
      const plane=Math.max(0,body*(.66+.25*u-.26*t+.19*drag+.09*fleck));
      const removed=Math.min(wet,Math.max(0,wet-plane))*cut*contact;
      if(removed>0){
        const front=end<bank-b;
        const dist=front?end:bank-b;
        const spread=dist*(dense ? .76+.13*drag : .62+.19*drag);
        push(i+Math.round(S*spread*(front?dx:-side*dy)),
             j+Math.round(S*spread*(front?dy:side*dx)),removed*(dense ? .44 : .32),k);
        HT[k]-=removed;
        const reveal=1-smooth((HT[k]-floor[k])/.22);
        for(let c=0;c<3;c++)channels[c][k]+=reveal*(under[c][k]-channels[c][k]);
        WET[k]*=1-reveal;
        SP[k]+=(.08-SP[k])*reveal;
      }
      if(!color)continue;

      // Paint bridges hollows and catches raised islands of the previous coat.
      const grit=(PAPER[k]-.5)*.21+fleck*.24;
      const load=1.11-.64*t-.29*u*u+drag*.48+grit+noise(a/22,b/10)*.62;
      const coverage=contact*smooth((load-broken+.12*Math.min(HT[k],2)+lift*.28*peakLoad(end))*4);
      if(!coverage)continue;

      const peak=Math.exp(-Math.abs(end-1.2)*.6);
      const stria=noise(a/38,b*1.6+drag*.8);
      // A loaded edge rolls over. The opposite side feathers into the paint
      // underneath. Break the ridge where the tool has almost run dry.
      const curl=(bank-b-2.6-.8*drag)/1.45;
      const roll=Math.exp(-curl*curl)*smooth(.52+drag+noise(a/29,3))*(1-.55*t);
      const strand=noise(a/28,b*.68+drag*1.2);
      const crest=roll*1.72+peak*lift*smooth(1.1-1.4*Math.abs(u))*(1.24+fleck);
      let h=body*(.63+.19*u-.24*t+.21*drag+.105*stria+.15*strand+.072*fleck+crest);
      // A loaded knife compresses the middle and folds material back on
      // itself at the leading corner. Use blade coordinates, not screen noise.
      let fold=0;
      if(dense){
        const charge=smooth(width/24)*smooth((load+.26)/.87);
        const bulge=noise(a/35,b/15)+.16*drag;
        const margin=bank-b-3.3-1.5*drag;
        const shoulder=margin/(margin<0 ? 1.36 : 4.2);
        const bankRoll=Math.exp(-shoulder*shoulder)*smooth(.61+bulge-.35*t);
        const liftLine=(end-3.7-1.9*drag)/2.7;
        const tip=Math.exp(-liftLine*liftLine)*smooth(1.2-1.6*Math.abs(u-.16));
        const seam=noise(a/31+drag*.32,b/10+bulge*.46)+.12*strand;
        const pleat=Math.exp(-Math.pow((seam-.085)*11,2))*smooth(.58+bulge);
        fold=charge*(1.03*bankRoll+1.46*lift*tip+.65*pleat);
        h+=body*(fold+charge*(.72+.39*bulge+.08*strand+.04*fleck));
      }
      const travel=Math.min(a,length*.34,24)*(.71+.29*strand);
      const prev=clamp((a-travel)/length,0,1);
      const curve=4*prev*(1-prev)*bend-bow;
      const col=Math.round(i-S*(dx*travel+dy*curve));
      const row=Math.round(j-S*(dy*travel-dx*curve));
      const src=(row-top)*stride+col-left;
      const pickup=col>=left&&col<right&&row>=top&&row<bottom ?
        source[0][src]*clamp(.21+.42*strand+.21*drag+.13*t,0,.67) : 0;
      const mix=coverage*(1-WET[k]*(.18+.24*t+.2*drag));
      const tintStrength=1+.12*drag+.04*strand+.035*fleck;
      for(let c=0;c<3;c++){
        const fresh=color[c]*tintStrength;
        const carried=pickup ? fresh+pickup*(source[c+1][src]-fresh) : fresh;
        channels[c][k]+=mix*(carried-channels[c][k]);
      }
      const oldWet=Math.max(0,HT[k]-floor[k]);
      // Only the fraction above the working gap yields to the blade.
      const level=dense ? .37*Math.max(0,oldWet-.62*body) : .28*oldWet;
      HT[k]+=coverage*(Math.max(.02,h)-level);
      SP[k]+=((dense ? .34+.12*fold : .26)-SP[k])*coverage;
      RG[k]+=((dense ? .45 : .34)-RG[k])*coverage;
      WET[k]+=coverage*(1-WET[k]);
    }
    for(const [k,p] of piles){
      const alpha=smooth(p[0]/.65);
      for(let c=0;c<3;c++)channels[c][k]+=alpha*(p[c+1]/p[0]-channels[c][k]);
      HT[k]+=Math.min(4.2,p[0]);
      WET[k]=1;
    }
  }
  // Level short, steep steps within touching wet patches only. Dry relief
  // stays fixed. Each exchange moves equal amounts between neighbouring cells.
  function settle(){

    function exchange(i,j){
      if(!WET[j])return;
      const slope=HT[i]-HT[j];
      const excess=dense ? Math.sign(slope)*Math.max(0,Math.abs(slope)-.05) : slope;
      const flux=excess*.135*Math.min(WET[i],WET[j]);
      const amount=clamp(flux,-Math.max(0,HT[j]-floor[j]),Math.max(0,HT[i]-floor[i]));
      HT[i]-=amount;
      HT[j]+=amount;
    }
    for(let pass=0;pass<(dense?6:1);pass++){
      for(let k=0;k<HT.length;k++){
        if(!WET[k])continue;
        if(k%W<W-1)exchange(k,k+1);
        if(k<HT.length-W)exchange(k,k+W);
      }
    }
  }
  return {pull,seal,settle};
}
