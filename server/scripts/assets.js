import {cpSync,mkdirSync,existsSync} from 'node:fs';
const out='public/vendor';mkdirSync(out,{recursive:true});
const files=[['node_modules/chart.js/dist/chart.umd.js','chart.js'],['node_modules/html5-qrcode/html5-qrcode.min.js','scanner.js']];
for(const [src,dst] of files){if(!existsSync(src))throw Error('Missing '+src);cpSync(src,`${out}/${dst}`)}
const font='node_modules/@fontsource/plus-jakarta-sans/files';
for(const w of [400,500,600,700,800])cpSync(`${font}/plus-jakarta-sans-latin-${w}-normal.woff2`,`${out}/jakarta-${w}.woff2`);
if(existsSync('node_modules/lucide-static/icons'))cpSync('node_modules/lucide-static/icons',`${out}/icons`,{recursive:true});
