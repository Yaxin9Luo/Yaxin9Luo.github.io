// Build a file:// comparison from the actual homepage. No server, page fork,
// cloud build or changes to the production entry point are needed.
import {build} from 'vite';
import {mkdirSync,readFileSync,writeFileSync,chmodSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadPosts,workLinks} from '../blog-pages-plugin.js';
import {extendScene} from '../src/board-study/integrate.mjs';

const world=new URL('../',import.meta.url);
const out=new URL('../local/',world);
const path=f=>fileURLToPath(new URL(f,world));
const read=f=>readFileSync(path(f),'utf8');
const data=(file,mime)=>'data:'+mime+';base64,'+readFileSync(path(file)).toString('base64');
const notes=workLinks(await loadPosts({dev:false}));
const control=process.argv.includes('--control');
const moments=!control&&process.argv.includes('--moments');
const home=moments?(await import('../src/board-moments/plugin.mjs')).boardMoments():null;
const flight=!control&&process.argv.includes('--flight')
  ? await import('../src/board-flight/integrate.mjs') : null;
const bundle=await build({
  root:path('./'),configFile:false,logLevel:'error',mode:moments?'moments':'reference',
  plugins:[home,{
    name:'local-home-study',enforce:'pre',
    resolveId(id){if(id==='virtual:blog-work-links')return '\0'+id},
    load(id){
      if(id==='\0virtual:blog-work-links')return 'export default '+JSON.stringify(notes)+';';
    },
    transform(code,id){
      // The very large external worlds stay at their original addresses.
      if(id===path('src/main.js')){
        const end=code.indexOf('let attachedGame=');
        if(end<0)throw Error('Missing landing entry hook.');
        return code.slice(0,end)+read('src/board-study/offline.js');
      }
      if(id===path('src/board/scene.js')&&!control&&!moments){
        const study=extendScene(code);
        return flight?flight.extendFlight(study):study;
      }
      if(id===path('src/mascot-guide.js'))return code.replace(
        /\$\{assetBase\}([a-z0-9.-]+\.(webp|mp3))(?:\?v=\d+)?/g,(_,name,ext)=>
          data('public/mascot/'+name,ext==='mp3'?'audio/mpeg':'image/webp'));
      if(id===path('src/content.js'))return code.replace(/'(\/images\/[^']+)'/g,(_,url)=>
        JSON.stringify(data('..'+url,'image/'+(url.endsWith('JPG')?'jpeg':url.split('.').pop()))));
      if(id===path('src/exhibition-content.js')){
        const dir='public/media/exhibitions/';
        const assets=Object.fromEntries(readdirSync(path(dir)).filter(f=>/\.(jpg|webp)$/.test(f))
          .map(f=>[f,data(dir+f,f.endsWith('.jpg')?'image/jpeg':'image/webp')]));
        return 'const gallery='+JSON.stringify(assets)+';\n'+code.replace(
          /src:([`'])\/media\/exhibitions\/([^`']+)\1/g,(_,quote,file)=>'src:gallery['+quote+file+quote+']');
      }
      if(id.endsWith('.css'))return code.replace(/url\(['"]?\/(fonts\/[-a-z0-9/.]+)['"]?\)/gi,(_,file)=>
        'url("'+data('public/'+file,'font/'+file.split('.').pop())+'")');
    }
  }],
  build:{
    write:false,copyPublicDir:false,assetsInlineLimit:12_000_000,
    modulePreload:false,cssCodeSplit:false,minify:false,target:'es2022',
    rolldownOptions:{input:path('src/main.js'),output:{codeSplitting:false,format:'es'}},
  }
});
const chunks=bundle.output.filter(item=>item.type==='chunk');
if(chunks.length!==1)throw Error('Expected one inline module.');
const css=bundle.output.filter(item=>item.fileName.endsWith('.css')).map(item=>item.source).join('\n');
if(!css)throw Error('Missing styles.');
const js=chunks[0].code.replace(/<\/script/gi,'<\\/script');
const page=read('index.html').replace(/^\s*<link rel="(?:icon|preload)".*$/mg,'')
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace('<script type="module" src="/src/main.js"></script>',()=>'<script type="module">'+js+'</script>');
if(!page.includes(js))throw Error('Missing main module in index.html');
mkdirSync(out,{recursive:true});
const file=moments?'board-moments.html':control?'board-reference.html':flight?'board-flight.html':'board-study.html';
const target=new URL(file,out);
writeFileSync(target,page);
if(!control){
  const command=new URL(moments?'Moments-Chrome.command':flight?'Flight-Chrome.command':'Board-Chrome.command',out);
  writeFileSync(command,'#!/bin/zsh\nset -eu\ncd -- "'+'$'+'{0:A:h}"\nopen -a "Google Chrome" "$PWD/'+file+'"\n');
  chmodSync(command,0o755);
}
console.log(fileURLToPath(target),Math.ceil(page.length/1024)+' KiB');
