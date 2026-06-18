import { Container, Graphics } from 'pixi.js';
import { BULLET } from '../constants.js';
import type { Bounds } from '../types.js';

export class Bullet extends Container {
  alive = true;

  constructor(x: number, y: number) {
    super();

    const g = new Graphics();
    // Soft glow
    g.rect(-BULLET.WIDTH / 2 - 2, -BULLET.HEIGHT / 2, BULLET.WIDTH + 4, BULLET.HEIGHT);
    g.fill({ color: 0xffee44, alpha: 0.25 });
    // Core
    g.rect(-BULLET.WIDTH / 2, -BULLET.HEIGHT / 2, BULLET.WIDTH, BULLET.HEIGHT);
    g.fill(0xffee44);

    this.addChild(g);
    this.x = x;
    this.y = y;
  }

  get bounds(): Bounds {
    return {
      x: this.x - BULLET.WIDTH / 2,
      y: this.y - BULLET.HEIGHT / 2,
      w: BULLET.WIDTH,
      h: BULLET.HEIGHT,
    };
  }

  update(dt: number): void {
    this.y -= BULLET.SPEED * dt;
    if (this.y < -BULLET.HEIGHT) this.alive = false;
  }
}
