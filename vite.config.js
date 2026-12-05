import { defineConfig } from 'vite';

// base: './' keeps the build portable (GitHub Pages, subfolders, static hosts).
export default defineConfig({
  base: './',
  server: { host: true },
});
