import { describe, expect, it } from 'vitest';
import { safeExternalUrl, safeImageUrl } from './safeUrl.js';

describe('safeImageUrl', () => {
  it('acepta imágenes HTTPS de RAWG', () => {
    const url = 'https://media.rawg.io/media/games/a.jpg';
    expect(safeImageUrl(url)).toBe(url);
  });

  it.each([
    'http://media.rawg.io/media/games/a.jpg',
    'https://malicioso.example/a.jpg',
    'https://media.rawg.io.malicioso.example/a.jpg',
    'https://media.rawg.io@malicioso.example/a.jpg',
    'https://usuario:clave@media.rawg.io/a.jpg',
    '//media.rawg.io/a.jpg',
    '/a.jpg',
    'javascript:alert(1)',
    'data:image/svg+xml,<svg onload=alert(1)>',
    '',
    null,
    undefined,
    42,
  ])('rechaza %j', (value) => {
    expect(safeImageUrl(value)).toBeNull();
  });
});

describe('safeExternalUrl', () => {
  it.each(['https://example.com/', 'http://example.com/juego'])('acepta %s', (url) => {
    expect(safeExternalUrl(url)).toBe(url);
  });

  it.each([
    'javascript:alert(1)',
    ' JavaScript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'example.com',
    '',
    null,
  ])('rechaza %j', (value) => {
    expect(safeExternalUrl(value)).toBeNull();
  });
});
