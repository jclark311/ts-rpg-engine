import type { SpellTargetingSystem } from "./SpellTargetingSystem";
import { Character } from "../../Character/Character";
import type { Vector2 } from "../../Graphics/SpriteTypes";
import { TilemapSystem } from "../../World/Tilemap/TilemapSystem";
import type { CharacterWorldAdapter } from "../../Data/GameDependencies";
import type { SpellTargetingProvider } from "../../World/Targeting/SpellTargetingProvider";


export class WorldSpellTargetingSystem
    implements SpellTargetingProvider<Character> {

    constructor(
        private readonly getCharacters: () => readonly Character[]
    ) {}

    public getCharactersInRadius(
        position: Vector2,
        radius: number
    ): Character[] {
        if (!Number.isFinite(radius) || radius < 0) {
            return [];
        }

        const radiusSquared = radius * radius;

        return this.getCharacters().filter(character => {
            if (!character.isAlive) {
                return false;
            }

            const dx = character.position.x - position.x;
            const dy = character.position.y - position.y;

            return dx * dx + dy * dy <= radiusSquared;
        });
    }

    public isEnemy(
        caster: Character,
        target: Character
    ): boolean {
        return caster.id !== target.id
            && caster.faction !== target.faction;
    }

    public isAlly(
        caster: Character,
        target: Character
    ): boolean {
        return caster.faction === target.faction;
    }

    public getEnemiesInRadius(
        caster: Character,
        position: Vector2,
        radius: number
    ): Character[] {
        return this.getCharactersInRadius(position, radius)
            .filter(target => this.isEnemy(caster, target));
    }

    public getAlliesInRadius(
        caster: Character,
        position: Vector2,
        radius: number
    ): Character[] {
        return this.getCharactersInRadius(position, radius)
            .filter(target => this.isAlly(caster, target));
    }

    public getDistance(
        first: Character,
        second: Character
    ): number {
        return Math.hypot(
            first.position.x - second.position.x,
            first.position.y - second.position.y
        );
    }

    public isWithinRange(
        caster: Character,
        target: Character,
        range: number
    ): boolean {
        return this.getDistance(caster, target) <= range;
    }
}

// export class WorldSpellTargetingSystem {
//     constructor(
//         private readonly world: TilemapSystem,
//         private readonly characterWorld: CharacterWorldAdapter
//     ) {}

//     public getCharacters(): readonly Character[] {
//         return this.world.characters;
//     }

//     public getPosition(
//         character: Character
//     ): Vector2 {
//         return this.characterWorld.getTilePosition(
//             character
//         );
//     }

//     public getDistance(
//         first: Character,
//         second: Character
//     ): number {
//         const a = this.getPosition(first);
//         const b = this.getPosition(second);

//         return Math.hypot(
//             b.x - a.x,
//             b.y - a.y
//         );
//     }

//     public getTargetsInRadius(
//         position: Vector2,
//         radius: number
//     ): Character[] {

//         return this.getCharacters().filter(character => {
//             const target = this.getPosition(character);

//             return Math.hypot(
//                 target.x - position.x,
//                 target.y - position.y
//             ) <= radius;
//         });
//     }

//     public getTargetsAroundCharacter(
//         character: Character,
//         radius: number
//     ): Character[] {

//         return this.getTargetsInRadius(
//             this.getPosition(character),
//             radius
//         );
//     }

//     public getCharacterAt(
//         x: number,
//         y: number
//     ): Character | undefined {
//         return this.getCharacters().find(character => {
//             const position = this.getPosition(character);

//             return position.x === x &&
//                 position.y === y;
//         });
//     }

//     public isWithinRange(
//         caster: Character,
//         target: Character,
//         range: number
//     ): boolean {
//         return this.getDistance(caster, target) <= range;
//     }

//     public isValidPosition(
//         position: Vector2
//     ): boolean {
//         return this.world.map.contains(
//             position
//             // position.x,
//             // position.y
//         );
//     }
// }

// export class WorldSpellTargetingSystem
//     implements SpellTargetingSystem {

//     constructor(
//         private readonly characters: readonly Character[]
//     ) {}

//     getCharactersInRadius(
//         position: Vector2,
//         radius: number
//     ): readonly Character[] {
//         return this.characters.filter(character => {
//             if (!character.isAlive) {
//                 return false;
//             }

//             const distance = Math.hypot(
//                 character.position.x - position.x,
//                 character.position.y - position.y
//             );

//             return distance <= radius;
//         });
//     }

//     isEnemy(
//         caster: Character,
//         target: Character
//     ): boolean {
//         return (
//             caster !== target &&
//             caster.faction !== target.faction
//         );
//     }
// }