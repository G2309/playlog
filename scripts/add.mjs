import { readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAMES_PATH = path.join(ROOT, 'games.json');
const STATUSES = ['terminado', 'jugando', 'abandonado'];
const PLATFORMS = [
  'PC', 'NES', 'SNES', 'N64', 'Wii', 'GameCube', 'PS2',
  'Master System', 'Genesis', 'Saturn', 'Dreamcast',
  'GB', 'GBC', 'GBA', 'DS', '3DS'
];

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function ask(rl, label, fallback = '') {
  const answer = await rl.question(`${label}${fallback ? ` (${fallback})` : ''}: `);
  return answer.trim() || fallback;
}

function optionalNumber(value, label) {
  if (!value) return null;
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error(`${label} debe ser un número.`);
  return number;
}

async function writeJsonAtomic(filePath, value) {
  const tempPath = path.join(
    path.dirname(filePath),
    `.${path.basename(filePath)}.${process.pid}.${Date.now()}.tmp`
  );
  try {
    await writeFile(tempPath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
    await rename(tempPath, filePath);
  } catch (error) {
    await unlink(tempPath).catch(() => {});
    throw error;
  }
}

async function readGames() {
  try {
    const data = JSON.parse(await readFile(GAMES_PATH, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function main() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  console.log('Agregar juego a Playlog. Enter deja el valor entre paréntesis.');

  try {
    const games = await readGames();
    const title = await ask(rl, 'Título');
    if (!title) throw new Error('El título es obligatorio.');

    const platform = await ask(rl, `Plataforma (${PLATFORMS.join(', ')})`);
    if (!platform) throw new Error('La plataforma es obligatoria.');

    const status = (await ask(rl, `Estado (${STATUSES.join('/')})`, 'jugando')).toLowerCase();
    if (!STATUSES.includes(status)) throw new Error(`Estado no válido: ${status}.`);

    const year = optionalNumber(await ask(rl, 'Año de lanzamiento'), 'Año de lanzamiento');
    const hours = optionalNumber(await ask(rl, 'Horas jugadas'), 'Horas jugadas');
    const hoursEstimated = hours !== null && (await ask(rl, '¿Horas estimadas? (s/n)', 'n')).toLowerCase() === 's';
    const rating = optionalNumber(await ask(rl, 'Valoración de 1 a 10'), 'Valoración');
    if (rating !== null && (rating < 1 || rating > 10)) throw new Error('La valoración debe estar entre 1 y 10.');

    const comment = await ask(rl, 'Comentario');
    const region = (await ask(rl, 'Región (NA/JP/EU u otra)')).toUpperCase();
    const cover = await ask(rl, 'Ruta de portada en src/assets (opcional)');
    const screenshotsRaw = await ask(rl, 'Capturas separadas por coma (opcional)');

    let id = slugify(await ask(rl, 'ID para la URL', slugify(title)));
    if (!id) throw new Error('El ID no puede quedar vacío.');
    const usedIds = new Set(games.map((game) => game.id));
    const baseId = id;
    let suffix = 2;
    while (usedIds.has(id)) id = `${baseId}-${suffix++}`;

    const finishedAt = status === 'terminado'
      ? await ask(rl, 'Fecha en que lo terminaste (AAAA-MM-DD, opcional)')
      : '';

    const game = {
      id,
      title,
      platform,
      status,
      year,
      hours,
      hoursEstimated,
      rating,
      comment,
      cover: cover || null,
      screenshots: screenshotsRaw
        ? screenshotsRaw.split(',').map((item) => item.trim()).filter(Boolean)
        : []
    };
    if (finishedAt) game.finishedAt = finishedAt;
    if (region) game.region = region;

    games.push(game);
    await writeJsonAtomic(GAMES_PATH, games);
    console.log(`Agregado "${title}" con id ${id}.`);
    console.log('Haz commit y push para publicarlo en GitHub Pages.');
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error(error.message || 'No se pudo agregar el juego.');
  process.exitCode = 1;
});
