const ARTICLES = new Set(['the', 'el', 'la', 'los', 'las']);

const PLATFORM_ALIASES = {
  pc: ['pc', 'windows', 'microsoft windows', 'pc microsoft windows', 'windows pc', 'dos', 'ms dos', 'steam'],
  nes: ['nes', 'nintendo entertainment system', 'nintendo entertainment system nes', 'famicom', 'nintendo famicom'],
  snes: [
    'snes',
    'super nintendo',
    'super nintendo entertainment system',
    'super nintendo entertainment system snes',
    'super famicom',
    'super famicom snes'
  ],
  n64: ['n64', 'nintendo 64'],
  gamecube: ['gamecube', 'nintendo gamecube', 'ngc'],
  wii: ['wii', 'nintendo wii'],
  wiiu: ['wii u', 'nintendo wii u', 'wiiu'],
  switch: ['switch', 'nintendo switch'],
  gb: ['gb', 'game boy', 'nintendo game boy'],
  gbc: ['gbc', 'game boy color', 'nintendo game boy color'],
  gba: ['gba', 'game boy advance', 'nintendo game boy advance'],
  ds: ['ds', 'nintendo ds', 'nds'],
  '3ds': ['3ds', 'nintendo 3ds'],
  ps1: ['ps1', 'psx', 'playstation', 'playstation 1', 'sony playstation', 'sony playstation 1'],
  ps2: ['ps2', 'playstation 2', 'sony playstation 2'],
  ps3: ['ps3', 'playstation 3', 'sony playstation 3'],
  ps4: ['ps4', 'playstation 4', 'sony playstation 4'],
  ps5: ['ps5', 'playstation 5', 'sony playstation 5'],
  psp: ['psp', 'playstation portable', 'sony psp'],
  vita: ['vita', 'ps vita', 'playstation vita', 'sony ps vita'],
  saturn: ['saturn', 'sega saturn'],
  dreamcast: ['dreamcast', 'sega dreamcast'],
  genesis: ['genesis', 'sega genesis', 'mega drive', 'sega mega drive', 'megadrive', 'sega megadrive', 'sega mega drive genesis'],
  mastersystem: ['master system', 'sega master system', 'sms'],
  gamegear: ['game gear', 'sega game gear', 'gg'],
  segacd: ['sega cd', 'mega cd', 'sega mega cd'],
  '32x': ['32x', 'sega 32x'],
  xbox: ['xbox', 'microsoft xbox'],
  xbox360: ['xbox 360', 'microsoft xbox 360'],
  xboxone: ['xbox one', 'microsoft xbox one'],
  xboxseries: ['xbox series', 'xbox series x', 'xbox series s', 'xbox series x s'],
  pce: ['pc engine', 'turbografx 16', 'turbografx', 'pce', 'tg16'],
  neogeo: ['neo geo', 'neogeo', 'neo geo aes', 'neo geo cd'],
  arcade: ['arcade', 'arcade game', 'coin op']
};

const REGION_ALIASES = {
  JP: ['jp', 'jpn', 'japan', 'japon'],
  NA: ['na', 'north america', 'norteamerica', 'us', 'usa', 'united states', 'estados unidos'],
  EU: ['eu', 'eur', 'europe', 'europa', 'pal'],
  AU: ['au', 'australia'],
  NZ: ['nz', 'new zealand', 'nueva zelanda'],
  ASIA: ['asia'],
  CN: ['cn', 'china'],
  KR: ['kr', 'korea', 'south korea'],
  BR: ['br', 'brazil', 'brasil'],
  WW: ['ww', 'world', 'worldwide', 'world wide', 'global']
};

function asciiLower(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

function compact(value) {
  return asciiLower(value).replace(/[^a-z0-9]+/g, '');
}

const platformLookup = new Map();
for (const [canonical, aliases] of Object.entries(PLATFORM_ALIASES)) {
  for (const alias of aliases) {
    platformLookup.set(compact(alias), canonical);
  }
}

const regionLookup = new Map();
for (const [canonical, aliases] of Object.entries(REGION_ALIASES)) {
  for (const alias of aliases) {
    regionLookup.set(compact(alias), canonical);
  }
}

export function normalizeTitle(value) {
  const tokens = asciiLower(value)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter((token) => token && !ARTICLES.has(token));
  return tokens.join(' ');
}

export function titleTokens(value) {
  const normalized = normalizeTitle(value);
  return normalized ? normalized.split(' ') : [];
}

export function jaccardTokens(left, right) {
  const leftSet = new Set(left);
  const rightSet = new Set(right);
  if (leftSet.size === 0 && rightSet.size === 0) return 0;
  let intersection = 0;
  for (const token of leftSet) {
    if (rightSet.has(token)) intersection += 1;
  }
  const union = leftSet.size + rightSet.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function canonicalPlatform(value) {
  const key = compact(value);
  if (!key) return '';
  return platformLookup.get(key) ?? key;
}

export function normalizeRegion(value) {
  if (value === null || value === undefined) return '';
  const key = compact(value);
  if (!key) return '';
  return regionLookup.get(key) ?? String(value).trim().toUpperCase();
}
