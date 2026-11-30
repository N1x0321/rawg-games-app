// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { stubApi } from '../../../tests/stubApi.js';
import App from '../../App.jsx';
import { formatDate } from './formatDate.js';

const game = {
  slug: 'portal-2',
  name: 'Portal 2',
  image: null,
  metacritic: 95,
  released: '2011-04-18',
  platforms: ['PC', 'Xbox 360'],
  genres: ['Puzzle'],
  developers: ['Valve'],
  publishers: [],
  description: 'Primer párrafo.\n\nSegundo párrafo.',
  website: 'https://example.com/',
};

function renderGame(overrides = {}) {
  const fetchMock = stubApi({ '/api/games/portal-2': { ...game, ...overrides } });
  const view = render(
    <MemoryRouter initialEntries={['/juego/portal-2']}>
      <App />
    </MemoryRouter>,
  );
  return { ...view, fetchMock };
}

const loaded = () => screen.findByRole('heading', { level: 1, name: 'Portal 2' });

describe('ficha de detalle', () => {
  it('muestra la información del juego al abrir su dirección', async () => {
    const { fetchMock } = renderGame();
    await loaded();

    expect(fetchMock.mock.calls[0][0]).toBe('/api/games/portal-2');
    expect(screen.getByText('Metacritic 95')).toBeTruthy();
    expect(screen.getByText('18 de abril de 2011')).toBeTruthy();
    expect(screen.getByText('PC, Xbox 360')).toBeTruthy();
    expect(screen.getByText('Sin datos')).toBeTruthy();
    expect(screen.getByText('Primer párrafo.')).toBeTruthy();
    expect(screen.getByText('Segundo párrafo.')).toBeTruthy();
    expect(document.title).toBe('Portal 2 · Catálogo de videojuegos');
  });

  it('no interpreta HTML ni scripts de la descripción', async () => {
    const attack = '<img src=x onerror=alert(1)><script>alert(2)</script><b>negrita</b>';
    const { container } = renderGame({ description: attack });
    await loaded();

    expect(screen.getByText(attack)).toBeTruthy();
    expect(container.querySelector('img, script, b')).toBeNull();
  });

  it('abre la web oficial sin dar acceso a la página de origen', async () => {
    renderGame();
    await loaded();
    const link = screen.getByRole('link', { name: /Web oficial/ });

    expect(link.getAttribute('href')).toBe('https://example.com/');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it.each(['javascript:alert(1)', 'data:text/html,x', '', null])('no enlaza la web %j', async (website) => {
    renderGame({ website });
    await loaded();
    expect(screen.queryByRole('link', { name: /Web oficial/ })).toBeNull();
  });
});

describe('formatDate', () => {
  it.each([null, undefined, '', 'mañana', '2020-13-40'])('indica que no hay fecha para %j', (value) => {
    expect(formatDate(value)).toBe('Sin fecha');
  });
});
