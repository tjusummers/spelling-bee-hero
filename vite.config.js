import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from https://<user>.github.io/spelling-bee-hero/ on GitHub Pages.
export default defineConfig({
  base: '/spelling-bee-hero/',
  plugins: [react()],
});
