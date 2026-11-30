import GameCard from './GameCard.jsx';

const EAGER_IMAGES = 4;

export default function GameGrid({ games, compact = false, linkState }) {
  return (
    <ul className={compact ? 'grid grid-compact' : 'grid'}>
      {games.map((game, position) => (
        <GameCard key={game.slug} game={game} linkState={linkState} priority={position < EAGER_IMAGES} />
      ))}
    </ul>
  );
}

export function GameGridSkeleton({ compact = false }) {
  return (
    <div role="status">
      <span className="visually-hidden">Cargando juegos…</span>
      <ul className={compact ? 'grid grid-compact' : 'grid'} aria-hidden="true">
        {Array.from({ length: 8 }, (_, position) => (
          <li key={position} className="card">
            <div className="cover skeleton" />
            <div className="card-body">
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line skeleton-short" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
