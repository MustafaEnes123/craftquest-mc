import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'esnext'
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8080'
    }
  }
});
