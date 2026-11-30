import { vi } from 'vitest';

/**
 * Sustituye `fetch` del navegador. Cada ruta (sin consulta) admite un cuerpo
 * o una función `(url) => cuerpo | Response`.
 */
export function stubApi(routes) {
  const fetchMock = vi.fn(async (path) => {
    const url = new URL(path, 'http://localhost');
    const route = routes[url.pathname];
    if (route === undefined) {
      return Response.json({ error: { code: 'NOT_FOUND' } }, { status: 404 });
    }
    const result = typeof route === 'function' ? await route(url) : route;
    return result instanceof Response ? result : Response.json(result);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

export const apiError = (code, status) => Response.json({ error: { code } }, { status });
