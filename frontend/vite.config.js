import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // During development, send every /api call to the backend.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  // Used by "npm test". jsdom is a pretend browser page, so no real browser is needed.
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.jsx'],
    setupFiles: 'tests/setup.js',
    testTimeout: 15_000, // each test opens the whole app, which is slow on a busy computer
  },
});
