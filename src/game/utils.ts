import type { Bounds } from './types.js';

export function overlaps(a: Bounds, b: Bounds): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
