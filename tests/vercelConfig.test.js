import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
const headers = Object.fromEntries(config.headers[0].headers.map(({ key, value }) => [key, value]));
const rewrite = new RegExp(`^${config.rewrites[0].source}$`);

describe('configuración de despliegue', () => {
  it.each([
    "default-src 'self'",
    "script-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ])('la política de contenido incluye %s', (directive) => {
    expect(headers['Content-Security-Policy']).toContain(directive);
  });

  it('no permite scripts en línea ni orígenes comodín', () => {
    expect(headers['Content-Security-Policy']).not.toMatch(/unsafe-inline|unsafe-eval|\*/);
  });

  it('envía las cabeceras de protección', () => {
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Referrer-Policy']).toBeTruthy();
  });

  it('sirve la aplicación en sus rutas sin ocultar la API', () => {
    expect(rewrite.test('/juego/portal-2')).toBe(true);
    expect(rewrite.test('/api/games')).toBe(false);
  });
});
