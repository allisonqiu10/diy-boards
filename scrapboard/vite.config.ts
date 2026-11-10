import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Relative base so the built site works from any sub-path (e.g. GitHub Pages
// at /info-303-project/). Routing is hash-based, so no server rewrites are needed.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react()],
  server: { port: 5183 },
}));
