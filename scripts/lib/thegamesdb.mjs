const BASE_URL = 'https://api.thegamesdb.net/v1';

function extractYear(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') {
    if (value >= 1800 && value <= 2200) return value;
    const date = new Date(value < 1e12 ? value * 1000 : value);
    return Number.isNaN(date.getTime()) ? null : date.getUTCFullYear();
  }
  const match = String(value).match(/\b(19|20|21)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function buildBoxartUrl(baseUrls, filename) {
  if (!filename) return null;
  if (/^https?:\/\//.test(filename)) return filename;
  const base = baseUrls?.original || baseUrls?.medium || baseUrls?.small || baseUrls?.thumb;
  if (!base) return null;
  return `${base.replace(/\/$/, '')}/${filename.replace(/^\//, '')}`;
}

function boxartFor(id, boxartMap, baseUrls) {
  const entries = boxartMap?.[String(id)] ?? [];
  if (!Array.isArray(entries) || entries.length === 0) return null;
  const front = entries.find((entry) => entry?.side === 'front' && entry?.type === 'boxart') ??
    entries.find((entry) => entry?.side === 'front') ??
    entries.find((entry) => entry?.type === 'boxart') ??
    entries[0];
  return buildBoxartUrl(baseUrls, front?.filename);
}

function platformsFor(game, platformMap) {
  const names = new Set();
  if (game?.platform_name) names.add(game.platform_name);
  if (typeof game?.platform === 'string' && !/^\d+$/.test(game.platform)) names.add(game.platform);
  const platform = platformMap?.[String(game?.platform)];
  if (platform?.name) names.add(platform.name);
  if (Array.isArray(game?.platforms)) {
    for (const entry of game.platforms) {
      if (typeof entry === 'string' && !/^\d+$/.test(entry)) names.add(entry);
      if (entry?.name) names.add(entry.name);
      const mapped = platformMap?.[String(entry)];
      if (mapped?.name) names.add(mapped.name);
    }
  }
  return [...names];
}

function genresFor(game, genreMap) {
  const raw = Array.isArray(game?.genres) ? game.genres : [];
  const names = new Set();
  for (const entry of raw) {
    if (typeof entry === 'string') {
      const mapped = genreMap?.[entry];
      if (mapped?.name) names.add(mapped.name);
      else if (!/^\d+$/.test(entry)) names.add(entry);
    } else if (entry?.name) {
      names.add(entry.name);
    } else if (entry?.id !== undefined) {
      const mapped = genreMap?.[String(entry.id)];
      if (mapped?.name) names.add(mapped.name);
    } else if (entry !== null && entry !== undefined) {
      const mapped = genreMap?.[String(entry)];
      if (mapped?.name) names.add(mapped.name);
    }
  }
  return [...names];
}

function aliasesFor(game) {
  const raw = game?.alternate_titles;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => (typeof entry === 'string' ? entry : entry?.title ?? entry?.name))
    .filter(Boolean);
}

async function requestJson(path, params) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}?${params.toString()}`);
  } catch {
    throw new Error('TheGamesDB sin conexión');
  }
  if (!response.ok) {
    throw new Error(`TheGamesDB respondió ${response.status}`);
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('TheGamesDB devolvió una respuesta inválida');
  }
  if (typeof data?.code === 'number' && data.code >= 400) {
    throw new Error(`TheGamesDB respondió ${data.code}`);
  }
  return data;
}

export function createTheGamesDbClient(apiKey) {
  let genreMapPromise = null;

  async function loadGenres() {
    if (!genreMapPromise) {
      genreMapPromise = requestJson('/Genres', new URLSearchParams({ apikey: apiKey }))
        .then((data) => data?.data?.genres ?? {})
        .catch(() => ({}));
    }
    return genreMapPromise;
  }

  async function search(query) {
    const trimmed = String(query ?? '').trim();
    if (!trimmed) return [];
    const params = new URLSearchParams({
      apikey: apiKey,
      name: trimmed,
      fields: 'players,publishers,genres,overview,last_updated,rating,platform,coop,youtube,os,processor,ram,hdd,sound,video,alternate_titles',
      include: 'boxart,platform'
    });
    const data = await requestJson('/Games/ByGameName', params);
    const games = Array.isArray(data?.data?.games) ? data.data.games : [];
    const platformMap = data?.include?.platform?.data ?? {};
    const boxartMap = data?.include?.boxart?.data ?? {};
    const baseUrls = data?.include?.boxart?.base_url ?? {};
    const includedGenres = data?.include?.genres?.data ?? {};
    const needsGenres = games.some((game) => Array.isArray(game?.genres) && game.genres.length > 0);
    const genreMap = needsGenres && Object.keys(includedGenres).length === 0 ? await loadGenres() : includedGenres;

    return games
      .filter((game) => game?.title || game?.game_title)
      .map((game) => ({
        source: 'thegamesdb',
        title: game.title || game.game_title,
        aliases: aliasesFor(game),
        year: extractYear(game.release_date),
        platforms: platformsFor(game, platformMap),
        regions: game.region ? [String(game.region)] : [],
        genres: genresFor(game, genreMap),
        cover: boxartFor(game.id, boxartMap, baseUrls)
      }));
  }

  return { search };
}
