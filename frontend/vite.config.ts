import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  cacheDir: '.vite-cache',
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': process.env.VITE_PROXY_TARGET ?? 'http://backend:3000' } },
});
