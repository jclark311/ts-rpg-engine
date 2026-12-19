import type { Vector2 } from "../../Graphics/SpriteTypes";
import { Character } from "../../Character/Character";

export interface SpellTargetingSystem {
    getCharactersInRadius(
        position: Vector2,
        radius: number
    ): readonly Character[];

    isEnemy(
        caster: Character,
        target: Character
    ): boolean;
}