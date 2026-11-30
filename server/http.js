import { errorReply, handleApiRequest } from './rawgProxy.js';

/** Ejecuta el núcleo y escribe el resultado en una respuesta HTTP de Node. */
export async function respond(res, request, options) {
  let result;
  try {
    result = await handleApiRequest(request, options);
  } catch {
    result = errorReply('UPSTREAM_ERROR');
  }
  res.statusCode = result.status;
  for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
  res.end(JSON.stringify(result.body));
}

/** Adaptador para las funciones serverless de Vercel (archivos de `api/`). */
export function createFunction(route, options) {
  return (req, res) => respond(res, { method: req.method, route, params: req.query ?? {} }, options);
}
