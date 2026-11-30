// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { apiError, stubApi } from '../../../tests/stubApi.js';
import App from '../../App.jsx';

const summary = { slug: 'portal-2', name: 'Portal 2', platforms: [] };
const routes = {
  '/api/games': { results: [summary], page: 2, hasNext: false },
  '/api/games/portal-2': { ...summary, genres: [], developers: [], publishers: [] },
  '/api/genres': { results: [] },
  '/api/platforms': { results: [] },
};

function Location() {
  const { pathname, search } = useLocation();
  return <output data-testid="location">{pathname + search}</output>;
}

function renderAt(entry) {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <App />
      <Location />
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const location = () => screen.getByTestId('location').textContent;
const back = () => screen.getByRole('link', { name: /Volver al listado/ });

describe('navegación de la ficha', () => {
  it('vuelve al listado conservando búsqueda, filtros y página', async () => {
    stubApi(routes);
    const user = renderAt('/?q=portal&genre=puzzle&platform=1&page=2');

    await user.click(await screen.findByRole('link', { name: /Portal 2/ }));
    expect(location()).toBe('/juego/portal-2');

    await user.click(back());
    expect(location()).toBe('/?q=portal&genre=puzzle&platform=1&page=2');
  });

  it('conserva el destino de vuelta al recargar (estado del historial)', () => {
    stubApi(routes);
    renderAt({ pathname: '/juego/portal-2', state: { from: '?q=portal' } });
    expect(back().getAttribute('href')).toBe('/?q=portal');
  });

  it.each([undefined, { from: 'https://malicioso.example' }, { from: '//malicioso.example' }, { from: 7 }])(
    'vuelve al inicio con el estado %j',
    (state) => {
      stubApi(routes);
      renderAt({ pathname: '/juego/portal-2', state });
      expect(back().getAttribute('href')).toBe('/');
    },
  );

  it('indica que el juego no existe y enlaza al inicio', async () => {
    stubApi({ ...routes, '/api/games/nada': () => apiError('NOT_FOUND', 404) });
    const user = renderAt('/juego/nada');

    expect(await screen.findByRole('heading', { name: 'Juego no encontrado' })).toBeTruthy();
    await user.click(screen.getByRole('link', { name: 'Ir al inicio' }));
    expect(location()).toBe('/');
  });

  it('no consulta un identificador con formato no válido', () => {
    const fetchMock = stubApi(routes);
    renderAt('/juego/NO%20VALIDO');

    expect(screen.getByRole('heading', { name: 'Juego no encontrado' })).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('permite reintentar si falla la ficha', async () => {
    let calls = 0;
    stubApi({
      ...routes,
      '/api/games/portal-2': () =>
        ++calls === 1 ? apiError('UPSTREAM_TIMEOUT', 504) : routes['/api/games/portal-2'],
    });
    const user = renderAt('/juego/portal-2');

    await user.click(await screen.findByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Portal 2' })).toBeTruthy();
  });

  it('muestra una página de error para rutas desconocidas', () => {
    stubApi(routes);
    renderAt('/otra/cosa');
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeTruthy();
  });
});
