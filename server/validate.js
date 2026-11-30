export const PAGE_SIZE = 20;
export const MAX_PAGE = 500;
export const MAX_SEARCH_LENGTH = 100;
export const ID_PATTERN = /^[a-z0-9-]{1,100}$/;
const SLUG_PATTERN = /^[a-z0-9-]{1,50}$/;

export class InvalidRequestError extends Error {}
export class UnknownRouteError extends Error {}

/** Devuelve el valor de un parámetro; rechaza parámetros repetidos o no textuales. */
function single(params, name) {
  const value = params[name];
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string') throw new InvalidRequestError(name);
  return value;
}

function integer(value, name, max) {
  if (!/^\d{1,4}$/.test(value)) throw new InvalidRequestError(name);
  const number = Number(value);
  if (number < 1 || number > max) throw new InvalidRequestError(name);
  return number;
}

function gamesRequest(params) {
  const rawPage = single(params, 'page');
  const page = rawPage === undefined ? 1 : integer(rawPage, 'page', MAX_PAGE);
  const search = single(params, 'search')?.trim();
  const genre = single(params, 'genre');
  const platform = single(params, 'platform');

  const query = { page, page_size: PAGE_SIZE };

  if (search) {
    if (search.length > MAX_SEARCH_LENGTH) throw new InvalidRequestError('search');
    query.search = search;
  } else {
    query.ordering = '-added';
  }
  if (genre !== undefined) {
    if (!SLUG_PATTERN.test(genre)) throw new InvalidRequestError('genre');
    query.genres = genre;
  }
  if (platform !== undefined) {
    query.parent_platforms = integer(platform, 'platform', 999);
  }

  return { path: '/games', query, page };
}

/**
 * Traduce una ruta del proxy a una petición a RAWG.
 * Solo se copian los parámetros previstos: `key`, `page_size` y demás se ignoran.
 */
export function buildUpstreamRequest(route, params) {
  switch (route) {
    case 'games':
      return gamesRequest(params);
    case 'game': {
      const id = single(params, 'id');
      if (id === undefined || !ID_PATTERN.test(id)) throw new InvalidRequestError('id');
      return { path: `/games/${id}`, query: {} };
    }
    case 'genres':
      return { path: '/genres', query: { page_size: 40 } };
    case 'platforms':
      return { path: '/platforms/lists/parents', query: {} };
    default:
      throw new UnknownRouteError(route);
  }
}
