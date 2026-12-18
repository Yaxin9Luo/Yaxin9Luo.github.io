// Render only the transparent whale for browsers with software WebGL.
// The paper boundary, viewport, light, particles and both shoals remain live.
// Usage: FFMPEG=/path/to/ffmpeg node scripts/bake-board-whale.mjs
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const dir=new URL('../src/board-moments/',import.meta.url);
const source=file=>readFile(new URL(file,dir),'utf8');
const inline=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
// Close one period of roll and two periods of thrust in ten seconds.
const shader=(await source('whale.js')).replace('./draw.js',inline(await source('draw.js')))
  .replaceAll('t*1.3','t*1.25663706').replace('.94*t','1.25663706*t').replace('t*.94','t*1.25663706')
  .replace(/t\*\.(74|79|36|67|52|96)/g,'t*.62831853')
  .replace('t=motion.x;\n  vec2 p=', 't=3.+2.8*sin(.62831853*motion.x);\n  vec2 p=');
const browser=await chromium.launch({channel:'chrome'});
let encoder;
try{
  const page=await browser.newPage();
  await page.evaluate(async url=>{
    const {cetacean}=await import(url);
    const sheet=document.createElement('canvas');sheet.width=1008;sheet.height=728;
    const model=cetacean(sheet);
    if(!model)throw Error('A hardware GL context is required to generate the whale.');
    window.frame=(t,format='image/png')=>{
      model.draw(t+.25,0,0,1.01);
      return sheet.toDataURL(format,.94).split(',')[1];
    };
  },inline(shader));
  const still=await page.evaluate(()=>window.frame(0,'image/webp'));
  await writeFile(new URL('art/pilot.webp',dir),Buffer.from(still,'base64'));
  encoder=spawn(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','png','-i','pipe:0',
    '-an','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-b:v','0','-crf','30','-deadline','good','-row-mt','1',
    '-cpu-used','4','-threads','5','-auto-alt-ref','0','-g','120','-y',fileURLToPath(new URL('art/humpback.webm',dir))],
    {stdio:['pipe','ignore','inherit']});
  const done=once(encoder,'close');
  for(let i=0;i<240;i++){
    const frame=Buffer.from(await page.evaluate(t=>window.frame(t),i/24),'base64');
    if(!encoder.stdin.write(frame))await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();
  if((await done)[0]!==0)throw Error('VP9 encoder failed');
  console.log('240 frames of the humpback, with transparent fins');
}finally{if(encoder&&!encoder.killed&&encoder.exitCode===null)encoder.kill();await browser.close()}
