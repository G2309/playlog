const platforms: Record<string, { short: string; color: string }> = {
  PC: { short: 'PC', color: '#8aa4c8' },
  NES: { short: 'NES', color: '#d98282' },
  SNES: { short: 'SNES', color: '#d98282' },
  N64: { short: 'N64', color: '#d98282' },
  Wii: { short: 'WII', color: '#d98282' },
  GameCube: { short: 'GC', color: '#d98282' },
  PS2: { short: 'PS2', color: '#7c9fd6' },
  'Master System': { short: 'SMS', color: '#7c9fd6' },
  Genesis: { short: 'GEN', color: '#7c9fd6' },
  Saturn: { short: 'SAT', color: '#7c9fd6' },
  Dreamcast: { short: 'DC', color: '#7c9fd6' },
  GBA: { short: 'GBA', color: '#8bbf8b' },
  GB: { short: 'GB', color: '#8bbf8b' },
  GBC: { short: 'GBC', color: '#8bbf8b' },
  '3DS': { short: '3DS', color: '#8bbf8b' },
  DS: { short: 'DS', color: '#8bbf8b' }
};

export function platformInfo(name: string) {
  return platforms[name] ?? { short: name.slice(0, 4).toUpperCase(), color: '#8b949e' };
}
