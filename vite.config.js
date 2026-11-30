import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Las pruebas de componentes activan jsdom con `// @vitest-environment jsdom`.
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    include: ['{src,server,api,tests,scripts}/**/*.test.{js,jsx}'],
  },
});
