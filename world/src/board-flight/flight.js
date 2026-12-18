import morning from './morning.webp';
import nocturne from './nocturne.webp';
import {followMap} from './hover.js';
import {firstTouch} from './glimpse.js';
import {timeline} from './time.js';
import {signatures} from './autographs.js';
import {instruments} from './tools.js';
import {tide} from './tide.js';
import {murmuration} from './flock.js';
import {wetPaint} from './wet.js';
import {gestures} from './gestures.js';
import {inscription} from './inscription.js';
import {sunshine} from './sun.js';

function uploadKnife(g,plate){
  const pixels=plate.pixels??Uint8Array.from(atob(plate.rgba),v=>v.charCodeAt(0));
  return {texture:g.texture(pixels,plate.w,plate.h,{wrap:'clamp'}),w:plate.w,h:plate.h,pixels};
}

export function makeFlight(plate){
  const enabled=new URLSearchParams(location.search).get('flight')!=='off';
  const clock=timeline();
  // Load only the current sky. Keep one upload per theme and GL context.
  const skies=[{src:morning},{src:nocturne}];
  let skyTexture,skyName,skyTime=0;
  function updateSky(app,reading){
    const sky=skies[app.dark?1:0];
    if(!sky.image){
      sky.image=new Image();
      sky.image.src=sky.src;
    }
    const image=sky.image;
    if(!sky.texture&&image.complete&&image.naturalWidth){
      sky.texture=app.g.texture(image,image.naturalWidth,image.naturalHeight,{wrap:'clamp'});
    }
    skyTexture=sky.texture;
    if(!reading)skyTime=app.reduced||document.documentElement.classList.contains('still')?0:app.time;
  }
  const autograph=(lang,size,scale)=>enabled?signatures.take(lang,size,scale):
    NAMEPAINT.paint(PaintSim,lang,size,scale);
  const marks=(slots,scale)=>enabled?signatures.strokes(slots,scale):
    NAMEPAINT.strokes(PaintSim,slots,scale);
  function ready(app,lang,lay,job){
    // Debounce resizing, but don't delay an explicit language change.
    if(job.key&&lang===job.lang&&performance.now()-lay.changedAt<=220)return false;
    return !enabled||signatures.ready(lang,lay,Math.max(1.5,Math.min(2,app.view.k)));
  }
  let marksOnPaper,glimpse,tips,wash,flock,sky,knife,light,context,live=false,print,oil,hover=0;
  // The board calls enter only for the first departure from its opening
  // stack. Later Space toggles and returning from a paper never arm it.
  let arriving=false,openingFlight=false;
  const liftAt=.22;
  function enter(){arriving=enabled}
  const syncMap=followMap();
  function hit(app,pose,site,reading){if(live)syncMap(app,pose,site,reading||!!app.moments?.ink.brush)}
  const input=enabled&&gestures(()=>live&&!context?.app.moments?.coversBoard?context:null,launch);
  if(enabled)addEventListener('click',e=>{
    if(!live||!context||!context.app.live||context.reading||context.pose.e>.01)return;
    const button=e.target?.closest?.('.top [data-action="theme"]');
    if(!button)return;
    const box=button.getBoundingClientRect();
    arriving=false;
    input.cancel();oil.clear();flock.clear();
    wash.start(context,[box.x+box.width/2,box.y+box.height/2]);
  },true);
  function launch(){
    if(!live||!context||flock.active||context.reading||!print)return;
    oil.clear();flock.start(context,print,print);
    printed(context.app,context.job);
  }
  function init(app,vs,palette){
    context=null;live=false;skyTexture=null;
    for(const layer of skies)layer.texture=null;
    marksOnPaper=inscription(app.g);
    if(!enabled)return;
    glimpse=firstTouch(app.g);
    tips=instruments();
    wash=tide(app.g);
    sky=sunshine(app.g);
    const imprint=uploadKnife(app.g,plate);
    knife=imprint.texture;
    oil=wetPaint(app.g,vs,palette,imprint);
    flock=murmuration(app.g);
  }
  function impression(app,lay,N,lang,job){
    if(!enabled)return;
    input.cancel();oil?.clear();
    const next={N,lang,box:lay.name.slice(0,2).concat([N.W,N.H])};
    if(print?.lang!==lang)wash.clear();
    if(live&&context&&print&&print.lang!==lang&&!context.reading&&context.pose.e<.01){
      flock.start(context,print,next,true);
    }else flock.clear();
    print=next;
  }
  function printed(app,job){
    if(flock?.active){job.start=app.time-4;job.wroteLang=print.lang}
  }
  const dry=[0,0,0,0];
  let lens=dry,wetBox;
  function refract(next){
    // The orbital marker already schedules small repaints. Include the
    // moving ring and its old extent, never the whole canvas for the fish.
    wetBox=null;
    if(next[3]===lens[3]&&(!next[3]||next.every((v,i)=>v===lens[i])))return;
    wetBox=[Infinity,Infinity,-Infinity,-Infinity];
    for(const [x,y,,power] of [lens,next]){
      if(power<=0)continue;
      wetBox[0]=Math.min(wetBox[0],x-203);wetBox[1]=Math.min(wetBox[1],y-154);
      wetBox[2]=Math.max(wetBox[2],x+203);wetBox[3]=Math.max(wetBox[3],y+154);
    }
    lens=next.slice();
  }
  function step(app,pose,lay,job,paint,active,reading,project,toSheet,noise){
    updateSky(app,reading);skyName=lay.swatch;
    const mark=marksOnPaper.update(app.moments?.ink)+(skyTexture?(app.dark?'moon':'sun'):'');
    live=enabled&&active;
    if(!live){
      app.moments?.place({app,pose,lay,reading,project});
      arriving=openingFlight=false;
      if(context){input.cancel();oil.clear();flock.clear();wash.clear();context=null}
      return mark;
    }
    clock.step(app);
    context={app,clock,pose,lay,job,paint,reading,project,toSheet,print,knife,oil,noise};
    if(reading||pose.target>0){
      arriving=false;
      input.cancel();oil.clear();flock.clear();
      openingFlight=false;
    }else if(arriving&&pose.e<=liftAt&&print&&job.key===lay.key){
      arriving=false;
      if(!wash.active&&!paint.down){launch();openingFlight=flock.active}
    }
    context.busy=arriving||flock.active||wash.active||!!app.moments?.ink.brush;
    hover=input.step();
    const wingKey=flock.step(context);
    light=sky.step(app,clock,reading,flock.gust);
    const nib=tips.step(context,input.dragging||paint.down);
    const arrival=openingFlight?(flock.active?'flying':'settled'):null;
    app.moments?.place(context,tips.brush,arrival,input.dragging||paint.down);
    refract(app.moments?.lens||dry);
    if(!flock.active)openingFlight=false;
    return [mark,light.key,nib,wingKey,glimpse.step(context,hover),wash.step(context),oil.step(),hover.toFixed(2)].join('|');
  }
  function sheet(i,u){
    u.uRipple=live?lens:dry;
    marksOnPaper.sheet(i,u);
    if(i===1)u.uTextMask=u.uName;
    u.uSun=live?light.sun:[0,0,0,0];
    u.uFlight=[-1,hover,skyTime,skyTexture?1:0];
    if(i===0&&skyTexture){
      u.uMount=skyTexture;
      u.uName=skyName;
    }
    if(!live)return;
    u.uLamp=light.lamp;
    tips.sheet(i,u,knife);
    if(i===2&&u.uViewRay){
      // The little topographic cuts cast their shadows away from the
      // same window as the ridges in the oil. Keep the original viewpoint.
      const ray=u.uViewRay,reach=Math.hypot(ray[2],ray[3])*.96;
      const norm=Math.hypot(light.lamp[0],light.lamp[1]);
      u.uViewRay=[ray[0],ray[1],-light.lamp[0]*reach/norm,-light.lamp[1]*reach/norm];
    }
    if(i===1){
      // A fast entry can catch the initial signature mid-stroke. Finish
      // the remaining ink with the closing sheets before it takes flight.
      if(arriving){
        const t=Math.min(1,Math.max(0,(1-context.pose.e)/(1-liftAt)));
        u.uWrite+=(1.01-u.uWrite)*t*t*(3-2*t);
      }
      u.uMatTex=light.atlas;u.uPaint=knife;flock.sheet(u);glimpse.sheet(u);
    }else u.uAtlasD=light.atlas;
  }
  function overlay(u){if(live)oil.draw(u,light)}
  function above(){if(live){flock.draw();glimpse.draw()}}
  function finishFrame(){if(live)wash.finish(light,knife)}
  function tool(el,run,period){return live&&tips.start(context,el,run,period)}
  return {init,enter,hit,tool,marks,autograph,ready,print:impression,printed,step,sheet,overlay,above,finishFrame,
    extend(clip){
      if(!live)return;
      tips.extend(clip);
      if(wetBox)for(let i=0;i<4;i++)clip[i]=(i<2?Math.min:Math.max)(clip[i],wetBox[i]);
    },
    artwork:(name,c)=>enabled&&input.artwork(name,c),
    canNudge:(lay,a,b)=>!live||input.canNudge(lay,a,b),handling:e=>enabled&&input.owns(e)};
}
