import { jaccardTokens, normalizeTitle, titleTokens } from './normalize.mjs';

const BASE_URL = 'https://www.steamgriddb.com/api/v2';

async function requestJson(path, apiKey, params) {
  const suffix = params ? `?${params.toString()}` : '';
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${suffix}`, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' }
    });
  } catch {
    throw new Error('SteamGridDB sin conexión');
  }
  if (!response.ok) {
    throw new Error(`SteamGridDB respondió ${response.status}`);
  }
  const data = await response.json();
  if (data?.success === false) throw new Error('SteamGridDB rechazó la petición');
  return data;
}

function pickGame(results, title) {
  if (!Array.isArray(results) || results.length === 0) return null;
  const query = normalizeTitle(title);
  if (!query) return results[0];
  const exact = results.find((entry) => normalizeTitle(entry?.name) === query);
  if (exact) return exact;
  const queryTokens = titleTokens(title);
  let best = null;
  let bestScore = 0;
  for (const entry of results) {
    const score = jaccardTokens(queryTokens, titleTokens(entry?.name));
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return bestScore >= 0.5 ? best : null;
}

export function createSteamGridDbClient(apiKey) {
  async function findCover(title) {
    const trimmed = String(title ?? '').trim();
    if (!trimmed) return null;
    const search = await requestJson(`/search/autocomplete/${encodeURIComponent(trimmed)}`, apiKey);
    const game = pickGame(search?.data, trimmed);
    if (!game?.id) return null;

    const params = new URLSearchParams({
      dimensions: '600x900',
      types: 'static',
      nsfw: 'false',
      humor: 'false'
    });
    let grids = await requestJson(`/grids/game/${game.id}`, apiKey, params);
    let entries = Array.isArray(grids?.data) ? grids.data : [];
    if (entries.length === 0) {
      grids = await requestJson(`/grids/game/${game.id}`, apiKey);
      entries = Array.isArray(grids?.data) ? grids.data : [];
    }
    const cover = entries.find((entry) => entry?.url);
    return cover?.url ?? null;
  }

  return { findCover };
}
