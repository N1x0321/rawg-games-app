import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { rawgApiPlugin } from './server/devApi.js';

const PAGES_BASE = '/rawg-games-app/';
// GitHub Pages no permite cabeceras propias: la política de contenido va en la página.
const PAGES_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";

const pagesCsp = () => ({
  name: 'pages-csp',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: PAGES_CSP }, injectTo: 'head' },
  ],
});

export default defineConfig(({ mode }) => {
  // `pages` compila la demostración estática: datos inventados y sin ninguna clave.
  const demo = mode === 'pages';
  // Se lee solo en el proceso de Node. Sin prefijo VITE_, nunca llega al navegador.
  const env = demo ? {} : loadEnv(mode, process.cwd(), 'RAWG_');

  return {
    base: demo ? PAGES_BASE : '/',
    define: { __DEMO__: JSON.stringify(demo) },
    plugins: [react(), demo ? pagesCsp() : rawgApiPlugin({ env: { RAWG_API_KEY: env.RAWG_API_KEY } })],
    test: {
      // Las pruebas de componentes activan jsdom con `// @vitest-environment jsdom`.
      environment: 'node',
      setupFiles: ['./tests/setup.js'],
      include: ['{src,server,api,tests,scripts}/**/*.test.{js,jsx}'],
    },
  };
});
