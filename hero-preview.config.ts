// node node_modules/vite/bin/vite.js --config hero-preview.config.ts
import {defineConfig, mergeConfig} from 'vite';
import site from './vite.config.ts';

export default defineConfig(async env => mergeConfig(await site(env), {
  cacheDir: 'node_modules/.vite-hero',
  server: {host:'127.0.0.1', port:5338, strictPort:false},
}));
