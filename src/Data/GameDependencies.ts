import { CombatSystem } from "../Combat/CombatSystem";
import { Character } from "../Character/Character";
import { GameClock } from "../Core/GameClock";
import { SpellCastingSystem } from "../Magic/Systems/SpellCastingSystem";
import { GameEventBus } from "../Core/GameEventBus";
import { TilemapSystem } from "../World/TilemapSystem";

// export interface CombatServices {
//     combatSystem: CombatSystem<Character>;
//     combatActionFactory: CombatActionFactory<Character>;
// }

// export interface GameDependencies {
//     createCombatServices(
//         eventBus: GameEventBus,
//         clock: GameClock,
//         spellCastingSystem: SpellCastingSystem,
//         tilemapSystem: TilemapSystem<Character>
//     ): CombatServices;

//     updateClock(
//         clock: GameClock,
//         deltaTime: number
//     ): void;

//     updateSpells(
//         system: SpellCastingSystem,
//         deltaTime: number
//     ): void;

//     updateCombat(
//         system: CombatSystem<Character>,
//         deltaTime: number
//     ): void;
// }