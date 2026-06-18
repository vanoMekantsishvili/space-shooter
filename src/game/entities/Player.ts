import { Container, Graphics } from 'pixi.js';
import { PLAYER, BULLET } from '../constants.js';
import type { Bounds } from '../types.js';
import { Bullet } from './Bullet.js';

export class Player extends Container {
  private readonly gfx: Graphics;

  lives: number = PLAYER.START_LIVES;
  shootTimer = 0;
  invincibleTimer = 0;

  constructor(screenW: number, screenH: number) {
    super();
    this.gfx = new Graphics();
    this.drawShip();
    this.addChild(this.gfx);
    this.x = screenW / 2;
    this.y = screenH - 70;
  }

  private drawShip(): void {
    const g = this.gfx;
    g.clear();

    // Engine exhaust glow
    g.rect(-6, 13, 5, 9);
    g.fill({ color: 0xff7700, alpha: 0.9 });
    g.rect(1, 13, 5, 9);
    g.fill({ color: 0xff9900, alpha: 0.9 });

    // Left wing
    g.poly([-8, 6, -20, 16, -20, 8, -8, 0]);
    g.fill(0x4488cc);

    // Right wing
    g.poly([8, 6, 20, 16, 20, 8, 8, 0]);
    g.fill(0x4488cc);

    // Main body
    g.poly([0, -20, 10, 4, 6, 14, -6, 14, -10, 4]);
    g.fill(0xd0e8ff);

    // Cockpit
    g.ellipse(0, -4, 4, 7);
    g.fill(0x88ddff);
  }

  get bounds(): Bounds {
    const hw = PLAYER.WIDTH / 2;
    const hh = PLAYER.HEIGHT / 2;
    return { x: this.x - hw, y: this.y - hh, w: PLAYER.WIDTH, h: PLAYER.HEIGHT };
  }

  update(dt: number, isLeft: boolean, isRight: boolean, screenW: number): void {
    const dx = (isLeft ? -1 : 0) + (isRight ? 1 : 0);
    const hw = PLAYER.WIDTH / 2;
    this.x = Math.max(hw, Math.min(screenW - hw, this.x + dx * PLAYER.SPEED * dt));

    this.shootTimer = Math.max(0, this.shootTimer - dt);

    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
      this.alpha = Math.sin(this.invincibleTimer * 18) > 0 ? 1 : 0.25;
      if (this.invincibleTimer <= 0) this.alpha = 1;
    }
  }

  canShoot(): boolean {
    return this.shootTimer <= 0;
  }

  shoot(): Bullet {
    this.shootTimer = PLAYER.SHOOT_COOLDOWN;
    return new Bullet(this.x, this.y - BULLET.HEIGHT);
  }

  hit(): void {
    if (this.invincibleTimer > 0) return;
    this.lives--;
    this.invincibleTimer = PLAYER.INVINCIBLE_DURATION;
  }

  isInvincible(): boolean {
    return this.invincibleTimer > 0;
  }
}
