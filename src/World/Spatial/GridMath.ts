import type { Vector2 } from "../../Graphics/SpriteTypes";

export class GridMath {
    static key(position: Vector2): string {
        return `${position.x},${position.y}`;
    }

    static equals(a: Vector2, b: Vector2): boolean {
        return a.x === b.x && a.y === b.y;
    }

    static manhattan(a: Vector2, b: Vector2): number {
        return Math.abs(a.x - b.x)
            + Math.abs(a.y - b.y);
    }

    static euclidean(a: Vector2, b: Vector2): number {
        return Math.hypot(a.x - b.x, a.y - b.y);
    }

    static chebyshev(a: Vector2, b: Vector2): number {
        return Math.max(
            Math.abs(a.x - b.x),
            Math.abs(a.y - b.y)
        );
    }

    static neighbors(position: Vector2): Vector2[] {
        return [
            { x: position.x + 1, y: position.y },
            { x: position.x - 1, y: position.y },
            { x: position.x, y: position.y + 1 },
            { x: position.x, y: position.y - 1 }
        ];
    }

    static isGridPosition(position: Vector2): boolean {
        return Number.isInteger(position.x)
            && Number.isInteger(position.y);
    }
}