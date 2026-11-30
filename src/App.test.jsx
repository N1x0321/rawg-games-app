// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App.jsx';

describe('App', () => {
  it('muestra el título principal', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Catálogo de videojuegos' })).toBeTruthy();
  });
});
