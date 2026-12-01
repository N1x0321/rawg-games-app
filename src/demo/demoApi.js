/**
 * Datos INVENTADOS para la demostración estática en GitHub Pages: no proceden de RAWG.
 * Imitan las respuestas del proxy para que la interfaz funcione sin servidor ni clave.
 */
const PAGE_SIZE = 20;

const GENRES = [
  { id: 1, name: 'Acción', slug: 'accion' },
  { id: 2, name: 'Rol', slug: 'rol' },
  { id: 3, name: 'Puzle', slug: 'puzle' },
];

const PLATFORMS = [
  { id: 1, name: 'PC', slug: 'pc' },
  { id: 2, name: 'Consola', slug: 'consola' },
  { id: 3, name: 'Móvil', slug: 'movil' },
];

const TITLES = [
  'Faro de Medianoche',
  'Cartógrafos del Viento',
  'La Torre de Sal',
  'Órbita Perdida',
  'Jardín Mecánico',
  'Crónicas del Pantano',
  'Relevo Nocturno',
  'El Último Tranvía',
  'Marea de Cristal',
  'Taller de Autómatas',
  'Senderos de Ceniza',
  'Isla Cuadrante',
  'Guardianes del Eco',
  'Puerto Fantasma',
  'Circuito Boreal',
  'La Biblioteca Hundida',
  'Nómadas de Cobre',
  'Estación Aurora',
  'Laberinto de Papel',
  'Cumbre Silenciosa',
  'Mensajeros del Alba',
  'Reloj de Arena Roja',
  'Colmena Solar',
  'Frontera de Niebla',
];

const toSlug = (name) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

const normalize = (text) => toSlug(text).replaceAll('-', ' ');

const GAMES = TITLES.map((name, index) => ({
  id: index + 1,
  slug: toSlug(name),
  name,
  image: null,
  metacritic: index % 5 === 4 ? null : [91, 78, 64, 45][index % 4],
  released: `20${18 + (index % 7)}-0${1 + (index % 9)}-15`,
  genre: GENRES[index % GENRES.length],
  platformList: index % 4 === 0 ? PLATFORMS : [PLATFORMS[index % PLATFORMS.length]],
}));

function summary({ id, slug, name, image, metacritic, released, platformList }) {
  return { id, slug, name, image, metacritic, released, platforms: platformList.map((item) => item.name) };
}

function list(params) {
  const search = normalize(params.get('search') ?? '').trim();
  const genre = params.get('genre');
  const platform = params.get('platform');
  const page = Number(params.get('page') ?? 1);

  const found = GAMES.filter(
    (game) =>
      (!search || normalize(game.name).includes(search)) &&
      (!genre || game.genre.slug === genre) &&
      (!platform || game.platformList.some(({ id }) => String(id) === platform)),
  );
  const start = (page - 1) * PAGE_SIZE;
  if (page > 1 && start >= found.length) return null;

  return {
    results: found.slice(start, start + PAGE_SIZE).map(summary),
    count: found.length,
    page,
    hasNext: start + PAGE_SIZE < found.length,
  };
}

function detail(slug) {
  const game = GAMES.find((item) => item.slug === slug);
  if (!game) return null;
  return {
    ...summary(game),
    description: `${game.name} es un juego inventado para esta demostración.\n\nSu ficha sirve para probar la navegación; ningún dato corresponde a un título real.`,
    website: null,
    genres: [game.genre.name],
    developers: ['Estudio de ejemplo'],
    publishers: ['Editora de ejemplo'],
  };
}

/** Devuelve el cuerpo que daría el proxy para `path`, o `null` si no existe. */
export function demoJson(path) {
  const url = new URL(path, 'https://demo.invalid');
  if (url.pathname === '/api/games') return list(url.searchParams);
  if (url.pathname === '/api/genres') return { results: GENRES };
  if (url.pathname === '/api/platforms') return { results: PLATFORMS };
  const match = url.pathname.match(/^\/api\/games\/([a-z0-9-]+)$/);
  return match ? detail(match[1]) : null;
}
