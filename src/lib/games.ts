import gamesData from '../../games.json';

export type GameStatus = 'terminado' | 'jugando' | 'abandonado';

export interface Game {
  id: string;
  title: string;
  platform: string;
  status: GameStatus;
  year: number | null;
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

export const games = gamesData as Game[];

export function displayTitle(game: Game): string {
  return game.titleOverride || game.title;
}

export function displayCover(game: Game): string | null {
  return game.coverOverride || game.cover;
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
