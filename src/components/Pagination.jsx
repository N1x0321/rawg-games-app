export default function Pagination({ page, hasNext, onChange }) {
  return (
    <nav className="pagination" aria-label="Paginación">
      <button type="button" className="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </button>
      <span aria-current="page">Página {page}</span>
      <button type="button" className="button" disabled={!hasNext} onClick={() => onChange(page + 1)}>
        Siguiente
      </button>
    </nav>
  );
}
