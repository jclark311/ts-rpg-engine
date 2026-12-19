import { Character } from '../Character/Character';
import type { Vector2 } from '../Graphics/SpriteTypes';
import type { SpellTargetingSystem } from './Systems/SpellTargetingSystem';

export interface SpellContext {
    readonly caster: Character;
    readonly targets: readonly Character[];

    readonly position?: Vector2;

    readonly timestamp: number;
    readonly targeting: SpellTargetingSystem;
}

// First Spell Refactor - Before AoE, Combo, and DoT
// export interface SpellContext {
//     readonly caster: Character;
//     readonly targets: readonly Character[];
//     readonly timestamp: number;
// }

// Original Implementation:
// export interface SpellContext {
//   caster: Character;
//   targets: Character[];
//   events: GameEventBus;
// }
