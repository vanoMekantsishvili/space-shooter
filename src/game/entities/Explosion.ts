import { Container, Graphics } from 'pixi.js';

const DURATION = 0.4; // seconds

export class Explosion extends Container {
  alive = true;
  private elapsed = 0;
  private readonly gfx: Graphics;

  constructor(x: number, y: number) {
    super();
    this.gfx = new Graphics();
    this.addChild(this.gfx);
    this.x = x;
    this.y = y;
  }

  update(dt: number): void {
    this.elapsed += dt;
    const t = this.elapsed / DURATION; // 0 → 1

    if (t >= 1) {
      this.alive = false;
      return;
    }

    const radius = 6 + t * 28;
    const alpha = 1 - t;

    this.gfx.clear();
    // Outer ring
    this.gfx.circle(0, 0, radius);
    this.gfx.fill({ color: 0xff6600, alpha: alpha * 0.5 });
    // Inner bright core
    this.gfx.circle(0, 0, radius * 0.55);
    this.gfx.fill({ color: 0xffdd44, alpha: alpha });
  }
}
