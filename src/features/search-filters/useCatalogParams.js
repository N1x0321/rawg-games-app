import { useSearchParams } from 'react-router-dom';
import { parsePage } from '../../lib/pageParam.js';
import { MAX_SEARCH_LENGTH } from './limits.js';

const GENRE_PATTERN = /^[a-z0-9-]{1,50}$/;
const PLATFORM_PATTERN = /^[1-9]\d{0,2}$/;

const matching = (value, pattern) => (pattern.test(value ?? '') ? value : '');

function toQuery({ search, genre, platform, page }, searchName) {
  const query = new URLSearchParams();
  if (search) query.set(searchName, search);
  if (genre) query.set('genre', genre);
  if (platform) query.set('platform', platform);
  if (page > 1) query.set('page', String(page));
  return query;
}

/**
 * La dirección es la única fuente de verdad de búsqueda, filtros y página.
 * Los valores no válidos escritos a mano se ignoran.
 */
export function useCatalogParams() {
  const [params, setParams] = useSearchParams();
  const criteria = {
    search: (params.get('q') ?? '').trim().slice(0, MAX_SEARCH_LENGTH),
    genre: matching(params.get('genre'), GENRE_PATTERN),
    platform: matching(params.get('platform'), PLATFORM_PATTERN),
    page: parsePage(params.get('page')),
  };
  const apiQuery = toQuery(criteria, 'search').toString();

  /** Cualquier cambio de criterios vuelve a la página 1. */
  function update(changes, options) {
    setParams(toQuery({ ...criteria, page: 1, ...changes }, 'q'), options);
  }

  const reset = () => setParams({});

  return {
    ...criteria,
    isFiltered: Boolean(criteria.search || criteria.genre || criteria.platform),
    apiPath: apiQuery ? `/api/games?${apiQuery}` : '/api/games',
    update,
    reset,
  };
}
