import type { SpellDefinition } from "./SpellDefinition";
import type { AoEDamageConfig } from "./Effects/AoEDamageEffect";
import type { DoTDamageConfig } from "./Effects/DoTDamageEffect";

export type SpellEffectConfig =
    | {
        type: "damage";
        power: number;
        element: string;
    }
    | {
        type: "heal";
        power: number;
    }
    | {
        type: "status";
        statusId: string;
        duration: number;
    };

export interface DamageSpellConfig
    extends SpellDefinition {

    readonly type: "damage";
    readonly power: number;
    readonly element: string;
}

export interface AoESpellConfig
    extends SpellDefinition, AoEDamageConfig {

    readonly type: "aoe";
}

export interface DoTSpellConfig
    extends SpellDefinition, DoTDamageConfig {

    readonly type: "dot";
}

export interface SpellComboConfig {
    readonly sequence: readonly string[];
    readonly window: number;
    readonly multiplier: number;

    readonly bonusEffects?:
        readonly SpellEffectConfig[];
}

export interface ComboSpellConfig
    extends SpellDefinition {

    readonly type: "combo";
    readonly power: number;
    readonly element: string;

    readonly combos: readonly SpellComboConfig[];
}

export interface CompositeSpellConfig
    extends SpellDefinition {

    readonly type: "composite";

    readonly effects: readonly SpellEffectConfig[];
}

export type SpellConfig =
    | DamageSpellConfig
    | AoESpellConfig
    | ComboSpellConfig
    | DoTSpellConfig
    | CompositeSpellConfig;

// export type SpellEffectConfig =
//     | {
//         type: "damage";
//         power: number;
//         element: string;
//     }
//     | {
//         type: "heal";
//         power: number;
//     }
//     | {
//         type: "status";
//         statusId: string;
//         duration: number;
//     };

// export interface SpellConfig extends SpellDefinition {
//     effects: SpellEffectConfig[];
// }

// Original Implementation:
// export interface SpellConfig {
//   id: string;
//   manaCost: number;
//   range: number;
//   radius?: number;
//   target: 'enemy' | 'ally';
//   effect: EffectConfig;
// }