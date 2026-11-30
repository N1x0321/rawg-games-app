// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import GameGrid from './GameGrid.jsx';

const complete = {
  slug: 'portal-2',
  name: 'Portal 2',
  image: 'https://media.rawg.io/media/games/portal.jpg',
  metacritic: 95,
  platforms: ['PC', 'PlayStation'],
};

function renderGame(game) {
  return render(
    <MemoryRouter>
      <GameGrid games={[game]} />
    </MemoryRouter>,
  );
}

describe('tarjeta de videojuego', () => {
  it('muestra portada, nombre, nota, plataformas y enlaza a la ficha', () => {
    const { container } = renderGame(complete);

    expect(screen.getByRole('heading', { name: 'Portal 2' })).toBeTruthy();
    expect(screen.getByText('Metacritic 95')).toBeTruthy();
    expect(screen.getByText('PC · PlayStation')).toBeTruthy();
    expect(screen.getByRole('link').getAttribute('href')).toBe('/juego/portal-2');
    expect(container.querySelector('img').getAttribute('src')).toBe(complete.image);
  });

  it('sustituye los datos ausentes por indicadores neutros', () => {
    const { container } = renderGame({ slug: 'x', name: 'X', image: null, metacritic: null, platforms: [] });

    expect(screen.getByText('Sin imagen')).toBeTruthy();
    expect(screen.getByText('Sin nota')).toBeTruthy();
    expect(screen.getByText('Plataformas sin datos')).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
  });

  it('distingue una nota 0 de la ausencia de nota', () => {
    renderGame({ ...complete, metacritic: 0 });
    expect(screen.getByText('Metacritic 0')).toBeTruthy();
  });

  it('pinta como texto un nombre y plataformas con marcado malicioso', () => {
    const attack = '<img src=x onerror=alert(1)>';
    const { container } = renderGame({ ...complete, image: null, name: attack, platforms: ['<script>x</script>'] });

    expect(screen.getByRole('heading').textContent).toBe(attack);
    expect(screen.getByText('<script>x</script>')).toBeTruthy();
    expect(container.querySelector('img, script')).toBeNull();
  });

  it('no carga imágenes de orígenes no permitidos', () => {
    const { container } = renderGame({ ...complete, image: 'https://malicioso.example/a.jpg' });

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('Sin imagen')).toBeTruthy();
  });

  it('muestra el marcador si la imagen falla al cargar', () => {
    const { container } = renderGame(complete);
    fireEvent.error(container.querySelector('img'));
    expect(screen.getByText('Sin imagen')).toBeTruthy();
  });
});
