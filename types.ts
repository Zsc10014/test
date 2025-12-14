export type Grid = number[][];

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface GameState {
  grid: Grid;
  score: number;
  bestScore: number;
  status: 'PLAYING' | 'WON' | 'GAME_OVER';
}

export interface TileStyle {
  bg: string;
  text: string;
  shadow?: string;
  fontSize?: string;
}