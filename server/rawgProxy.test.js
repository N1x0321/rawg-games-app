import { describe, expect, it, vi } from 'vitest';
import { handleApiRequest } from './rawgProxy.js';

const env = { RAWG_API_KEY: 'CLAVE-FALSA-DE-PRUEBA' };
const json = (body, init) => new Response(JSON.stringify(body), init);

function setup(response = () => json({ count: 0, next: null, results: [] })) {
  const fetchImpl = vi.fn(async (...args) => response(...args));
  const logger = { warn: vi.fn() };
  const call = (route, params = {}, method = 'GET', extra = {}) =>
    handleApiRequest({ method, route, params }, { env, fetchImpl, logger, ...extra });
  return { fetchImpl, logger, call };
}

const sentUrl = (fetchImpl, index = 0) => new URL(fetchImpl.mock.calls[index][0]);

describe('petición a RAWG', () => {
  it('añade la clave en el servidor y ordena por popularidad sin búsqueda', async () => {
    const { call, fetchImpl } = setup();
    const response = await call('games');

    const url = sentUrl(fetchImpl);
    expect(response.status).toBe(200);
    expect(url.origin + url.pathname).toBe('https://api.rawg.io/api/games');
    expect(url.searchParams.get('key')).toBe(env.RAWG_API_KEY);
    expect(url.searchParams.get('ordering')).toBe('-added');
    expect(url.searchParams.get('page')).toBe('1');
    expect(url.searchParams.get('page_size')).toBe('20');
  });

  it('combina búsqueda, género, plataforma y página', async () => {
    const { call, fetchImpl } = setup();
    await call('games', { search: '  zelda ', genre: 'action', platform: '7', page: '3' });

    const params = sentUrl(fetchImpl).searchParams;
    expect(params.get('search')).toBe('zelda');
    expect(params.get('genres')).toBe('action');
    expect(params.get('parent_platforms')).toBe('7');
    expect(params.get('page')).toBe('3');
    expect(params.has('ordering')).toBe(false);
  });

  it('ignora una clave, un tamaño de página o parámetros no previstos', async () => {
    const { call, fetchImpl } = setup();
    await call('games', { key: 'otra', page_size: '40', dates: '2020' });

    const params = sentUrl(fetchImpl).searchParams;
    expect(params.getAll('key')).toEqual([env.RAWG_API_KEY]);
    expect(params.get('page_size')).toBe('20');
    expect(params.has('dates')).toBe(false);
  });

  it.each([
    ['genres', '/api/genres'],
    ['platforms', '/api/platforms/lists/parents'],
  ])('usa la ruta fija de %s', async (route, path) => {
    const { call, fetchImpl } = setup();
    await call(route);
    expect(sentUrl(fetchImpl).pathname).toBe(path);
  });

  it('sigue una única redirección de identificador', async () => {
    const responses = [json({ redirect: true, slug: 'nuevo' }), json({ slug: 'nuevo', name: 'Nuevo' })];
    const { call, fetchImpl } = setup(() => responses.shift());
    const response = await call('game', { id: 'viejo' });

    expect(response.status).toBe(200);
    expect(sentUrl(fetchImpl, 1).pathname).toBe('/api/games/nuevo');
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});

describe('validación de entradas', () => {
  it.each([
    ['página no numérica', 'games', { page: 'abc' }],
    ['página cero', 'games', { page: '0' }],
    ['página fuera de rango', 'games', { page: '501' }],
    ['parámetro repetido', 'games', { page: ['1', '2'] }],
    ['búsqueda demasiado larga', 'games', { search: 'a'.repeat(101) }],
    ['género con caracteres no permitidos', 'games', { genre: 'action&key=x' }],
    ['plataforma no numérica', 'games', { platform: 'pc' }],
    ['identificador ausente', 'game', {}],
    ['identificador con recorrido de rutas', 'game', { id: '../users' }],
    ['identificador con consulta', 'game', { id: 'zelda?key=x' }],
  ])('responde 400 sin llamar a RAWG: %s', async (_label, route, params) => {
    const { call, fetchImpl } = setup();
    const response = await call(route, params);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_REQUEST');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('acepta los límites exactos', async () => {
    const { call } = setup();
    const response = await call('games', { page: '500', search: 'a'.repeat(100) });
    expect(response.status).toBe(200);
  });

  it.each(['POST', 'PUT', 'DELETE', 'HEAD'])('responde 405 a %s', async (method) => {
    const { call, fetchImpl } = setup();
    const response = await call('games', {}, method);

    expect(response.status).toBe(405);
    expect(response.headers.Allow).toBe('GET');
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('responde 404 a una ruta desconocida', async () => {
    const { call, fetchImpl } = setup();
    expect((await call('users')).status).toBe(404);
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('errores', () => {
  it.each([undefined, '', '   '])('responde 503 si la clave es %j', async (value) => {
    const fetchImpl = vi.fn();
    const response = await handleApiRequest(
      { method: 'GET', route: 'games' },
      { env: { RAWG_API_KEY: value }, fetchImpl, logger: { warn: vi.fn() } },
    );

    expect(response.status).toBe(503);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    [401, 502, 'SERVICE_UNAVAILABLE'],
    [403, 502, 'SERVICE_UNAVAILABLE'],
    [404, 404, 'NOT_FOUND'],
    [429, 429, 'RATE_LIMITED'],
    [500, 502, 'UPSTREAM_ERROR'],
    [503, 502, 'UPSTREAM_ERROR'],
  ])('traduce el %i de RAWG a %i %s', async (upstreamStatus, status, code) => {
    const { call } = setup(() => json({ error: 'detalle interno' }, { status: upstreamStatus }));
    const response = await call('games');

    expect(response.status).toBe(status);
    expect(response.body.error.code).toBe(code);
    expect(JSON.stringify(response.body)).not.toContain('detalle interno');
    expect(response.headers['Cache-Control']).toBe('no-store');
  });

  it.each([
    ['30', '30'],
    [null, '60'],
    ['mañana', '60'],
  ])('envía Retry-After válido cuando RAWG manda %j', async (received, expected) => {
    const headers = received && /^\d+$/.test(received) ? { 'retry-after': received } : {};
    const { call } = setup(() => json({}, { status: 429, headers }));
    expect((await call('games')).headers['Retry-After']).toBe(expected);
  });

  it('responde 504 cuando se agota el tiempo', async () => {
    const waitForAbort = (_url, { signal }) =>
      new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
    const { call } = setup(waitForAbort);
    const response = await call('games', {}, 'GET', { timeoutMs: 5 });

    expect(response.status).toBe(504);
  });

  it.each([
    [
      'fallo de red',
      () => {
        throw new TypeError('fetch failed');
      },
    ],
    ['JSON inválido', () => new Response('<html>')],
  ])('responde 502 ante %s', async (_label, upstream) => {
    const { call } = setup(upstream);
    expect((await call('games')).status).toBe(502);
  });

  it('solo cachea respuestas correctas', async () => {
    const { call } = setup();
    expect((await call('games')).headers['Cache-Control']).toContain('s-maxage=300');
  });
});
