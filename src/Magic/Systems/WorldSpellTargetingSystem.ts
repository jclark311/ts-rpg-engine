import type { SpellTargetingSystem } from "./SpellTargetingSystem";
import { Character } from "../../Character/Character";
import type { Vector2 } from "../../Graphics/SpriteTypes";

export class WorldSpellTargetingSystem
    implements SpellTargetingSystem {

    constructor(
        private readonly characters: readonly Character[]
    ) {}

    getCharactersInRadius(
        position: Vector2,
        radius: number
    ): readonly Character[] {
        return this.characters.filter(character => {
            if (!character.isAlive) {
                return false;
            }

            const distance = Math.hypot(
                character.position.x - position.x,
                character.position.y - position.y
            );

            return distance <= radius;
        });
    }

    isEnemy(
        caster: Character,
        target: Character
    ): boolean {
        return (
            caster !== target &&
            caster.faction !== target.faction
        );
    }
}