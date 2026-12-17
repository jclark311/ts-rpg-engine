import { Sprite } from "../Graphics/Sprite";
import type { Point } from "../Core/Types";

export interface CharacterConfig {
  id: string;
  name: string;
  faction: string;
  maxHealth: number;
  maxMana: number;
  attack: number;
  defense: number;
  spells: string[];
}

export class Character {
  health: number;
  mana: number;
  private tile: Point;

  constructor(
    readonly config: CharacterConfig,
    readonly sprite: Sprite,
  ) {
    this.health = config.maxHealth;
    this.mana = config.maxMana;
    this.tile = { ...sprite.position };
  }

  get id() {
    return this.config.id;
  }

  get alive() {
    return this.health > 0;
  }

  get position(): Point {
    return { ...this.tile };
  }

  moveTo(p: Point): boolean {
    if (!this.alive || !this.sprite.moveTo(p)) {
      return false;
    }

    this.tile = { ...p };
    return true;
  }

  damage(n: number): number {
    const amount = Math.min(this.health, Math.max(0, n));
    this.health -= amount;

    return amount;
  }

  heal(n: number): number {
    if (!this.alive) {
      return 0;
    }

    const amount = Math.min(
      this.config.maxHealth - this.health,
      Math.max(0, n),
    );
    this.health += amount;

    return amount;
  }

  update(dt: number) {
    this.sprite.update(dt);
  }
}
