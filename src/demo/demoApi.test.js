import { describe, expect, it } from 'vitest';
import { demoJson } from './demoApi.js';

describe('datos de demostración', () => {
  it('pagina de 20 en 20', () => {
    const first = demoJson('/api/games');
    const second = demoJson('/api/games?page=2');

    expect(first).toMatchObject({ page: 1, hasNext: true, count: 24 });
    expect(first.results).toHaveLength(20);
    expect(second).toMatchObject({ page: 2, hasNext: false });
    expect(second.results).toHaveLength(4);
    expect(demoJson('/api/games?page=3')).toBeNull();
  });

  it('busca sin distinguir mayúsculas ni tildes', () => {
    expect(demoJson('/api/games?search=ORBITA').results.map(({ name }) => name)).toEqual(['Órbita Perdida']);
    expect(demoJson('/api/games?search=nada').results).toEqual([]);
  });

  it('combina los filtros que ofrece', () => {
    const [genre] = demoJson('/api/genres').results;
    const [platform] = demoJson('/api/platforms').results;
    const { results } = demoJson(`/api/games?genre=${genre.slug}&platform=${platform.id}`);

    expect(results.length).toBeGreaterThan(0);
    expect(results.every((game) => game.platforms.includes(platform.name))).toBe(true);
  });

  it('entrega una ficha por cada juego del listado', () => {
    for (const { slug, name } of demoJson('/api/games').results) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      expect(demoJson(`/api/games/${slug}`).name).toBe(name);
    }
    expect(demoJson('/api/games/no-existe')).toBeNull();
  });

  it('no imita datos externos: sin imágenes ni enlaces', () => {
    const game = demoJson('/api/games/faro-de-medianoche');
    expect(game).toMatchObject({ image: null, website: null });
    expect(game.description).toContain('inventado');
  });
});
