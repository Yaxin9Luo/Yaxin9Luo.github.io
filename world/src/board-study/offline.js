// Only used in the file:// proof. The page, research data, papers, CV Tour
// and games list all come from the same Interface as the deployed site.
const origin='https://yaxin9luo.github.io';
function link(a){
  if(!a.matches?.('a[href^="/"]'))return;
  a.setAttribute('href',new URL(a.getAttribute('href'),origin).href);
  if(!a.hasAttribute('data-action')){a.target='_blank';a.rel='noopener'}
}
function wire(root){
  link(root);
  root.querySelectorAll?.('a[href^="/"]').forEach(link);
}
wire(document);
new MutationObserver(changes=>{
  for(const change of changes){
    if(change.type==='attributes')link(change.target);
    else change.addedNodes.forEach(wire);
  }
}).observe(document.getElementById('app'),{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
// The full 3D academy is lazy-loaded by the live site, outside this sample.
ui.setLoadingController({
  start(){
    const intent=ui.pendingStart;
    const route=intent?.kind==='exhibition'?
      '#project/'+encodeURIComponent(intent.id)+'?media='+(intent.options.mediaIndex||0)+'&view=stage':'#explore-button';
    ui.pendingStart=null;ui.pendingExhibition=null;
    window.open(origin+'/?lang='+ui.options.lang+route,'_blank','noopener');
  },
  cancel(){},downloadDiagnostics(){}
});
