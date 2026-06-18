import { Application } from 'pixi.js';
import { Game } from './game/Game.js';

const app = new Application();

await app.init({
  resizeTo: window,
  background: '#05050f',
  antialias: true,
});

document.body.appendChild(app.canvas);

new Game(app);
