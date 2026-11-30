import { createServer } from 'node:http';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import platforms from '../api/platforms.js';
import { createApiMiddleware } from './devApi.js';

const fetchImpl = vi.fn(async (url) =>
  new Response(JSON.stringify(url.pathname.endsWith('/portal-2') ? { slug: 'portal-2', name: 'Portal 2' } : { results: [] })),
);

let server;
let base;

beforeAll(async () => {
  const middleware = createApiMiddleware({
    env: { RAWG_API_KEY: 'CLAVE-FALSA-DE-PRUEBA' },
    fetchImpl,
    logger: { warn() {} },
  });
  server = createServer((req, res) =>
    middleware(req, res, () => {
      res.statusCode = 299;
      res.end('aplicación');
    }),
  );
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

afterAll(() => server.close());

describe('middleware de desarrollo', () => {
  it.each(['/api/games', '/api/games/portal-2', '/api/genres', '/api/platforms'])('atiende %s', async (path) => {
    const response = await fetch(base + path);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
  });

  it('deja pasar el resto de rutas a la aplicación', async () => {
    expect((await fetch(`${base}/juego/portal-2`)).status).toBe(299);
  });

  it('valida parámetros repetidos y rutas desconocidas', async () => {
    expect((await fetch(`${base}/api/games?page=1&page=2`)).status).toBe(400);
    expect((await fetch(`${base}/api/otra`)).status).toBe(404);
    expect((await fetch(`${base}/api/games`, { method: 'POST' })).status).toBe(405);
  });
});

describe('función serverless', () => {
  it('responde con el formato de Node y sin clave configurada indica 503', async () => {
    vi.stubEnv('RAWG_API_KEY', '');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = { setHeader: vi.fn(), end: vi.fn() };

    await platforms({ method: 'GET', query: {} }, res);

    expect(res.statusCode).toBe(503);
    expect(JSON.parse(res.end.mock.calls[0][0]).error.code).toBe('NOT_CONFIGURED');
    warn.mockRestore();
    vi.unstubAllEnvs();
  });
});
