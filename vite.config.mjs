import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({
 root:resolve('client'),
 publicDir:false,
 build:{outDir:resolve('dist'),emptyOutDir:true,assetsDir:'react-assets'},
 esbuild:{jsx:'automatic'},
});
