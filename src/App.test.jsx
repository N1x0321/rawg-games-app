// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { stubApi } from '../tests/stubApi.js';
import App from './App.jsx';

const game = { slug: 'portal-2', name: 'Portal 2', platforms: ['PC'], metacritic: 95, image: null };

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  beforeEach(() => {
    stubApi({
      '/api/games': { results: [game], page: 1, hasNext: false },
      '/api/genres': { results: [] },
      '/api/platforms': { results: [] },
    });
  });

  it('muestra un estado de carga y después los juegos populares', async () => {
    renderApp();

    expect(screen.getByRole('status').textContent).toBe('Cargando juegos…');
    expect(await screen.findByRole('heading', { name: 'Portal 2' })).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('atribuye los datos a RAWG con un enlace seguro', () => {
    renderApp();
    const link = screen.getByRole('link', { name: 'RAWG' });

    expect(link.getAttribute('href')).toBe('https://rawg.io/');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('recuerda la vista compacta', async () => {
    const first = renderApp();
    const toggle = () => screen.getByRole('button', { name: 'Vista compacta' });
    expect(toggle().getAttribute('aria-pressed')).toBe('false');

    await userEvent.click(toggle());
    expect(toggle().getAttribute('aria-pressed')).toBe('true');

    first.unmount();
    renderApp();
    expect(toggle().getAttribute('aria-pressed')).toBe('true');
  });
});
