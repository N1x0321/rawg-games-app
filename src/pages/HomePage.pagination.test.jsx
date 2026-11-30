// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { apiError, stubApi } from '../../tests/stubApi.js';
import HomePage from './HomePage.jsx';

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

const pageOf = (page, hasNext) => ({
  results: [{ slug: `juego-${page}`, name: `Juego ${page}`, platforms: [] }],
  page,
  hasNext,
});
const twoPages = (url) => {
  const page = Number(url.searchParams.get('page'));
  return pageOf(page, page < 2);
};
const button = (name) => screen.getByRole('button', { name });
const search = () => screen.getByTestId('location').textContent;

describe('paginación', () => {
  it('avanza y retrocede reflejando la página en la dirección', async () => {
    const fetchMock = stubApi({ '/api/games': twoPages });
    const user = renderAt();

    expect(await screen.findByText('Juego 1')).toBeTruthy();
    expect(button('Anterior').disabled).toBe(true);

    await user.click(button('Siguiente'));
    expect(await screen.findByText('Juego 2')).toBeTruthy();
    expect(search()).toBe('?page=2');
    expect(fetchMock.mock.lastCall[0]).toContain('page=2');
    expect(button('Siguiente').disabled).toBe(true);

    await user.click(button('Anterior'));
    expect(await screen.findByText('Juego 1')).toBeTruthy();
    expect(search()).toBe('');
  });

  it.each(['abc', '0', '-1', '501'])('trata la página "%s" como la primera', async (value) => {
    stubApi({ '/api/games': twoPages });
    renderAt(`/?page=${value}`);
    expect(await screen.findByText('Juego 1')).toBeTruthy();
  });

  it('ofrece volver a la primera página si la actual no existe', async () => {
    stubApi({
      '/api/games': (url) =>
        url.searchParams.get('page') === '1' ? pageOf(1, false) : apiError('NOT_FOUND', 404),
    });
    const user = renderAt('/?page=9');

    await user.click(await screen.findByRole('button', { name: 'Ir a la primera página' }));
    expect(await screen.findByText('Juego 1')).toBeTruthy();
  });
});

describe('errores', () => {
  it.each([
    ['SERVICE_UNAVAILABLE', 502, /no está disponible/],
    ['NOT_CONFIGURED', 503, /no está disponible/],
    ['RATE_LIMITED', 429, /Espera un minuto/],
    ['UPSTREAM_TIMEOUT', 504, /tarda demasiado/],
    ['UPSTREAM_ERROR', 502, /No se han podido cargar/],
  ])('explica el error %s', async (code, status, message) => {
    stubApi({ '/api/games': () => apiError(code, status) });
    renderAt();
    expect((await screen.findByRole('alert')).textContent).toMatch(message);
  });

  it('explica un fallo de red', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    renderAt();
    expect((await screen.findByRole('alert')).textContent).toMatch(/No hay conexión/);
  });

  it('reintenta y muestra los datos', async () => {
    let calls = 0;
    stubApi({
      '/api/games': () => (++calls === 1 ? apiError('RATE_LIMITED', 429) : pageOf(1, false)),
    });
    const user = renderAt();

    await user.click(await screen.findByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('Juego 1')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
