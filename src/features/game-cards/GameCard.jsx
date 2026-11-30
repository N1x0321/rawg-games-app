import { Link } from 'react-router-dom';
import GameImage from '../../components/GameImage.jsx';
import Metacritic from '../../components/Metacritic.jsx';

// Todo lo que viene de RAWG se pinta como texto de React: nunca como HTML.
export default function GameCard({ game, linkState, priority }) {
  return (
    <li>
      <Link className="card" to={`/juego/${encodeURIComponent(game.slug)}`} state={linkState}>
        <GameImage url={game.image} priority={priority} />
        <div className="card-body">
          <h2 className="card-title">{game.name}</h2>
          <p className="card-platforms">{game.platforms?.join(' · ') || 'Plataformas sin datos'}</p>
          <Metacritic score={game.metacritic} />
        </div>
      </Link>
    </li>
  );
}
