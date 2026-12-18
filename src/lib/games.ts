import { metadataFor } from './metadata';

const gameModules = import.meta.glob<{ default: unknown }>('../../games.json', { eager: true });

export type GameStatus = 'terminado' | 'jugando' | 'abandonado';

export interface Game {
  id: string;
  title: string;
  platform: string;
  status: GameStatus;
  year: number | null;
  finishedAt?: string | null;
  hours: number | null;
  hoursEstimated: boolean;
  rating: number | null;
  comment: string;
  cover: string | null;
  screenshots: string[];
  region?: string;
  titleOverride?: string;
  coverOverride?: string | null;
}

export const games = (Object.values(gameModules)[0]?.default ?? []) as Game[];

export function displayTitle(game: Game): string {
  return game.titleOverride || metadataFor(game.id)?.title || game.title;
}

export function displayCover(game: Game): string | null {
  return game.coverOverride || metadataFor(game.id)?.cover || game.cover;
}

export function completionYear(game: Game): number | null {
  const match = game.finishedAt?.match(/^(\d{4})/);
  return match ? Number(match[1]) : game.year;
}

export function displayHours(game: Game): string {
  if (game.hours === null) return 'Horas sin registrar';
  return `${game.hoursEstimated ? '≈ ' : ''}${game.hours} h`;
}

export function uniquePlatforms(list: Game[]): string[] {
  return [...new Set(list.map((game) => game.platform))].sort();
}

export function uniqueYears(list: Game[]): number[] {
  return [...new Set(list.map((game) => game.year).filter((year): year is number => year !== null))].sort((a, b) => b - a);
}
