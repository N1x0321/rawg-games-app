import { respond } from './http.js';

const ROUTES = [
  [/^\/api\/games\/?$/, 'games'],
  [/^\/api\/games\/([^/]+)\/?$/, 'game'],
  [/^\/api\/genres\/?$/, 'genres'],
  [/^\/api\/platforms\/?$/, 'platforms'],
];

function queryParams(searchParams) {
  const params = {};
  for (const name of new Set(searchParams.keys())) {
    const values = searchParams.getAll(name);
    params[name] = values.length === 1 ? values[0] : values;
  }
  return params;
}

export function createApiMiddleware(options) {
  return (req, res, next) => {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith('/api/')) return next();

    const params = queryParams(url.searchParams);
    let route = 'unknown';
    for (const [pattern, name] of ROUTES) {
      const match = url.pathname.match(pattern);
      if (!match) continue;
      route = name;
      if (match[1] !== undefined) params.id = match[1];
      break;
    }
    return respond(res, { method: req.method, route, params }, options);
  };
}

/** Sirve `/api` en `npm run dev` y `npm run preview` sin necesitar la plataforma. */
export function rawgApiPlugin(options) {
  const middleware = createApiMiddleware(options);
  return {
    name: 'rawg-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
