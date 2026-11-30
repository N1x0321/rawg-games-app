import { useSearchParams } from 'react-router-dom';
import { useApi } from '../api/useApi.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Pagination from '../components/Pagination.jsx';
import GameGrid, { GameGridSkeleton } from '../features/game-cards/GameGrid.jsx';
import { useDensity } from '../features/game-cards/useDensity.js';
import { parsePage } from '../lib/pageParam.js';

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const page = parsePage(params.get('page'));
  const { data, error, loading, retry } = useApi(`/api/games?page=${page}`);
  const [compact, toggleDensity] = useDensity();

  function goToPage(next) {
    setParams(next > 1 ? { page: String(next) } : {});
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <div className="page-header">
        <h1>Juegos populares</h1>
        <button type="button" className="button button-toggle" aria-pressed={compact} onClick={toggleDensity}>
          Vista compacta
        </button>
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
