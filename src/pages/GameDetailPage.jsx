import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useApi } from '../api/useApi.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import GameDetail from '../features/game-detail/GameDetail.jsx';
import NotFound from '../components/NotFound.jsx';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

const SLUG_PATTERN = /^[a-z0-9-]{1,100}$/;

function LoadedGame({ slug }) {
  const { data, error, loading, retry } = useApi(`/api/games/${slug}`);
  useDocumentTitle(data?.name);

  if (loading) {
    return (
      <div role="status">
        <span className="visually-hidden">Cargando ficha…</span>
        <div className="detail" aria-hidden="true">
          <div className="cover skeleton" />
          <div className="skeleton skeleton-line skeleton-short" />
          <div className="skeleton skeleton-line" />
        </div>
      </div>
    );
  }
  if (error?.code === 'NOT_FOUND') return <NotFound title="Juego no encontrado" />;
  if (error) return <ErrorMessage error={error} onRetry={retry} />;
  return <GameDetail game={data} />;
}

export default function GameDetailPage() {
  const { slug } = useParams();
  const from = useLocation().state?.from;
  // Solo se acepta una cadena de consulta: el enlace nunca sale de la aplicación.
  const backTo = typeof from === 'string' && from.startsWith('?') ? `/${from}` : '/';

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  return (
    <>
      <Link className="back" to={backTo}>
        ← Volver al listado
      </Link>
      {SLUG_PATTERN.test(slug) ? <LoadedGame slug={slug} /> : <NotFound title="Juego no encontrado" />}
    </>
  );
}
