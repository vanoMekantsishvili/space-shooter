export class InputManager {
  private readonly keys = new Set<string>();
  private readonly onDown: (e: KeyboardEvent) => void;
  private readonly onUp: (e: KeyboardEvent) => void;

  constructor() {
    this.onDown = (e) => {
      e.preventDefault();
      this.keys.add(e.code);
    };
    this.onUp = (e) => this.keys.delete(e.code);

    window.addEventListener('keydown', this.onDown);
    window.addEventListener('keyup', this.onUp);
  }

  isDown(code: string): boolean {
    return this.keys.has(code);
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onDown);
    window.removeEventListener('keyup', this.onUp);
  }
}
