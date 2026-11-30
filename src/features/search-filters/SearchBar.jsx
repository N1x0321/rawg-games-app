import { useEffect, useRef, useState } from 'react';
import { MAX_SEARCH_LENGTH, SEARCH_DELAY_MS } from './limits.js';

const synced = (value) => ({ draft: value, seen: value, sent: value, pending: false });

/** Buscador: consulta cuando se deja de escribir o al pulsar Enter. */
export default function SearchBar({ value, onSearch }) {
  const [state, setState] = useState(() => synced(value));
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  });

  // La dirección cambió desde fuera (atrás, restablecer…): se descarta lo escrito.
  if (value !== state.seen) {
    setState(value === state.sent ? { ...state, seen: value } : synced(value));
  }

  function send(term) {
    setState((current) => ({ ...current, sent: term, pending: false }));
    onSearchRef.current(term);
  }

  useEffect(() => {
    if (!state.pending) return undefined;
    const timer = setTimeout(() => send(state.draft.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.pending, state.draft]);

  return (
    <form
      className="search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        send(state.draft.trim());
      }}
    >
      <label htmlFor="busqueda">Buscar por nombre</label>
      <input
        id="busqueda"
        type="search"
        className="field"
        value={state.draft}
        maxLength={MAX_SEARCH_LENGTH}
        autoComplete="off"
        onChange={(event) => {
          const draft = event.target.value;
          setState((current) => ({ ...current, draft, pending: true }));
        }}
      />
    </form>
  );
}
