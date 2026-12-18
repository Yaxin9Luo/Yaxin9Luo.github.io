// Only the sea and portfolio menu occupy a native top layer. The board, reading route, scroll
// offset and keyboard focus all survive a visit. No second navigation stack.
import {copy} from './copy.js';
import {clamp} from './draw.js';
import {mountCovers} from './covers.js';

const position=e=>({x:e.clientX,y:e.clientY,t:e.timeStamp});

export function createRoom({land,lang,still,origin,onOpen,onReady,onReturn}){
  const room=document.createElement('dialog'),menu=land.querySelector('.folio-menu');
  room.className='folio-room';
  let covers;
  room.innerHTML=`<div class="folio-stage"></div>
    <header><button type="button" data-back><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M17 10H3m6.5 6.25L3 10l6.5-6.25"/></svg></button>
    <button type="button" data-retry><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.8 7M4 4v6h6"/></svg></button></header>
    <span class="folio-hint" role="status"></span>`;
  land.append(room);
  const stage=room.querySelector('.folio-stage'),back=room.querySelector('[data-back]');
  const retry=room.querySelector('[data-retry]'),line=room.querySelector('.folio-hint');
  let visit=null,originButton,pointer,reference;
  let loading;
  const prepare=()=>loading??=import('./sea.js').then(async m=>{await m.prepare();return m.sea})
    .catch(error=>{loading=null;throw error});
  const preload=()=>prepare().catch(()=>{});
  const open=()=>room.open||menu.open;
  function hint(key){
    if(line.dataset.key===key)return;
    line.dataset.key=key;line.textContent=copy[lang()][key]||'';
  }
  function closeMenu(){
    if(!menu.open)return;
    covers?.destroy();covers=null;
    window.removeEventListener('resize',placeMenu);
    menu.close();reference?.setAttribute('aria-expanded','false');
  }
  function dismiss(animate=true){
    closeMenu();
    if(!visit)return;
    const v=visit;
    const finish=()=>{
      if(v!==visit)return;
      pointer=visit=null;
      v.scene?.destroy();stage.replaceChildren();
      room.close();room.classList.remove('closing','ready');
      onReturn(animate&&v.scene?v.kind:null);
      if(animate&&originButton?.isConnected){
        if(v.keyboard)originButton.focus({preventScroll:true});
        else if(document.activeElement===originButton)originButton.blur();
      }
    };
    if(!animate||!v.scene||still())return finish();
    if(v.closing)return;
    v.closing=true;room.classList.add('closing');
    v.scene.close(finish);
  }
  function send(kind,p){
    if(!visit||visit.closing)return;
    if(visit.scene)visit.scene.gesture(kind,p);
    else visit.events.push([kind,p]);
  }
  function show(button,keyboard=false){
    const kind='sea';
    if(visit)return;
    closeMenu();onOpen(kind);
    const text=copy[lang()],v=visit={kind,events:[],keyboard};
    originButton=button;
    room.dataset.kind=kind;room.setAttribute('aria-label',text[kind]);
    back.setAttribute('aria-label',text.back);retry.setAttribute('aria-label',text.retry);
    retry.hidden=true;hint('waiting');
    room.showModal();back.focus({preventScroll:true});
    prepare().then(create=>{
      if(visit!==v)return;
      v.scene=create({surface:stage,still,hint,origin,requestClose:dismiss});
      if(v.events.length)for(const [name,pt] of v.events)v.scene.gesture(name,pt);
      v.events.length=0;onReady();room.classList.add('ready');
    }).catch(error=>{
      if(visit!==v)return;
      console.warn('Interactive paper',error);hint('error');room.classList.add('ready');retry.hidden=false;
    });
  }
  function placeMenu(){
    const box=reference.parentElement.getBoundingClientRect();
    menu.style.left=clamp(box.right-menu.offsetWidth,10,innerWidth-menu.offsetWidth-10)+'px';
    menu.style.top=clamp(box.bottom+8,10,innerHeight-menu.offsetHeight-10)+'px';
  }
  function list(button){
    if(open())return;
    onOpen();reference=button;
    button.setAttribute('aria-expanded','true');
    menu.showModal();menu.scrollTop=0;placeMenu();
    window.addEventListener('resize',placeMenu);
    covers=mountCovers(menu,still);
  }
  function begin(e){
    if(!e.isPrimary||e.button!==0||pointer!=null||visit?.closing)return;
    pointer=e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    send('down',position(e));
    e.stopPropagation();
  }
  function move(e){
    if(pointer!==e.pointerId){if(visit?.scene?.aim)visit.scene.aim(e.clientX,e.clientY);return}
    send('move',position(e));
  }
  function end(e){
    if(pointer!==e.pointerId)return;
    pointer=null;
    if(visit)send('up',position(e));
  }
  stage.addEventListener('pointerdown',begin);
  stage.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,end);
  for(const dlg of [menu,room]){
    dlg.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
    dlg.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();dismiss()}
    });
    for(const name of ['pointerdown','pointerup','pointermove','wheel'])dlg.addEventListener(name,e=>e.stopPropagation());
    dlg.addEventListener('click',e=>{if(e.target===dlg)dismiss()});
  }
  menu.addEventListener('click',e=>{
    if(e.target.closest('[data-ocean]'))show(reference,e.detail===0);
    else if(e.target.closest('[data-action="start"],[data-museum-entry]'))closeMenu();
  });
  back.addEventListener('click',()=>dismiss());
  retry.addEventListener('click',()=>{
    if(visit){dismiss(false);show(originButton)}
  });
  return {
    open,show,list,dismiss,closeMenu,
    preload,
    destroy(){dismiss(false);room.remove()}
  };
}
