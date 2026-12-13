import { defineConfig } from 'vite';

// base './' = every asset URL is relative, so the build works from any GitHub Pages
// repository path (https://USER.github.io/REPO/) as well as a custom domain or a local folder.
export default defineConfig({
  base: './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 900 },
});
