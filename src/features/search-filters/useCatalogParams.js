import { useSearchParams } from 'react-router-dom';
import { parsePage } from '../../lib/pageParam.js';
import { MAX_SEARCH_LENGTH } from './limits.js';

function toQuery({ search, page }, searchName) {
  const query = new URLSearchParams();
  if (search) query.set(searchName, search);
  if (page > 1) query.set('page', String(page));
  return query;
}

/** La dirección es la única fuente de verdad de búsqueda y página. */
export function useCatalogParams() {
  const [params, setParams] = useSearchParams();
  const criteria = {
    search: (params.get('q') ?? '').trim().slice(0, MAX_SEARCH_LENGTH),
    page: parsePage(params.get('page')),
  };
  const apiQuery = toQuery(criteria, 'search').toString();

  /** Cualquier cambio de criterios vuelve a la página 1. */
  function update(changes, options) {
    setParams(toQuery({ ...criteria, page: 1, ...changes }, 'q'), options);
  }

  return { ...criteria, apiPath: apiQuery ? `/api/games?${apiQuery}` : '/api/games', update };
}
