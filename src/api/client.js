const GENERIC_MESSAGE = 'No se han podido cargar los datos.';
const UNAVAILABLE = 'El servicio de datos no está disponible en este momento.';

const MESSAGES = {
  NETWORK: 'No hay conexión. Comprueba tu red y vuelve a intentarlo.',
  RATE_LIMITED: 'Se han hecho demasiadas peticiones. Espera un minuto antes de reintentar.',
  SERVICE_UNAVAILABLE: UNAVAILABLE,
  NOT_CONFIGURED: UNAVAILABLE,
  UPSTREAM_TIMEOUT: 'RAWG tarda demasiado en responder.',
  NOT_FOUND: 'No hemos encontrado lo que buscas.',
  INVALID_REQUEST: 'La petición no es válida. Revisa la búsqueda o los filtros.',
};

export class ApiError extends Error {
  constructor(code) {
    super(MESSAGES[code] ?? GENERIC_MESSAGE);
    this.code = code;
  }
}

/** El navegador solo habla con el proxy propio, en el mismo origen. */
export async function getJson(path, { signal } = {}) {
  // Solo en la compilación de demostración (GitHub Pages): datos inventados, sin servidor.
  if (__DEMO__) {
    const { demoJson } = await import('../demo/demoApi.js');
    const demo = demoJson(path);
    if (demo === null) throw new ApiError('NOT_FOUND');
    return demo;
  }

  let response;
  try {
    response = await fetch(path, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('NETWORK');
  }

  const body = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(body?.error?.code ?? 'UPSTREAM_ERROR');
  if (body === null) throw new ApiError('UPSTREAM_ERROR');
  return body;
}
