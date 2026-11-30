import { describe, expect, it, vi } from 'vitest';
import { handleApiRequest } from './rawgProxy.js';

const KEY = 'CLAVE-FALSA-DE-PRUEBA';
const leakingUrl = `https://api.rawg.io/api/games?key=${KEY}&page=2`;
const json = (body, init) => new Response(JSON.stringify(body), init);

const game = {
  id: 1,
  slug: 'portal-2',
  name: 'Portal 2',
  background_image: 'https://media.rawg.io/media/games/portal.jpg',
  metacritic: 95,
  released: '2011-04-18',
  parent_platforms: [{ platform: { id: 1, name: 'PC' } }],
  platforms: [{ platform: { id: 4, name: 'PC' } }],
  genres: [{ name: 'Puzzle' }],
  developers: [{ name: 'Valve' }],
  publishers: [{ name: 'Valve' }],
  description: '<p>HTML</p>',
  description_raw: 'Texto plano',
  website: 'https://example.com',
  campo_interno: leakingUrl,
};

async function run(route, upstream, params = {}) {
  const logger = { warn: vi.fn() };
  const response = await handleApiRequest(
    { method: 'GET', route, params },
    { env: { RAWG_API_KEY: KEY }, fetchImpl: async () => upstream(), logger },
  );
  return { response, logged: JSON.stringify(logger.warn.mock.calls) };
}

describe('la clave nunca sale del servidor', () => {
  it('convierte next y previous en hasNext', async () => {
    const { response } = await run('games', () =>
      json({ count: 40, next: leakingUrl, previous: leakingUrl, results: [game] }),
    );

    expect(response.body).toMatchObject({ count: 40, page: 1, hasNext: true });
    expect(response.body).not.toHaveProperty('next');
    expect(response.body).not.toHaveProperty('previous');
    expect(JSON.stringify(response)).not.toContain(KEY);
  });

  it('no ofrece página siguiente al llegar al tope', async () => {
    const { response } = await run('games', () => json({ next: leakingUrl, results: [] }), { page: '500' });
    expect(response.body.hasNext).toBe(false);
  });

  it('entrega solo los campos previstos de la ficha, con la descripción en texto plano', async () => {
    const { response } = await run('game', () => json(game), { id: 'portal-2' });

    expect(Object.keys(response.body).sort()).toEqual(
      [
        'description',
        'developers',
        'genres',
        'id',
        'image',
        'metacritic',
        'name',
        'platforms',
        'publishers',
        'released',
        'slug',
        'website',
      ].sort(),
    );
    expect(response.body.description).toBe('Texto plano');
    expect(JSON.stringify(response)).not.toContain(KEY);
  });

  it.each([
    [
      'excepción de red con la URL',
      () => {
        throw new TypeError(`fetch failed: ${leakingUrl}`);
      },
    ],
    ['cuerpo de error con la URL', () => json({ error: leakingUrl }, { status: 500 })],
    ['respuesta que no es JSON', () => new Response(leakingUrl)],
    ['forma inesperada', () => json({ detail: leakingUrl })],
  ])('no la expone ni la registra ante %s', async (_label, upstream) => {
    const { response, logged } = await run('games', upstream);

    expect(response.status).toBe(502);
    expect(JSON.stringify(response)).not.toContain(KEY);
    expect(logged).not.toContain(KEY);
  });

  it('tolera datos ausentes y descarta entradas sin nombre o identificador válido', async () => {
    const { response } = await run('games', () =>
      json({ results: [{ slug: 'solo', name: 'Solo' }, { slug: '../mal', name: 'Mal' }, { slug: 'sin-nombre' }, null] }),
    );

    expect(response.body.results).toEqual([
      { id: null, slug: 'solo', name: 'Solo', image: null, metacritic: null, released: null, platforms: [] },
    ]);
  });

  it('reduce géneros y plataformas a id, nombre y slug', async () => {
    const { response } = await run('genres', () =>
      json({ next: leakingUrl, results: [{ id: 4, name: 'Action', slug: 'action', games: [] }, { id: 'x' }] }),
    );

    expect(response.body).toEqual({ results: [{ id: 4, name: 'Action', slug: 'action' }] });
  });
});
