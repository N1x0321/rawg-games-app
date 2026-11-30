import { toResponseBody } from './transform.js';
import { buildUpstreamRequest, ID_PATTERN, InvalidRequestError, UnknownRouteError } from './validate.js';

export const RAWG_BASE_URL = 'https://api.rawg.io/api';
const DEFAULT_TIMEOUT_MS = 8000;
const SUCCESS_CACHE = 'public, s-maxage=300, stale-while-revalidate=600';

const ERRORS = {
  INVALID_REQUEST: [400, 'La petición no es válida.'],
  NOT_FOUND: [404, 'No encontrado.'],
  METHOD_NOT_ALLOWED: [405, 'Método no permitido.'],
  RATE_LIMITED: [429, 'Demasiadas peticiones. Espera un momento.'],
  UPSTREAM_ERROR: [502, 'El proveedor de datos ha fallado.'],
  SERVICE_UNAVAILABLE: [502, 'El servicio de datos no está disponible.'],
  NOT_CONFIGURED: [503, 'El servicio de datos no está disponible.'],
  UPSTREAM_TIMEOUT: [504, 'El proveedor de datos tarda demasiado.'],
};

function reply(status, body, headers = {}) {
  return {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
      ...headers,
    },
    body,
  };
}

export function errorReply(code, headers) {
  const [status, message] = ERRORS[code];
  return reply(status, { error: { code, message } }, headers);
}

class ProxyError extends Error {
  constructor(code, headers) {
    super(code);
    this.code = code;
    this.headers = headers;
  }
}

function failureFromStatus(response) {
  switch (response.status) {
    case 401:
    case 403:
      return new ProxyError('SERVICE_UNAVAILABLE');
    case 404:
      return new ProxyError('NOT_FOUND');
    case 429: {
      const retryAfter = response.headers.get('retry-after');
      return new ProxyError('RATE_LIMITED', {
        'Retry-After': /^\d{1,5}$/.test(retryAfter ?? '') ? retryAfter : '60',
      });
    }
    default:
      return new ProxyError('UPSTREAM_ERROR');
  }
}

function failureFromException(error) {
  const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError';
  return new ProxyError(timedOut ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_ERROR');
}

async function callRawg({ path, query }, { apiKey, fetchImpl, signal }) {
  const url = new URL(RAWG_BASE_URL + path);
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value));
  url.searchParams.set('key', apiKey);

  // Las excepciones originales pueden contener la URL con la clave: nunca se propagan.
  let response;
  try {
    response = await fetchImpl(url, { headers: { Accept: 'application/json' }, signal });
  } catch (error) {
    throw failureFromException(error);
  }
  if (!response.ok) throw failureFromStatus(response);
  try {
    return await response.json();
  } catch (error) {
    throw failureFromException(error);
  }
}

/**
 * Núcleo del proxy, independiente de la plataforma.
 * @param {{method: string, route: string, params?: object}} request
 * @returns {Promise<{status: number, headers: object, body: object}>}
 */
export async function handleApiRequest(
  { method, route, params = {} },
  { env = process.env, fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS, logger = console } = {},
) {
  if (method !== 'GET') return errorReply('METHOD_NOT_ALLOWED', { Allow: 'GET' });

  let upstream;
  try {
    upstream = buildUpstreamRequest(route, params);
  } catch (error) {
    if (error instanceof InvalidRequestError) return errorReply('INVALID_REQUEST');
    if (error instanceof UnknownRouteError) return errorReply('NOT_FOUND');
    throw error;
  }

  const apiKey = env.RAWG_API_KEY?.trim();
  if (!apiKey) {
    logger.warn('[rawg-proxy] Falta la variable de entorno RAWG_API_KEY.');
    return errorReply('NOT_CONFIGURED');
  }

  try {
    const options = { apiKey, fetchImpl, signal: AbortSignal.timeout(timeoutMs) };
    let data = await callRawg(upstream, options);

    // RAWG responde {redirect: true, slug} cuando un juego cambia de identificador.
    if (route === 'game' && data?.redirect && ID_PATTERN.test(data.slug ?? '')) {
      data = await callRawg({ path: `/games/${data.slug}`, query: {} }, options);
    }

    return reply(200, toResponseBody(route, data, upstream), { 'Cache-Control': SUCCESS_CACHE });
  } catch (error) {
    const code = error instanceof ProxyError ? error.code : 'UPSTREAM_ERROR';
    logger.warn(`[rawg-proxy] ${route}: ${code}`);
    return errorReply(code, error instanceof ProxyError ? error.headers : undefined);
  }
}
