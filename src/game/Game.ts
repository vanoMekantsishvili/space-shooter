import { Application, Container, Graphics, Text, Ticker } from 'pixi.js';
import { ENEMY, STAR_COUNT } from './constants.js';
import { GameState } from './types.js';
import { overlaps, randomBetween } from './utils.js';
import { InputManager } from './InputManager.js';
import { Player } from './entities/Player.js';
import { Bullet } from './entities/Bullet.js';
import { Enemy } from './entities/Enemy.js';
import { Explosion } from './entities/Explosion.js';
import { Star } from './entities/Star.js';

export class Game {
  private readonly app: Application;
  private readonly input: InputManager;

  // Layers — render order: stars → game entities → HUD → overlay
  private readonly layerStars: Container;
  private readonly layerGame: Container;
  private readonly layerHud: Container;
  private readonly layerOverlay: Container;

  private player!: Player;
  private bullets: Bullet[] = [];
  private enemies: Enemy[] = [];
  private explosions: Explosion[] = [];
  private stars: Star[] = [];

  private score = 0;
  private state: GameState = GameState.PLAYING;
  private enemySpawnTimer = 0;

  // HUD nodes
  private scoreText!: Text;
  private livesText!: Text;

  // Overlay nodes
  private overlayBg!: Graphics;
  private gameOverTitle!: Text;
  private finalScoreText!: Text;
  private restartHint!: Text;

  private get W(): number { return this.app.screen.width; }
  private get H(): number { return this.app.screen.height; }

  constructor(app: Application) {
    this.app = app;
    this.input = new InputManager();

    this.layerStars = new Container();
    this.layerGame = new Container();
    this.layerHud = new Container();
    this.layerOverlay = new Container();

    app.stage.addChild(this.layerStars, this.layerGame, this.layerHud, this.layerOverlay);

    this.buildStarfield();
    this.spawnPlayer();   // must be before buildHUD — HUD reads player.lives
    this.buildHUD();
    this.buildOverlay();

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Enter' && this.state === GameState.GAME_OVER) {
        this.restart();
      }
    });

    window.addEventListener('resize', () => this.onResize());

    app.ticker.add(this.tick, this);
  }

  // ─── Setup ─────────────────────────────────────────────────────────────────

  private buildStarfield(): void {
    for (let i = 0; i < STAR_COUNT; i++) {
      const star = new Star(this.W, this.H);
      this.stars.push(star);
      this.layerStars.addChild(star);
    }
  }

  private buildHUD(): void {
    const style = { fontSize: 18, fill: 0xffffff, fontFamily: 'monospace' } as const;

    this.scoreText = new Text({ text: 'SCORE  0', style });
    this.scoreText.x = 14;
    this.scoreText.y = 14;

    this.livesText = new Text({ text: '', style: { ...style, fill: 0xff4466 } });
    this.livesText.y = 14;

    this.layerHud.addChild(this.scoreText, this.livesText);
    this.refreshHUD();
  }

  private buildOverlay(): void {
    this.overlayBg = new Graphics();

    this.gameOverTitle = new Text({
      text: 'GAME OVER',
      style: { fontSize: 56, fill: 0xff2244, fontFamily: 'monospace', fontWeight: 'bold' },
    });

    this.finalScoreText = new Text({
      text: '',
      style: { fontSize: 24, fill: 0xffffff, fontFamily: 'monospace' },
    });

    this.restartHint = new Text({
      text: 'PRESS ENTER TO RESTART',
      style: { fontSize: 17, fill: 0x888888, fontFamily: 'monospace' },
    });

    this.layerOverlay.addChild(
      this.overlayBg,
      this.gameOverTitle,
      this.finalScoreText,
      this.restartHint,
    );
    this.layerOverlay.visible = false;
  }

  private spawnPlayer(): void {
    this.player = new Player(this.W, this.H);
    this.layerGame.addChild(this.player);
  }

  // ─── HUD ───────────────────────────────────────────────────────────────────

  private refreshHUD(): void {
    this.scoreText.text = `SCORE  ${this.score}`;
    this.livesText.text = '♥  '.repeat(this.player.lives).trimEnd();
    this.livesText.x = this.W - this.livesText.width - 14;
  }

  private onResize(): void {
    this.player.y = this.H - 70;
    this.refreshHUD();

    if (this.state === GameState.GAME_OVER) {
      const cx = this.W / 2;
      const cy = this.H / 2;
      this.overlayBg.clear();
      this.overlayBg.rect(0, 0, this.W, this.H);
      this.overlayBg.fill({ color: 0x000011, alpha: 0.72 });
      this.gameOverTitle.x = cx - this.gameOverTitle.width / 2;
      this.gameOverTitle.y = cy - 80;
      this.finalScoreText.x = cx - this.finalScoreText.width / 2;
      this.finalScoreText.y = cy + 10;
      this.restartHint.x = cx - this.restartHint.width / 2;
      this.restartHint.y = cy + 60;
    }
  }

  // ─── Game Over ─────────────────────────────────────────────────────────────

  private triggerGameOver(): void {
    this.state = GameState.GAME_OVER;

    // Dim background
    this.overlayBg.clear();
    this.overlayBg.rect(0, 0, this.W, this.H);
    this.overlayBg.fill({ color: 0x000011, alpha: 0.72 });

    const cx = this.W / 2;
    const cy = this.H / 2;

    this.gameOverTitle.x = cx - this.gameOverTitle.width / 2;
    this.gameOverTitle.y = cy - 80;

    this.finalScoreText.text = `FINAL SCORE:  ${this.score}`;
    this.finalScoreText.x = cx - this.finalScoreText.width / 2;
    this.finalScoreText.y = cy + 10;

    this.restartHint.x = cx - this.restartHint.width / 2;
    this.restartHint.y = cy + 60;

    this.layerOverlay.visible = true;
  }

  private restart(): void {
    // Clear all game entities
    this.layerGame.removeChildren();
    this.bullets = [];
    this.enemies = [];
    this.explosions = [];

    // Reset state
    this.score = 0;
    this.enemySpawnTimer = 0;
    this.state = GameState.PLAYING;
    this.layerOverlay.visible = false;

    this.spawnPlayer();
    this.refreshHUD();
  }

  // ─── Difficulty ────────────────────────────────────────────────────────────

  private get tier(): number {
    return Math.floor(this.score / 10);
  }

  private get enemySpeed(): number {
    return ENEMY.BASE_SPEED + this.tier * ENEMY.SPEED_PER_TIER;
  }

  private get spawnInterval(): number {
    return Math.max(
      ENEMY.SPAWN_INTERVAL_MIN,
      ENEMY.SPAWN_INTERVAL_BASE - this.tier * ENEMY.INTERVAL_PER_TIER,
    );
  }

  // ─── Spawn ─────────────────────────────────────────────────────────────────

  private spawnEnemy(): void {
    const margin = ENEMY.WIDTH * 0.6;
    const x = randomBetween(margin, this.W - margin);
    const enemy = new Enemy(x, this.enemySpeed);
    this.enemies.push(enemy);
    this.layerGame.addChild(enemy);
  }

  // ─── Collision ─────────────────────────────────────────────────────────────

  private checkCollisions(): void {
    for (const bullet of this.bullets) {
      if (!bullet.alive) continue;
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        if (overlaps(bullet.bounds, enemy.bounds)) {
          bullet.alive = false;
          enemy.alive = false;
          this.score += 10;
          this.spawnExplosion(enemy.x, enemy.y);
          this.refreshHUD();
          break;
        }
      }
    }

    if (!this.player.isInvincible()) {
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        if (overlaps(this.player.bounds, enemy.bounds)) {
          enemy.alive = false;
          this.spawnExplosion(enemy.x, enemy.y);
          this.player.hit();
          this.refreshHUD();
          if (this.player.lives <= 0) this.triggerGameOver();
        }
      }
    }
  }

  private spawnExplosion(x: number, y: number): void {
    const ex = new Explosion(x, y);
    this.explosions.push(ex);
    this.layerGame.addChild(ex);
  }

  // ─── Tick ──────────────────────────────────────────────────────────────────

  private tick = (ticker: Ticker): void => {
    const dt = ticker.deltaMS / 1000;

    // Stars always animate
    for (const star of this.stars) star.update(dt, this.W, this.H);

    if (this.state !== GameState.PLAYING) return;

    // Player movement
    const left = this.input.isDown('ArrowLeft') || this.input.isDown('KeyA');
    const right = this.input.isDown('ArrowRight') || this.input.isDown('KeyD');
    this.player.update(dt, left, right, this.W);

    // Shooting
    if (this.input.isDown('Space') && this.player.canShoot()) {
      const bullet = this.player.shoot();
      this.bullets.push(bullet);
      this.layerGame.addChild(bullet);
    }

    // Bullets
    for (const bullet of this.bullets) bullet.update(dt);

    // Enemy spawn
    this.enemySpawnTimer -= dt;
    if (this.enemySpawnTimer <= 0) {
      this.spawnEnemy();
      this.enemySpawnTimer = this.spawnInterval;
    }

    // Enemies
    for (const enemy of this.enemies) enemy.update(dt);

    // Enemy reached bottom → lose a life
    for (const enemy of this.enemies) {
      if (enemy.alive && enemy.isOffScreen(this.H)) {
        enemy.alive = false;
        this.player.hit();
        this.refreshHUD();
        if (this.player.lives <= 0) this.triggerGameOver();
      }
    }

    // Explosions
    for (const ex of this.explosions) ex.update(dt);

    // Collision detection
    this.checkCollisions();

    // Cleanup dead entities
    this.bullets = this.bullets.filter((b) => {
      if (!b.alive) { this.layerGame.removeChild(b); return false; }
      return true;
    });
    this.enemies = this.enemies.filter((e) => {
      if (!e.alive) { this.layerGame.removeChild(e); return false; }
      return true;
    });
    this.explosions = this.explosions.filter((ex) => {
      if (!ex.alive) { this.layerGame.removeChild(ex); return false; }
      return true;
    });
  };
}
