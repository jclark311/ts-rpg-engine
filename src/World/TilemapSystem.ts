import { Character } from '../Character/Character';
import type { Point } from '../Core/Types';
import { Tilemap } from './Tilemap';

export class TilemapSystem {
  private entities = new Map<string, Character>();

  constructor(readonly map: Tilemap) {}

  get characters() {
    return [...this.entities.values()];
  }

  add(c: Character) {
    if (this.entities.has(c.id) || this.occupied(c.position) || this.map.blocked(c.position))
      throw Error(`Invalid spawn: ${c.id}`);
    this.entities.set(c.id, c);
  }

  private occupied(p: Point) {
    return this.characters.some(
      (c) =>
        c.isAlive &&
        ((c.position.x === p.x && c.position.y === p.y) ||
          (c.sprite.moving &&
            Math.abs(c.sprite.position.x - p.x) < 1 &&
            Math.abs(c.sprite.position.y - p.y) < 1)),
    );
  }

  move(c: Character, dx: number, dy: number) {
    if (this.entities.get(c.id) !== c || Math.abs(dx) + Math.abs(dy) !== 1) {
      return false;
    }

    const p = { x: c.position.x + dx, y: c.position.y + dy };
    return !this.map.blocked(p) && !this.occupied(p) && c.moveTo(p);
  }

  update(dt: number) {
    for (const c of this.characters) c.update(dt);
  }

  render(ctx: CanvasRenderingContext2D) {
    this.map.render(ctx);

    for (const c of this.characters.sort((a, b) => a.sprite.position.y - b.sprite.position.y)) {
      if (c.isAlive) {
        c.sprite.render(ctx, this.map.data.tilewidth, this.map.data.tileheight);
      }
    }

    this.map.render(ctx, true);
  }
}
