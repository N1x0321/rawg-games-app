import { useApi } from '../api/useApi.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Pagination from '../components/Pagination.jsx';
import GameGrid, { GameGridSkeleton } from '../features/game-cards/GameGrid.jsx';
import { useDensity } from '../features/game-cards/useDensity.js';
import SearchBar from '../features/search-filters/SearchBar.jsx';
import { useCatalogParams } from '../features/search-filters/useCatalogParams.js';

export default function HomePage() {
  const { search, page, apiPath, update } = useCatalogParams();
  const { data, error, loading, retry } = useApi(apiPath);
  const [compact, toggleDensity] = useDensity();

  function changeSearch(term) {
    if (term !== search) update({ search: term }, { replace: true });
  }

  function goToPage(next) {
    update({ page: next });
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <div className="page-header">
        <h1>{search ? 'Resultados de búsqueda' : 'Juegos populares'}</h1>
        <button type="button" className="button button-toggle" aria-pressed={compact} onClick={toggleDensity}>
          Vista compacta
        </button>
      </div>
      <div className="toolbar">
        <SearchBar value={search} onSearch={changeSearch} />
      </div>
      {loading && <GameGridSkeleton compact={compact} />}
      {error && (
        <ErrorMessage error={error} onRetry={retry}>
          {page > 1 && (
            <button type="button" className="button" onClick={() => goToPage(1)}>
              Ir a la primera página
            </button>
          )}
        </ErrorMessage>
      )}
      {data && (
        <>
          <GameGrid games={data.results} compact={compact} />
          <Pagination page={page} hasNext={data.hasNext} onChange={goToPage} />
        </>
      )}
    </>
  );
}
