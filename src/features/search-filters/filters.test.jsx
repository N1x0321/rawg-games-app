// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { apiError, stubApi } from '../../../tests/stubApi.js';
import HomePage from '../../pages/HomePage.jsx';

function Location() {
  return <output data-testid="location">{useLocation().search}</output>;
}

function renderAt(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <HomePage />
      <Location />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const routes = {
  '/api/games': { results: [{ slug: 'x', name: 'Juego X', platforms: [] }], page: 1, hasNext: false },
  '/api/genres': { results: [{ id: 4, name: 'Action', slug: 'action' }] },
  '/api/platforms': { results: [{ id: 7, name: 'Nintendo', slug: 'nintendo' }] },
};

const select = (name) => screen.getByRole('combobox', { name });
const lastGamesQuery = (fetchMock) => {
  const paths = fetchMock.mock.calls.map(([path]) => path).filter((path) => path.startsWith('/api/games'));
  return Object.fromEntries(new URL(paths.at(-1), 'http://localhost').searchParams);
};
const loaded = () => screen.findByRole('option', { name: 'Nintendo' });

describe('filtros', () => {
  it('combina género, plataforma y búsqueda, volviendo a la página 1', async () => {
    const fetchMock = stubApi(routes);
    const user = renderAt('/?q=zelda&page=3');
    await loaded();

    await user.selectOptions(select('Género'), 'action');
    expect(lastGamesQuery(fetchMock)).toEqual({ search: 'zelda', genre: 'action' });

    await user.selectOptions(select('Plataforma'), '7');
    expect(lastGamesQuery(fetchMock)).toEqual({ search: 'zelda', genre: 'action', platform: '7' });
    expect(screen.getByTestId('location').textContent).toBe('?q=zelda&genre=action&platform=7');
  });

  it('quita un filtro al elegir "Todos"', async () => {
    const fetchMock = stubApi(routes);
    const user = renderAt('/?genre=action&platform=7');
    await loaded();

    await user.selectOptions(select('Género'), '');
    expect(lastGamesQuery(fetchMock)).toEqual({ platform: '7' });
  });

  it('restablece todos los criterios', async () => {
    stubApi(routes);
    const user = renderAt('/?q=zelda&genre=action&platform=7&page=2');

    await user.click(screen.getByRole('button', { name: 'Restablecer' }));

    expect(screen.getByTestId('location').textContent).toBe('');
    expect(screen.getByRole('searchbox').value).toBe('');
    expect(screen.queryByRole('button', { name: 'Restablecer' })).toBeNull();
  });

  it('recupera el estado completo al abrir o recargar una dirección filtrada', async () => {
    const fetchMock = stubApi({
      ...routes,
      '/api/games': { ...routes['/api/games'], page: 2 },
    });
    renderAt('/?q=zelda&genre=action&platform=7&page=2');
    await loaded();

    expect(screen.getByRole('searchbox').value).toBe('zelda');
    expect(select('Género').value).toBe('action');
    expect(select('Plataforma').value).toBe('7');
    expect(await screen.findByText('Página 2')).toBeTruthy();
    expect(lastGamesQuery(fetchMock)).toEqual({ search: 'zelda', genre: 'action', platform: '7', page: '2' });
  });

  it('informa si no hay resultados y permite limpiar', async () => {
    stubApi({
      ...routes,
      '/api/games': (url) =>
        url.searchParams.has('search') ? { results: [], page: 1, hasNext: false } : routes['/api/games'],
    });
    const user = renderAt('/?q=nada');

    expect(await screen.findByText(/No hay juegos que coincidan/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Limpiar búsqueda y filtros' }));

    expect(await screen.findByText('Juego X')).toBeTruthy();
    expect(screen.getByTestId('location').textContent).toBe('');
  });

  it('ignora filtros no válidos escritos en la dirección', async () => {
    const fetchMock = stubApi(routes);
    renderAt('/?genre=../x&platform=pc');
    await loaded();

    expect(lastGamesQuery(fetchMock)).toEqual({});
  });

  it('mantiene el listado si fallan los filtros y permite recargarlos', async () => {
    let calls = 0;
    stubApi({
      ...routes,
      '/api/genres': () => (++calls === 1 ? apiError('UPSTREAM_ERROR', 502) : routes['/api/genres']),
    });
    const user = renderAt();

    expect(await screen.findByText('Juego X')).toBeTruthy();
    expect(await screen.findByText(/Los filtros no están disponibles/)).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Recargar filtros' }));
    expect(await screen.findByRole('option', { name: 'Action' })).toBeTruthy();
    expect(screen.queryByText(/Los filtros no están disponibles/)).toBeNull();
  });
});
