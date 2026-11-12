import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Relative base so the built site works at a domain root (Vercel) or under a
// sub-path (the legacy GitHub Pages copy). Routing is hash-based, so no server
// rewrites are needed on either host.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react()],
  server: { port: 5183 },
}));
