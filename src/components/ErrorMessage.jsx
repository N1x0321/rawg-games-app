export default function ErrorMessage({ error, onRetry, children }) {
  return (
    <div className="status" role="alert">
      <p>{error.message}</p>
      <div className="status-actions">
        <button type="button" className="button button-primary" onClick={onRetry}>
          Reintentar
        </button>
        {children}
      </div>
    </div>
  );
}
