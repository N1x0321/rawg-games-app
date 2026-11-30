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
        <Outlet />
      </main>
      <footer className="app-footer">
        Datos e imágenes de{' '}
        <a href="https://rawg.io/" target="_blank" rel="noopener noreferrer">
          RAWG
        </a>
      </footer>
    </div>
  );
}
