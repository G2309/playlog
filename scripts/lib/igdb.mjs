const IGDB_REGIONS = {
  1: 'EU',
  2: 'NA',
  3: 'AU',
  4: 'NZ',
  5: 'JP',
  6: 'CN',
  7: 'ASIA',
  8: 'WW'
};

function igdbCoverUrl(cover) {
  const url = cover?.url;
  if (url) {
    const absolute = url.startsWith('//') ? `https:${url}` : url;
    return absolute.replace(/\/t_[^/]+\//, '/t_cover_big/');
  }
  if (cover?.image_id) {
    return `https://images.igdb.com/igdb/image/upload/t_cover_big/${cover.image_id}.jpg`;
  }
  return null;
}

function yearFromTimestamp(timestamp) {
  if (!Number.isFinite(timestamp)) return null;
  const date = new Date(timestamp * 1000);
  return Number.isNaN(date.getTime()) ? null : date.getUTCFullYear();
}

function escapeQuery(query) {
  return String(query ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

function platformNames(game) {
  const names = new Set();
  for (const platform of game.platforms ?? []) {
    if (platform?.name) names.add(platform.name);
  }
  for (const release of game.release_dates ?? []) {
    if (release?.platform?.name) names.add(release.platform.name);
  }
  return [...names];
}

function candidateRegions(game) {
  const regions = new Set();
  for (const release of game.release_dates ?? []) {
    if (release?.region === null || release?.region === undefined) continue;
    const mapped = IGDB_REGIONS[release.region];
    if (mapped) regions.add(mapped);
    else if (typeof release.region === 'string') regions.add(release.region);
  }
  return [...regions];
}

function candidateYear(game) {
  const firstRelease = yearFromTimestamp(game.first_release_date);
  if (firstRelease) return firstRelease;
  const dates = (game.release_dates ?? [])
    .map((release) => yearFromTimestamp(release?.date))
    .filter((year) => Number.isFinite(year));
  if (dates.length === 0) return null;
  return Math.min(...dates);
}

function mapGame(game) {
  const aliases = (game.alternative_names ?? []).map((entry) => entry?.name).filter(Boolean);
  const genres = [...new Set((game.genres ?? []).map((genre) => genre?.name).filter(Boolean))];
  return {
    source: 'igdb',
    title: game.name,
    aliases,
    year: candidateYear(game),
    platforms: platformNames(game),
    regions: candidateRegions(game),
    genres,
    cover: igdbCoverUrl(game.cover)
  };
}

async function fetchToken(clientId, clientSecret) {
  let response;
  try {
    response = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'client_credentials'
      })
    });
  } catch {
    throw new Error('IGDB OAuth sin conexión');
  }
  if (!response.ok) {
    throw new Error(`IGDB OAuth respondió ${response.status}`);
  }
  const data = await response.json();
  if (!data?.access_token) throw new Error('IGDB OAuth no devolvió token');
  return data.access_token;
}

async function queryGames(token, clientId, body) {
  let response;
  try {
    response = await fetch('https://api.igdb.com/v4/games', {
      method: 'POST',
      headers: {
        'Client-ID': clientId,
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      body
    });
  } catch {
    throw new Error('IGDB sin conexión');
  }
  if (!response.ok) {
    throw new Error(`IGDB respondió ${response.status}`);
  }
  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

export function createIgdbClient(clientId, clientSecret) {
  let tokenPromise = null;

  async function token() {
    if (!tokenPromise) tokenPromise = fetchToken(clientId, clientSecret);
    return tokenPromise;
  }

  async function search(query) {
    const escaped = escapeQuery(query);
    if (!escaped) return [];
    const body = [
      `search "${escaped}";`,
      'fields name,first_release_date,genres.name,platforms.name,cover.url,cover.image_id,release_dates.date,release_dates.region,release_dates.platform.name,alternative_names.name;',
      'limit 12;'
    ].join(' ');
    const games = await queryGames(await token(), clientId, body);
    return games.filter((game) => game?.name).map(mapGame);
  }

  return { search };
}
