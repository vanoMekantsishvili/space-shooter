import { Container, Graphics } from 'pixi.js';
import { randomBetween } from '../utils.js';

export class Star extends Container {
  private readonly speed: number;

  constructor(screenW: number, screenH: number) {
    super();
    const size = randomBetween(0.5, 2.2);
    this.speed = randomBetween(20, 70);

    const g = new Graphics();
    g.circle(0, 0, size);
    g.fill({ color: 0xffffff, alpha: randomBetween(0.3, 0.9) });
    this.addChild(g);

    this.x = randomBetween(0, screenW);
    this.y = randomBetween(0, screenH);
  }

  update(dt: number, screenW: number, screenH: number): void {
    this.y += this.speed * dt;
    if (this.y > screenH + 4) {
      this.y = -4;
      this.x = randomBetween(0, screenW);
    }
  }
}
