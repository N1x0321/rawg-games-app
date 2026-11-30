import GameImage from '../../components/GameImage.jsx';
import Metacritic from '../../components/Metacritic.jsx';
import { safeExternalUrl } from '../../lib/safeUrl.js';
import { formatDate } from './formatDate.js';

const joined = (values) => values?.join(', ') || 'Sin datos';

/**
 * Ficha de un juego. La descripción llega en texto plano y React la escapa:
 * cualquier etiqueta se ve escrita, no se ejecuta.
 */
export default function GameDetail({ game }) {
  const website = safeExternalUrl(game.website);
  const paragraphs = game.description?.split(/\n\s*\n/).filter((text) => text.trim()) ?? [];
  const facts = [
    ['Lanzamiento', formatDate(game.released)],
    ['Géneros', joined(game.genres)],
    ['Plataformas', joined(game.platforms)],
    ['Desarrollo', joined(game.developers)],
    ['Distribución', joined(game.publishers)],
  ];

  return (
    <article className="detail">
      <GameImage url={game.image} priority />
      <header className="detail-header">
        <h1>{game.name}</h1>
        <Metacritic score={game.metacritic} />
      </header>
      <dl className="facts">
        {facts.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="descripcion">
        <h2 id="descripcion">Descripción</h2>
        {paragraphs.length === 0 && <p>Este juego no tiene descripción.</p>}
        {paragraphs.map((text, position) => (
          // La lista es fija para cada juego: la posición identifica el párrafo.
          <p key={position} className="description" lang="en">
            {text}
          </p>
        ))}
      </section>
      {website && (
        <p>
          <a className="external" href={website} target="_blank" rel="noopener noreferrer">
            Web oficial (se abre en otra pestaña)
          </a>
        </p>
      )}
    </article>
  );
}
