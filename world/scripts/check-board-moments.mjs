// Run against the real bilingual landing and its HIC renderer. Only the
// homepage is exercised. Never launch a game, a 3D world or an external URL.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const browser=await chromium.launch({channel:'chrome'});
const built=process.argv.includes('--built');
const home=built?'http://landing.test/':new URL('../../local/board-moments.html',import.meta.url).href;
const issues=[];
const pond='[data-moment=sea]',brush='[data-moment=brush]';
async function visit({width=1440,height=900,mobile=false,reduced=false,lang='zh',plain=false}={}){
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    colorScheme:'light',reducedMotion:reduced?'reduce':'no-preference'});
  p.setDefaultTimeout(26000);
  p.on('pageerror',e=>issues.push(e.message.slice(0,164)));
  p.on('console',e=>{if(e.type()==='error'||/GL_INVALID|Interactive paper|homepage art|Brush pigments/.test(e.text()))issues.push(e.text().slice(0,164))});
  if(built){
    // Map same-origin requests to the assembled files directly, with no server.
    await p.route('**/*',async r=>{
      const u=new URL(r.request().url());
      if(u.hostname!=='landing.test')return r.abort();
      const key=u.pathname==='/'?'index.html':u.pathname.slice(1);
      const file=fileURLToPath(new URL('../dist/'+key,import.meta.url));
      const fallback=fileURLToPath(new URL('../../'+key,import.meta.url));
      if(existsSync(file))return r.fulfill({path:file});
      if((key.startsWith('images/')||key.startsWith('files/'))&&existsSync(fallback))return r.fulfill({path:fallback});
      issues.push('Missing '+key);return r.fulfill({status:404});
    });
  }
  await p.goto(home+'?lang='+lang+(plain?'&fx=off':''));
  await p.waitForSelector('.folio-pins',{state:'attached'});
  await p.waitForSelector('#boot:not(.out)',{state:'hidden'});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  if(!mobile&&!plain)await p.waitForFunction(()=>window.__board?.ready()&&__board.app.live);
  return p;
}
const centre=(p,s)=>p.evaluate(sel=>{
  const r=document.querySelector(sel)?.getBoundingClientRect();
  if(!r?.width||!r.height)throw Error('No hit area for '+sel);
  return [r.x+.5*r.width,r.y+.5*r.height];
},s);
async function aim(p,s){
  await p.mouse.move(...await centre(p,s));
  // Let HTML-in-Canvas fit its inverse projection at the pointer.
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))));
  return centre(p,s);
}
async function click(p,s){await p.mouse.click(...await aim(p,s))}
const closed=p=>p.waitForFunction(()=>!document.querySelector('.folio-room').open);
const showing=(p,what)=>p.waitForFunction(k=>document.querySelector('.folio-room.ready[open]')?.dataset.kind===k,what);
const cue=(p,kind)=>p.waitForFunction(k=>document.querySelector('.folio-guide')&&document.querySelector('.folio-pins').dataset.cue===k,kind);
const inkPhase=(p,name)=>p.waitForFunction(k=>document.querySelector('.landing').dataset.ink===k,name);
async function paintAt(p,x,y){
  // The canvas is cropped, so check its actual offset within the sheet.
  await p.waitForFunction(()=>!document.querySelector('.ink-head').hidden&&document.querySelector('.ink-head').width>1);
  const pos=await p.evaluate(()=>{
    const c=document.querySelector('.ink-head').style;
    const rect=document.querySelector('.folio-ink').getBoundingClientRect();
    return [rect.x+parseFloat(c.left)+parseFloat(c.width)/2,rect.y+parseFloat(c.top)+parseFloat(c.height)/2];
  });
  assert.ok(Math.hypot(pos[0]-x,pos[1]-y)<2,'bloom at release point '+[x,y]+' vs '+pos);
  assert.ok(await p.evaluate(()=>!document.querySelector('.folio-room[open],.folio-ink video,.folio-ink img')&&
    document.querySelector('.ink-contact').hidden&&!window.__board?.app?.moments?.coversBoard));
  await inkPhase(p,'dry');
}
async function coverage(p,points){
  return p.evaluate(list=>{
    const c=document.querySelector('.ink-page'),s=document.querySelector('.folio-ink').getBoundingClientRect();
    const ctx=c.getContext('2d');
    return list.map(([x,y])=>{
      const u=Math.round((x-s.x)*c.width/s.width),v=Math.round((y-s.y)*c.height/s.height);
      const bytes=ctx.getImageData(u-3,v-3,7,7).data;
      let n=0;
      for(let i=3;i<bytes.length;i+=4)if(bytes[i]>128)n++;
      return n;
    });
  },points);
}
async function shoal(p){
  return p.evaluate(()=>{
    const c=document.querySelector('[data-moment=sea] canvas');
    const px=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let blue=0,gold=0,x=0,y=0;
    for(let i=0;i<px.length;i+=4){
      if(px[i+3]<155)continue;
      if(px[i+2]>px[i]+55&&px[i+1]<155)blue++;
      if(px[i]>px[i+2]+74&&px[i+1]<186){
        gold++;x+=(i/4)%c.width;y+=Math.floor(i/4/c.width);
      }
    }
    return {blue,gold,x:x/gold,y:y/gold,lens:window.__board?.app.moments.lens.slice()};
  });
}
async function checkBranch(p,x,y,minReach){
  // Sample the actual dry layer outside the blue flower. A plain brush line
  // or a repeated petal cannot stand in for olive leaves and ochre stems.
  const area=await p.evaluate(([x,y,minReach])=>{
    const c=document.querySelector('.ink-page'),s=document.querySelector('.folio-ink').getBoundingClientRect();
    const px=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let green=0;
    for(let i=0;i<px.length;i+=4){
      const r=px[i],g=px[i+1],b=px[i+2];
      if(px[i+3]<145||g<r-7||g<b+9||g>175)continue;
      const dx=(i/4%c.width)*s.width/c.width+s.left-x,dy=Math.floor(i/4/c.width)*s.height/c.height+s.top-y;
      if(dx*dx+dy*dy>minReach*minReach)green++;
    }
    return green*s.width*s.height/(c.width*c.height);
  },[x,y,minReach]);
  assert.ok(area>110,'foliage outside the petals at '+[x,y]+', area '+area);
}
const portfolio='.top [data-portfolio]';
async function checkPrints(p,lang,still=false){
  await p.waitForSelector('.folio-menu[open]');
  const menu=p.locator('.folio-menu');
  assert.deepEqual(await menu.locator('strong').allTextContents(),lang==='en'?
    ['3D Academy','A Sea Behind the Paper','Yuanmingyuan']:['3D 学院','纸背有海','圆明园']);
  assert.equal(await p.locator('.top .explore > *').count(),2);
  assert.equal(await p.locator(portfolio).getAttribute('aria-expanded'),'true');
  assert.ok(await menu.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth;
  }));
  const url=new URL(await menu.locator('a[data-museum-entry]').evaluate(a=>a.href));
  assert.equal(url.pathname,'/yuanmingyuan.html');
  assert.deepEqual(Object.fromEntries(url.searchParams),{composition:'xianfaqiao',planting:'western',court:'garden-r4',yangquelong:'refined-r1',lang});
  await p.waitForFunction(()=>[...document.querySelectorAll('.folio-menu canvas')].every(c=>
    c.width>1&&c.getContext('2d').getImageData(5,5,1,1).data[3]===255));
  const signatures=()=>menu.locator('canvas').evaluateAll(list=>list.map(canvas=>{
    const stamp=document.createElement('canvas');stamp.width=150;stamp.height=60;
    const c=stamp.getContext('2d');c.drawImage(canvas,0,0,150,60);
    return c.getImageData(0,0,150,60).data.reduce((h,x)=>(Math.imul(h,31)+x)|0,0);
  }));
  const before=await signatures();
  assert.equal(new Set(before).size,3);
  await p.waitForTimeout(280);
  const after=await signatures();
  assert.ok(after.every((hash,i)=>(hash===before[i])===still),'independent motion and a stable still version of every print');
}

async function checkGamePrint(p){
  await p.waitForFunction(()=>window.__impasto?.current?.t>.99&&__board.app.moments.poster?.revision>1);
  assert.ok((await p.locator('a.game-print').evaluate(a=>a.href)).endsWith('/muye.html?lang=zh'));
  const rev=await p.evaluate(()=>__board.app.moments.poster.revision);
  await aim(p,'.game-print .cover-art');
  await p.waitForFunction(r=>__board.app.moments.poster.revision>r+4,rev);
  // Read the composited sheet. A healthy source canvas alone cannot detect
  // a misplaced nested texture. The red sun sits above the dark horse.
  const [sky,horse]=await p.evaluate(()=>{
    const app=__board.app,gl=app.g.gl,rect=document.querySelector('.game-print .cover-art').getBoundingClientRect();
    app.scene.frame(app,true);
    return [.09,.57].map(v=>{
      // Median colour in a small patch tolerates passing arrows and sparks.
      const bytes=new Uint8Array(9*9*4);
      const x=(rect.left+rect.width*.55)/innerWidth,y=(rect.top+rect.height*v)/innerHeight;
      gl.readPixels(Math.round(x*gl.drawingBufferWidth)-4,Math.round((1-y)*gl.drawingBufferHeight)-4,9,9,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      return [0,1,2].map(channel=>bytes.filter((_,i)=>i%4===channel).sort()[40]);
    });
  });
  assert.ok(sky[0]>145&&sky[0]>sky[1]*2&&horse[0]<130,'full poster on the page '+[sky,horse].join(' / '));
}

async function checkDesktop(){
  const p=await visit();
  assert.equal(await p.evaluate(()=>__impasto.intro),true);
  await p.evaluate(()=>{
    const g=__board.app.g,draw=g.draw;
    const order=window.firstFlight={peak:-1,overlap:false,sawSea:false,crossed:false,shortFlight:false};
    // Keep evidence of the brief highlight even if the test process is
    // busy when Chrome paints it. Do not make the page wait for the test.
    const pins=document.querySelector('.folio-pins');
    const result=new MutationObserver(()=>{
      if(pins.dataset.cue==='sea'&&document.querySelector('.folio-guide')){
        order.sawSea=true;result.disconnect();
      }
    });
    result.observe(pins,{attributes:true,attributeFilter:['data-cue']});
    g.draw=function(...args){
      const uniform=args[3],t=uniform?.uFlight?.[0];
      if(uniform?.uJourney>.48&&uniform.uJourney<.56)order.crossed=true;
      if(uniform?.uJourney===-1)order.shortFlight=true;
      if(uniform?.uKind===1&&t>=0){
        order.peak=Math.max(order.peak,t);
        if(document.querySelector('.folio-guide'))order.overlap=true;
      }
      return draw.apply(this,args);
    };
  });
  await p.keyboard.press('Space');
  assert.equal(await p.locator('.enter-hint[data-kind=layers]').isVisible(),false,'no layer tip flashes before the bird');
  await p.waitForFunction(()=>window.firstFlight.sawSea).catch(async error=>{
    console.error('Flight state',await p.evaluate(()=>({
      ...window.firstFlight,mode:document.documentElement.className,frames:__board.app.frameCount,
      intro:__impasto.intro,spread:__impasto.pose.e,pins:!document.querySelector('.folio-pins').hidden,
      hidden:document.hidden,live:__board.app.live,time:__board.app.time
    })));
    throw error;
  });
  assert.equal(await p.evaluate(()=>document.querySelector('.folio-pins').innerText.trim()),'');
  const motion=await p.evaluate(()=>window.firstFlight);
  assert.ok(motion.crossed,'the opening flight reaches the far bank');
  assert.ok(motion.peak>.94&&!motion.overlap,'the swallow has landed before the first feather');
  const [x,y]=await centre(p,pond);
  assert.ok(Math.abs(x-720)<52&&Math.abs(y-450)<54,'fish sit between columns');
  await click(p,pond);
  await showing(p,'sea');
  await p.waitForFunction(()=>document.querySelector('.folio-stage').dataset.whale==='live'&&
    document.querySelector('.folio-whale').style.clipPath==='none');
  assert.equal(await p.locator('.folio-guide').count(),0);
  assert.ok(await p.locator('.folio-hint').evaluate(el=>el.getBoundingClientRect().width<=1));
  const paused=await p.evaluate(()=>[__board.app.frameCount,__board.app.diag.uploads]);
  await p.mouse.move(800,540);
  await p.waitForTimeout(180);
  assert.deepEqual(await p.evaluate(()=>[__board.app.frameCount,__board.app.diag.uploads]),paused);
  await p.mouse.move(748,829);await p.mouse.down();
  await p.mouse.move(741,592,{steps:12});await p.mouse.up();
  await closed(p);
  await cue(p,'brush');
  const [bx,by]=await aim(p,brush);
  await p.mouse.down();
  for(let j=1;j<=26;j++)await p.mouse.move(bx+226*j/26,by-108*Math.sin(Math.PI*j/26));
  await inkPhase(p,'drawing');
  const before=await p.evaluate(()=>__board.app.frameCount);
  assert.ok(await p.evaluate(()=>!document.querySelector('dialog[open]')&&__board.app.moments.ink.trail.box[2]>200));
  await p.mouse.up();
  await paintAt(p,bx+226,by);
  await checkBranch(p,bx+226,by,201);
  assert.ok(await p.evaluate(n=>__board.app.frameCount>n+8,before),'the original board remains live');
  const line=await coverage(p,[[bx+113,by-108],[bx+226,by],[bx-87,by+174]]);
  assert.ok(line[0]>18&&line[1]>35&&line[2]===0,'ink follows the full drawn arc '+line);
  console.log('Feathers OK · the swallow settles before the sea cue and the pen waits for the sea to close');
  await click(p,brush);await inkPhase(p,'held');
  await p.mouse.move(328,517);await p.mouse.down();await p.mouse.move(164,304,{steps:22});await p.mouse.up();
  await paintAt(p,164,304);
  const both=await coverage(p,[[bx+226,by],[164,304],[246,410],[1370,780]]);
  assert.ok(both[0]>32&&both[1]>35&&both[2]>15&&both[3]===0,'both strokes stay in place '+both);
  assert.equal(await p.locator('.folio-ink canvas').count(),3,'bounded drawing surfaces');
  await p.keyboard.press('Escape');await inkPhase(p,'');
  assert.equal(await p.evaluate(()=>!!document.querySelector('.folio-guide')),false);
  assert.equal(await p.evaluate(()=>document.activeElement?.matches('[data-moment]')),false);
  const [mx,my]=await centre(p,pond);
  await p.mouse.move(mx-174,my);
  await p.waitForTimeout(610);
  const rest=await shoal(p);
  assert.ok(rest.gold>60&&rest.blue>130&&rest.lens[3]<.04,JSON.stringify(rest));
  await p.mouse.move(mx,my-36);
  await p.waitForFunction(()=>__board.app.moments.lens[3]>.85);
  await p.waitForTimeout(420);
  const swimming=await shoal(p);
  assert.ok(Math.hypot(swimming.x-rest.x,swimming.y-rest.y)>13,'the gold fish turns');
  await p.mouse.move(mx,my+76);
  await p.waitForFunction(y=>__board.app.moments.lens[1]>y+48,my);
  const moved=await shoal(p);
  assert.ok(moved.lens[1]>swimming.lens[1]+62,'live refraction travels with the pointer');
  await p.mouse.move(mx-192,my);
  await p.waitForFunction(()=>__board.app.moments.lens[3]===0);
  const changes=await p.evaluate(()=>{
    const {app}=__board,dirty=app.dirty,changed=[];
    app.dirty=layer=>{changed.push(layer?.id||'all');dirty(layer)};
    try{
      for(const node of document.querySelectorAll('.mapbox .node')){
        node.focus({preventScroll:true});
        if(!node.classList.contains('on')||!__impasto.lay.card[2])throw Error('Missing research note');
      }
    }finally{app.dirty=dirty}
    return changed;
  });
  assert.deepEqual(changes,Array(8).fill('mapl'),'a note should only refresh the map');
  await p.locator('.mapbox .node[data-id="ad"]').focus();
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>location.hash==='#paper/autodesign');
  await p.keyboard.press('Escape');await p.waitForSelector(pond);
  await click(p,portfolio);await checkPrints(p,'zh');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>!document.querySelector('.folio-menu').open);
  await click(p,'.top [data-action=games]');
  await p.waitForFunction(()=>location.hash==='#section/games');
  await p.waitForSelector('.folio-pins[hidden]',{state:'attached'});
  await checkGamePrint(p);
  await p.keyboard.press('Escape');
  await p.waitForSelector(pond);
  await click(p,'.top .nav [data-id=publications]');
  await p.waitForFunction(()=>location.hash==='#section/publications');
  assert.ok(await p.locator('#page-content [data-action=paper]').count());
  await p.keyboard.press('Escape');await p.waitForSelector(pond);
  await click(p,'.top [data-action=language][lang=en]');
  await p.waitForFunction(()=>document.querySelector('[data-moment=sea]').ariaLabel.includes('A Sea')&&
    __impasto.paintJob.lang==='en'&&__impasto.paintJob.key===__impasto.lay.key);
  await p.waitForFunction(()=>window.firstFlight.shortFlight);
  await p.waitForTimeout(2800);
  assert.ok(!await p.locator('.folio-guide').count());
  await p.setViewportSize({width:1260,height:600});
  // Wait for the projected short-screen school, not a wall-clock estimate
  // of when Chromium will have resized the HIC layers.
  await p.waitForFunction(()=>__board.app.view.W===1260&&__board.app.view.H===600&&
    document.querySelector('[data-moment=sea]').clientHeight===186);
  const pos=await centre(p,pond);
  assert.ok(Math.abs(pos[0]-630)<40&&Math.abs(pos[1]-300)<48,'short display school '+pos.join(', '));
  await click(p,brush);await inkPhase(p,'held');
  await p.mouse.click(248,419);await paintAt(p,248,419);
  await checkBranch(p,248,419,96);
  await click(p,'.xbtn.scrape');await inkPhase(p,'');
  assert.ok(await p.evaluate(()=>__board.app.live&&location.hash.length<2));
  // Keep the pointer over the same control as the layers leave and re-enter
  // the canvas. Stale hit testing can leave a transparent map over the menu.
  await click(p,portfolio);await p.waitForSelector('.folio-menu[open]');
  await p.setViewportSize({width:812,height:375});
  await p.waitForFunction(()=>!__board.app.live);
  assert.ok(await p.locator('.folio-menu').evaluate(el=>el.scrollHeight<=el.clientHeight),'three prints fit in landscape');
  await p.setViewportSize({width:1260,height:600});
  await p.waitForFunction(()=>__board.app.live&&__board.app.view.W===1260);
  await p.keyboard.press('Escape');await p.waitForSelector('.folio-menu[open]',{state:'detached'});
  await click(p,portfolio);await p.waitForSelector('.folio-menu[open]');
  await p.close();
  console.log('Desktop OK · arrival → shoal → drag shut → pen → two distinct flowers → games, papers, language and narrow window');
}
async function checkShortcuts(){
  const p=await visit();
  // Hold the board's own animation clock mid-flight. Entering the sea early
  // should consume the first invitation and defer the second until landing.
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>{
    if(!document.querySelector('.folio-pins:not([hidden])'))return false;
    __board.app.clock=true;
    return true;
  });
  await click(p,pond);await showing(p,'sea');
  await p.keyboard.press('Escape');await closed(p);
  assert.equal(await p.locator('.folio-guide').count(),0);
  await p.evaluate(()=>{__board.app.clock=false});
  await cue(p,'brush');
  await click(p,pond);await showing(p,'sea');
  await p.keyboard.press('Escape');await closed(p);
  await p.waitForTimeout(230);
  assert.equal(await p.locator('.folio-guide').count(),0,'no repeated invitations');
  await p.close();
  console.log('Shortcuts OK · early click during the swallow and repeated visit');
}
async function checkPhone(){
  const p=await visit({mobile:true,width:390,height:844});
  await p.touchscreen.tap(...await centre(p,portfolio));await checkPrints(p,'zh');
  await p.touchscreen.tap(2,6);await p.waitForFunction(()=>!document.querySelector('.folio-menu').open);
  await p.locator(pond).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await p.waitForFunction(()=>{
    const el=document.querySelector('[data-moment=sea]'),r=el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  });
  await cue(p,'sea');
  const before=await p.evaluate(()=>document.querySelector('.landing').scrollTop);
  await p.touchscreen.tap(...await centre(p,pond));await showing(p,'sea');
  await p.touchscreen.tap(...await centre(p,'.folio-room [data-back]'));await closed(p);
  assert.equal(await p.evaluate(()=>document.querySelector('.landing').scrollTop),before);
  await cue(p,'brush');
  await p.touchscreen.tap(...await centre(p,brush));await inkPhase(p,'held');
  await p.touchscreen.tap(121,293);await paintAt(p,121,293);
  await checkBranch(p,121,293,66);
  assert.ok((await coverage(p,[[121,293]]))[0]>30);
  assert.equal(await p.evaluate(()=>document.querySelector('.landing').scrollTop),before);
  await p.evaluate(()=>document.querySelector('.landing').scrollBy({top:104,behavior:'instant'}));
  const delta=await p.evaluate(()=>document.querySelector('.landing').scrollTop)-before;
  assert.ok(delta>80&&(await coverage(p,[[121,293-delta]]))[0]>30,'drawing scrolls with the page');
  const session=await p.context().newCDPSession(p);
  const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y}]});
  const [px,py]=await centre(p,brush);
  await send('touchStart',px,py);
  for(let j=1;j<=13;j++)await send('touchMove',px+(112-px)*j/13,py+(542-py)*j/13);
  await inkPhase(p,'drawing');
  await send('touchEnd');await paintAt(p,112,542);
  assert.ok((await coverage(p,[[112,542]]))[0]>30);
  assert.equal(await p.evaluate(()=>document.querySelector('.landing').scrollTop),before+delta);
  await send('touchStart',px,py);
  await send('touchMove',px-66,py-41);await inkPhase(p,'drawing');
  await send('touchCancel');await inkPhase(p,'dry');
  assert.ok((await coverage(p,[[112,542]]))[0]>30,'cancelling the new stroke preserves finished paint');
  await session.detach();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.close();console.log('Touch OK · horizontal shoal, scroll restoration and brush');
}
async function checkStill(){
  const p=await visit({reduced:true,lang:'en',plain:true});
  await p.locator(portfolio).focus();await p.keyboard.press('Enter');await checkPrints(p,'en',true);
  await p.keyboard.press('Tab');
  assert.ok(await p.evaluate(()=>document.activeElement.matches('[data-ocean]')));
  await p.keyboard.press('Enter');await showing(p,'sea');
  await p.keyboard.press('Escape');await closed(p);
  assert.ok(await p.evaluate(()=>document.activeElement.matches('.top [data-portfolio][aria-expanded="false"]')));
  const school=p.locator(pond);
  await school.focus();await p.keyboard.press('Enter');await showing(p,'sea');
  assert.equal(await p.locator('.folio-stage').getAttribute('data-whale'),'plate');
  await p.keyboard.press('Escape');await closed(p);
  assert.ok(await p.evaluate(()=>document.activeElement.matches('[data-moment=sea]')));
  await p.locator(brush).focus();await p.keyboard.press('Space');await inkPhase(p,'held');
  await p.keyboard.press('ArrowLeft');await inkPhase(p,'drawing');
  await p.keyboard.press('Escape');await inkPhase(p,'');
  await p.keyboard.press('Enter');await inkPhase(p,'held');
  for(let i=0;i<6;i++)await p.keyboard.press('Shift+ArrowLeft');
  await p.keyboard.press('Enter');await inkPhase(p,'dry');
  assert.equal(await p.locator('.folio-room[open]').count(),0);
  assert.equal(await p.locator(brush).getAttribute('aria-pressed'),'false');
  // Switch from a wide sheet to a portrait one before adding a new mark.
  // The original flower should retain its aspect and position in the fit.
  await click(p,brush);await inkPhase(p,'held');
  await p.mouse.click(212,146);await inkPhase(p,'dry');
  await p.setViewportSize({width:390,height:844});
  await p.locator(brush).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await click(p,brush);await inkPhase(p,'held');
  await p.mouse.click(291,555);await inkPhase(p,'dry');
  // The responsive research map can change the sheet height on the next
  // frame. Read its final bounds when sampling both marks.
  const old=await p.locator('.ink-page').evaluate(el=>{
    const b=el.getBoundingClientRect(),k=b.width/1440;
    return [b.x+212*k,b.y+b.height/2+(146-450)*k];
  });
  const fit=await coverage(p,[old,[291,555],[old[0],old[1]+164]]);
  assert.ok(fit[0]>27&&fit[1]>36&&fit[2]===0,'retained ink fits without stretching '+fit);
  await p.keyboard.press('Escape');await inkPhase(p,'');
  assert.equal(await p.locator('.folio-guide').count(),0);
  await p.close();console.log('Keyboard and reduced motion OK · direct still views and focus return');
}
try{
  console.log('Chrome',browser.version(),built?'site build':'standalone');
  await checkPhone();await checkStill();await checkShortcuts();await checkDesktop();
  assert.deepEqual(issues,[]);
}catch(error){
  console.error(error);process.exitCode=1;
}finally{
  if(issues.length)console.error(issues.slice(0,12));
  // On macOS, Chrome's crash reporter and updater can inherit stderr and
  // keep Node alive after the tested pages and the browser have exited.
  await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,3500))]);
}
process.exit(process.exitCode||0);
