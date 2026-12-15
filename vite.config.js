import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O GitHub Pages serve o projeto em /LifeOS/; localmente a raiz basta.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/LifeOS/' : '/',
  plugins: [react()],
});
