import { Container, Graphics } from 'pixi.js';
import { ENEMY } from '../constants.js';
import type { Bounds } from '../types.js';

export class Enemy extends Container {
  alive = true;
  private readonly speed: number;

  constructor(x: number, speed: number) {
    super();
    this.speed = speed;

    const g = new Graphics();

    // Body — inverted ship pointing downward
    g.poly([0, 16, 18, -8, 8, -16, -8, -16, -18, -8]);
    g.fill(0xff2244);

    // Wings
    g.poly([-18, -8, -28, 4, -18, 4]);
    g.fill(0xcc1133);
    g.poly([18, -8, 28, 4, 18, 4]);
    g.fill(0xcc1133);

    // Cockpit
    g.ellipse(0, -2, 6, 8);
    g.fill(0xff8888);

    this.addChild(g);
    this.x = x;
    this.y = -ENEMY.HEIGHT;
  }

  get bounds(): Bounds {
    return {
      x: this.x - ENEMY.WIDTH / 2,
      y: this.y - ENEMY.HEIGHT / 2,
      w: ENEMY.WIDTH,
      h: ENEMY.HEIGHT,
    };
  }

  update(dt: number): void {
    this.y += this.speed * dt;
  }

  isOffScreen(screenH: number): boolean {
    return this.y > screenH + ENEMY.HEIGHT;
  }
}
