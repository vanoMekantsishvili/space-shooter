# Pixi Space Shooter

A browser-based space shooter game built with [PixiJS v8](https://pixijs.com/) and TypeScript. Ships are drawn entirely with the PixiJS `Graphics` API — no sprite assets required.

![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?logo=typescript&logoColor=white)
![PixiJS](https://img.shields.io/badge/PixiJS-8.19-e72264?logo=data:image/svg+xml;base64,)
![Vite](https://img.shields.io/badge/Vite-8.0-646cff?logo=vite&logoColor=white)

---

## Gameplay

- Fly your ship left / right and shoot down incoming enemies
- Each kill is **+10 points** — the game gets faster as your score climbs
- You have **3 lives** — you lose one when an enemy hits you or reaches the bottom
- A flashing invincibility window protects you right after a hit

### Controls

| Key | Action |
|-----|--------|
| `←` / `A` | Move left |
| `→` / `D` | Move right |
| `Space` | Shoot |
| `Enter` | Restart (after game over) |

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| [PixiJS 8](https://pixijs.com/) | WebGL/WebGPU 2D renderer, scene graph, game loop |
| [TypeScript 6](https://www.typescriptlang.org/) | Type safety across all game code |
| [Vite 8](https://vitejs.dev/) | Dev server and production bundler |

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server (hot reload)
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

The dev server starts at **http://localhost:5173** (or the next available port).

---

## Project Structure

```
src/
├── main.ts                  # Entry point — boots PixiJS Application
└── game/
    ├── Game.ts              # Orchestrator: game loop, state, collisions
    ├── InputManager.ts      # Keyboard state tracker (Set<string>)
    ├── constants.ts         # All tuning values (speeds, sizes, timers)
    ├── types.ts             # GameState enum + Bounds interface
    ├── utils.ts             # overlaps() AABB check, randomBetween()
    └── entities/
        ├── Player.ts        # Player ship (extends Container)
        ├── Enemy.ts         # Enemy ship (extends Container)
        ├── Bullet.ts        # Player projectile (extends Container)
        ├── Explosion.ts     # Animated explosion effect (extends Container)
        └── Star.ts          # Parallax background star (extends Container)
```

### Architecture

All game entities extend PixiJS `Container` and draw themselves using the `Graphics` API. The `Game` class owns four named layers added to `app.stage` in render order:

```
layerStars → layerGame → layerHud → layerOverlay
```

The main loop runs via `app.ticker`. All movement uses **delta-time** (`ticker.deltaMS / 1000`) so the game runs at the same speed on any frame rate.

---

## PixiJS Concepts Used

- **`Application`** with `resizeTo: window` — fully responsive, fills the viewport
- **`Container`** as the base class for every entity — positions, transforms, and visibility cascade to children automatically
- **`Graphics`** for all visuals — ships, bullets, and explosions are drawn in code with no external assets
- **Layered scene graph** — z-ordering is controlled by child insertion order on `app.stage`
- **`Ticker`** — built-in `requestAnimationFrame` loop with delta-time support
- **`Text`** — HUD score and lives counter, re-rendered on value change
- **`alpha`** — used for the player invincibility blink effect and explosion fade-out
