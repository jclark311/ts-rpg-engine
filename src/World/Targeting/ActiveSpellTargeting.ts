import type { Combatant } from "../../Combat/Combatant";
import type { SpellTargetingProvider } from "./SpellTargetingProvider";
import { TilemapSystem } from "../Tilemap/TilemapSystem";
import type { Vector2 } from "../../Graphics/SpriteTypes";

// export class ActiveMapSpellTargeting<
//     T extends Combatant
// > implements SpellTargetingProvider<T> {

//     constructor(
//         private readonly world: TilemapSystem<T>
//     ) {}

//     getCharactersInRadius(
//         position: Vector2,
//         radius: number
//     ): T[] {

//         return this.world.spellTargeting
//             .getCharactersInRadius(
//                 position,
//                 radius
//             );
//     }

//     isEnemy(
//         caster: T,
//         target: T
//     ): boolean {

//         return this.world.spellTargeting
//             .isEnemy(caster, target);
//     }
// }

// Update GameContext constructor:
// this.spellCastingSystem =
//     new SpellCastingSystem(
//         this.eventBus,
//         new ActiveMapSpellTargeting(
//             this.tilemapSystem
//         ),
//         this.gameClock
//     );