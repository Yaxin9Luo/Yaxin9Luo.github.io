import {defineConfig} from 'vite';
import {boardMoments} from './src/board-moments/plugin.mjs';
import {fileURLToPath} from 'node:url';
import {reviewCapturePlugin} from './review-capture-plugin.js';
import {blogPagesPlugin} from './blog-pages-plugin.js';
import {cp,readdir} from 'node:fs/promises';
// Muye's key figures fetch their atlases by names made at run time, from the folder their own code is served from
// (src/muye2/art/puppets/imagegen/figures.js): in a build that folder is assets/, so the files are copied there.
const muyeFiguresPlugin=()=>{let out='dist';return{name:'muye-figures',apply:'build',configResolved(c){out=c.build.outDir;},async closeBundle(){const from=fileURLToPath(new URL('./src/muye2/art/puppets/imagegen/',import.meta.url)),to=fileURLToPath(new URL(`./${out}/assets/`,import.meta.url));for(const f of await readdir(from))if(/\.(json|webp)$/.test(f))await cp(from+f,to+f);}};};
export default defineConfig({plugins:[boardMoments(),reviewCapturePlugin(),blogPagesPlugin(),muyeFiguresPlugin()],build:{rolldownOptions:{input:{main:fileURLToPath(new URL('./index.html',import.meta.url)),blog:fileURLToPath(new URL('./blog/index.html',import.meta.url)),studio:fileURLToPath(new URL('./asset-studio.html',import.meta.url)),review:fileURLToPath(new URL('./quality-review.html',import.meta.url)),exhibit:fileURLToPath(new URL('./exhibit-studio.html',import.meta.url)),companions:fileURLToPath(new URL('./companion-studio.html',import.meta.url)),herbarium:fileURLToPath(new URL('./herbarium-studio.html',import.meta.url)),fauna:fileURLToPath(new URL('./fauna-studio.html',import.meta.url)),museum:fileURLToPath(new URL('./yuanmingyuan.html',import.meta.url)),museumReader:fileURLToPath(new URL('./museum-reader.html',import.meta.url)),museumStudio:fileURLToPath(new URL('./yuanmingyuan-studio.html',import.meta.url)),muye:fileURLToPath(new URL('./muye.html',import.meta.url)),muyeClassic:fileURLToPath(new URL('./muye-classic.html',import.meta.url))}}}});
