// @vitest-environment jsdom
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { stubApi } from '../../../tests/stubApi.js';
import HomePage from '../../pages/HomePage.jsx';
import { SEARCH_DELAY_MS } from './limits.js';

let navigate;

function Location() {
  // eslint-disable-next-line react-hooks/globals -- las pruebas necesitan navegar desde fuera
  navigate = useNavigate();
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

const resultsFor = (name) => ({ results: [{ slug: 'x', name, platforms: [] }], page: 1, hasNext: false });
const byQuery = (url) => resultsFor(`Resultado ${url.searchParams.get('search') ?? 'popular'}`);
const gameCalls = (fetchMock) =>
  fetchMock.mock.calls.map(([path]) => path).filter((path) => path.startsWith('/api/games'));
const box = () => screen.getByRole('searchbox', { name: 'Buscar por nombre' });
const pause = () => act(() => new Promise((resolve) => setTimeout(resolve, SEARCH_DELAY_MS + 100)));

describe('búsqueda', () => {
  it('hace una sola consulta tras escribir varias letras', async () => {
    const fetchMock = stubApi({ '/api/games': byQuery });
    const user = renderAt();
    await screen.findByText('Resultado popular');

    await user.type(box(), 'zelda');
    expect(gameCalls(fetchMock)).toHaveLength(1);

    expect(await screen.findByText('Resultado zelda')).toBeTruthy();
    expect(gameCalls(fetchMock)).toEqual(['/api/games', '/api/games?search=zelda']);
  });

  it('consulta al momento al pulsar Enter y no repite la consulta', async () => {
    const fetchMock = stubApi({ '/api/games': byQuery });
    const user = renderAt();

    await user.type(box(), 'hades{Enter}');
    expect(await screen.findByText('Resultado hades')).toBeTruthy();
    await pause();
    expect(gameCalls(fetchMock)).toHaveLength(2);
  });

  it('descarta la respuesta de una consulta anterior que llega tarde', async () => {
    let releaseSlow;
    const fetchMock = stubApi({
      '/api/games': (url) =>
        url.searchParams.get('search') === 'lenta'
          ? new Promise((resolve) => {
              releaseSlow = () => resolve(resultsFor('Resultado lenta'));
            })
          : byQuery(url),
    });
    const user = renderAt();

    await user.type(box(), 'lenta{Enter}');
    await user.clear(box());
    await user.type(box(), 'nueva{Enter}');
    expect(await screen.findByText('Resultado nueva')).toBeTruthy();

    await act(async () => releaseSlow());
    expect(screen.queryByText('Resultado lenta')).toBeNull();
    expect(screen.getByText('Resultado nueva')).toBeTruthy();
    const slowCall = fetchMock.mock.calls.find(([path]) => path.includes('lenta'));
    expect(slowCall[1].signal.aborted).toBe(true);
  });

  it('vuelve a la página 1 al cambiar el texto', async () => {
    stubApi({ '/api/games': byQuery });
    const user = renderAt('/?page=3');

    await user.type(box(), 'celeste{Enter}');
    expect(screen.getByTestId('location').textContent).toBe('?q=celeste');
  });

  it('sincroniza el texto si la dirección cambia desde fuera y cancela lo pendiente', async () => {
    const fetchMock = stubApi({ '/api/games': byQuery });
    const user = renderAt('/?q=portal');
    expect(box().value).toBe('portal');

    await user.type(box(), ' 2');
    await act(() => navigate('/?q=otro'));
    await pause();

    expect(box().value).toBe('otro');
    expect(screen.getByTestId('location').textContent).toBe('?q=otro');
    expect(gameCalls(fetchMock).some((path) => path.includes('portal+2'))).toBe(false);
  });

  it('conserva el espacio mientras se sigue escribiendo', async () => {
    stubApi({ '/api/games': byQuery });
    const user = renderAt();

    await user.type(box(), 'the ');
    await pause();
    expect(box().value).toBe('the ');
  });

  it('trata como texto una búsqueda con marcado', async () => {
    const attack = '<script>alert(1)</script>';
    const fetchMock = stubApi({ '/api/games': byQuery });
    renderAt(`/?q=${encodeURIComponent(attack)}`);

    expect(await screen.findByText(`Resultado ${attack}`)).toBeTruthy();
    expect(document.querySelector('script')).toBeNull();
    expect(new URL(gameCalls(fetchMock)[0], 'http://localhost').searchParams.get('search')).toBe(attack);
  });
});
