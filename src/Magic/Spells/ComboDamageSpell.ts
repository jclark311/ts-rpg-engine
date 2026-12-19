import { Spell } from "../Spell";
import type { SpellDefinition } from "../SpellDefinition";
import { type ComboDamageConfig, ComboDamageEffect } from "../Effects/ComboDamageEffect";

export class ComboDamageSpell extends Spell {
    constructor(
        definition: SpellDefinition,
        public readonly config: ComboDamageConfig
    ) {
        super(definition, [
            new ComboDamageEffect(config)
        ]);
    }
}

// const inferno = new ComboDamageSpell(
//     {
//         id: "inferno",
//         name: "Inferno",
//         description: "Unleashes a powerful fire combo.",
//         manaCost: 30,
//         cooldown: 5
//     },
//     {
//         power: 60,
//         element: "fire",
//         combos: [
//             {
//                 sequence: [
//                     "fireball",
//                     "wind-slash"
//                 ],
//                 window: 5,
//                 multiplier: 2.0,
//                 bonusEffects: [
//                     new ApplyStatusEffect("burn", 5)
//                 ]
//             },
//             {
//                 sequence: [
//                     "fireball",
//                     "fireball"
//                 ],
//                 window: 8,
//                 multiplier: 1.5
//             }
//         ]
//     }
// );