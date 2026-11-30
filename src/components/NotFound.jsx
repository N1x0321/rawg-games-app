import { Link } from 'react-router-dom';

export default function NotFound({ title }) {
  return (
    <div className="status">
      <h1>{title}</h1>
      <p>Puede que la dirección esté mal escrita o que ya no exista.</p>
      <Link className="button button-primary" to="/">
        Ir al inicio
      </Link>
    </div>
  );
}
