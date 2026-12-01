import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="app-header">
        <Link to="/" className="brand">
          Catálogo de videojuegos
        </Link>
      </header>
      <main id="contenido" className="page" tabIndex={-1}>
        {__DEMO__ && (
          <p className="demo-notice" role="note">
            Demostración con juegos inventados. Los datos reales necesitan un servidor que proteja la clave de la API,
            y esta web es estática.
          </p>
        )}
        <Outlet />
      </main>
      <footer className="app-footer">
        {__DEMO__ ? 'Datos de ejemplo. La versión completa usa la API de ' : 'Datos e imágenes de '}
        <a href="https://rawg.io/" target="_blank" rel="noopener noreferrer">
          RAWG
        </a>
      </footer>
    </div>
  );
}
