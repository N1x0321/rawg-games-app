import { useLocation } from 'react-router-dom';
import { useApi } from '../api/useApi.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Pagination from '../components/Pagination.jsx';
import GameGrid, { GameGridSkeleton } from '../features/game-cards/GameGrid.jsx';
import { useDensity } from '../features/game-cards/useDensity.js';
import Filters from '../features/search-filters/Filters.jsx';
import SearchBar from '../features/search-filters/SearchBar.jsx';
import { useCatalogParams } from '../features/search-filters/useCatalogParams.js';

export default function HomePage() {
  const { search, genre, platform, page, isFiltered, apiPath, update, reset } = useCatalogParams();
  const { data, error, loading, retry } = useApi(apiPath);
  const [compact, toggleDensity] = useDensity();
  const { search: query } = useLocation();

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
        <h1>{isFiltered ? 'Resultados' : 'Juegos populares'}</h1>
        <button type="button" className="button button-toggle" aria-pressed={compact} onClick={toggleDensity}>
          Vista compacta
        </button>
      </div>
      <div className="toolbar">
        <SearchBar value={search} onSearch={changeSearch} />
        <Filters genre={genre} platform={platform} onChange={update} />
        {isFiltered && (
          <button type="button" className="button" onClick={reset}>
            Restablecer
          </button>
        )}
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
      {data && data.results.length === 0 && (
        <div className="status" role="status">
          <p>No hay juegos que coincidan. Prueba con otro nombre o menos filtros.</p>
          {(isFiltered || page > 1) && (
            <button type="button" className="button button-primary" onClick={reset}>
              Limpiar búsqueda y filtros
            </button>
          )}
        </div>
      )}
      {data && data.results.length > 0 && (
        <>
          <GameGrid games={data.results} compact={compact} linkState={{ from: query }} />
          <Pagination page={page} hasNext={data.hasNext} onChange={goToPage} />
        </>
      )}
    </>
  );
}
