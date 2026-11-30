import { useState } from 'react';

const STORAGE_KEY = 'densidad';

function read() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'compacta';
  } catch {
    return false;
  }
}

/** Preferencia de vista compacta, recordada en este navegador. */
export function useDensity() {
  const [compact, setCompact] = useState(read);

  function toggle() {
    const next = !compact;
    setCompact(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'compacta' : 'comoda');
    } catch {
      // Sin almacenamiento disponible la preferencia dura hasta recargar.
    }
  }

  return [compact, toggle];
}
