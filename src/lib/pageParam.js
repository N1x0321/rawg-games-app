export const MAX_PAGE = 500;

/** Normaliza el número de página de la URL; cualquier valor extraño es la página 1. */
export function parsePage(value) {
  const page = /^\d{1,3}$/.test(value ?? '') ? Number(value) : 1;
  return page >= 1 && page <= MAX_PAGE ? page : 1;
}
