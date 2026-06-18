export const GameState = {
  PLAYING: 'PLAYING',
  GAME_OVER: 'GAME_OVER',
} as const;

export type GameState = (typeof GameState)[keyof typeof GameState];

export interface Bounds {
  x: number;
  y: number;
  w: number;
  h: number;
}
