import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { rawgApiPlugin } from './server/devApi.js';

export default defineConfig(({ mode }) => {
  // Se lee solo en el proceso de Node. Sin prefijo VITE_, nunca llega al navegador.
  const { RAWG_API_KEY } = loadEnv(mode, process.cwd(), 'RAWG_');

  return {
    plugins: [react(), rawgApiPlugin({ env: { RAWG_API_KEY } })],
    test: {
      // Las pruebas de componentes activan jsdom con `// @vitest-environment jsdom`.
      environment: 'node',
      setupFiles: ['./tests/setup.js'],
      include: ['{src,server,api,tests,scripts}/**/*.test.{js,jsx}'],
    },
  };
});
