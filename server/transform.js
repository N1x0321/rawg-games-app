/**
 * Reconstruye las respuestas de RAWG campo a campo. Nada se reenvía tal cual:
 * `next` y `previous` son URLs que pueden contener la clave.
 */
import { ID_PATTERN, MAX_PAGE } from './validate.js';

export class UpstreamShapeError extends Error {}

const text = (value) => (typeof value === 'string' && value !== '' ? value : null);
const number = (value) => (Number.isFinite(value) ? value : null);
const list = (value) => (Array.isArray(value) ? value : []);
const names = (items, pick = (item) => item?.name) => list(items).map(pick).filter(text);

const isGame = (game) => ID_PATTERN.test(game?.slug ?? '') && text(game?.name) !== null;
const isOption = (item) => Number.isInteger(item?.id) && text(item?.name) && text(item?.slug);

function toSummary(game) {
  return {
    id: number(game.id),
    slug: game.slug,
    name: game.name,
    image: text(game.background_image),
    metacritic: number(game.metacritic),
    released: text(game.released),
    platforms: names(game.parent_platforms, (item) => item?.platform?.name),
  };
}

function toDetail(game) {
  if (!isGame(game)) throw new UpstreamShapeError('game');
  const summary = toSummary(game);
  const detailed = names(game.platforms, (item) => item?.platform?.name);
  return {
    ...summary,
    platforms: detailed.length ? detailed : summary.platforms,
    description: text(game.description_raw),
    website: text(game.website),
    genres: names(game.genres),
    developers: names(game.developers),
    publishers: names(game.publishers),
  };
}

function results(data) {
  if (!Array.isArray(data?.results)) throw new UpstreamShapeError('results');
  return data.results;
}

function toGameList(data, { page }) {
  return {
    results: results(data).filter(isGame).map(toSummary),
    count: number(data.count) ?? 0,
    page,
    hasNext: Boolean(data.next) && page < MAX_PAGE,
  };
}

function toOptions(data) {
  return {
    results: results(data)
      .filter(isOption)
      .map(({ id, name, slug }) => ({ id, name, slug })),
  };
}

export function toResponseBody(route, data, upstream) {
  if (route === 'games') return toGameList(data, upstream);
  if (route === 'game') return toDetail(data);
  return toOptions(data);
}
