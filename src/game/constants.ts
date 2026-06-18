export const PLAYER = {
  SPEED: 300,
  WIDTH: 38,
  HEIGHT: 38,
  SHOOT_COOLDOWN: 0.18,
  INVINCIBLE_DURATION: 2.0,
  START_LIVES: 3,
} as const;

export const BULLET = {
  SPEED: 560,
  WIDTH: 4,
  HEIGHT: 18,
} as const;

export const ENEMY = {
  WIDTH: 40,
  HEIGHT: 32,
  BASE_SPEED: 85,
  SPAWN_INTERVAL_BASE: 1.5,
  SPAWN_INTERVAL_MIN: 0.32,
  /** extra px/s per 10 score */
  SPEED_PER_TIER: 12,
  /** seconds off spawn interval per 10 score */
  INTERVAL_PER_TIER: 0.06,
} as const;

export const STAR_COUNT = 90;
