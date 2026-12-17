// Graphics/Sprite/SpriteTypes.ts

export interface Vector2 {
  x: number;
  y: number;
}

export type Direction = "up" | "down" | "left" | "right";

export type SpriteAnimationState =
  "idle" | "walk" | "run" | "attack" | "cast" | "hurt" | "death";

export interface SpriteFrame {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface SpriteRenderContext {
  readonly context: CanvasRenderingContext2D;
  readonly camera: Vector2;
  readonly zoom: number;
}

export interface SpriteAnimationOptions {
  restart?: boolean;
  lock?: boolean;
}

export interface SpriteAnimationHandle {
  readonly finished: boolean;
  readonly cancelled: boolean;
}

export function getDirection(
  from: Vector2,
  to: Vector2,
  fallback: Direction = "down",
): Direction {
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  if (dx === 0 && dy === 0) {
    return fallback;
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? "right" : "left";
  }

  return dy > 0 ? "down" : "up";
}
