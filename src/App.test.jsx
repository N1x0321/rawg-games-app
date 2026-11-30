// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { stubApi } from '../tests/stubApi.js';
import App from './App.jsx';

describe('App', () => {
  it('muestra la página principal', async () => {
    stubApi({ '/api/games': { results: [], page: 1, hasNext: false } });
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Juegos populares' })).toBeTruthy();
  });
});
