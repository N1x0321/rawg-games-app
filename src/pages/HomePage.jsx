import { useSearchParams } from 'react-router-dom';
import { useApi } from '../api/useApi.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Pagination from '../components/Pagination.jsx';
import { parsePage } from '../lib/pageParam.js';

export default function HomePage() {
  const [params, setParams] = useSearchParams();
  const page = parsePage(params.get('page'));
  const { data, error, loading, retry } = useApi(`/api/games?page=${page}`);

  function goToPage(next) {
    setParams(next > 1 ? { page: String(next) } : {});
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <h1>Juegos populares</h1>
      {loading && <p role="status">Cargando juegos…</p>}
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
          <ul>
            {data.results.map((game) => (
              <li key={game.slug}>{game.name}</li>
            ))}
          </ul>
          <Pagination page={page} hasNext={data.hasNext} onChange={goToPage} />
        </>
      )}
    </>
  );
}
