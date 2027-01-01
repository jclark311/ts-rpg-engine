import type { Vector2 } from "../../Graphics/SpriteTypes";

export interface SpellTargetingProvider<T> {
    getCharactersInRadius(
        position: Vector2,
        radius: number
    ): T[];

    isEnemy(caster: T, target: T): boolean;
}