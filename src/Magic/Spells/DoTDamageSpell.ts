import { Spell } from "../Spell";
import type { SpellDefinition } from "../SpellDefinition";
import type { DoTDamageConfig } from "../Effects/DoTDamageEffect";
import { DoTDamageEffect } from "../Effects/DoTDamageEffect";

export class DoTDamageSpell extends Spell {
    constructor(
        definition: SpellDefinition,
        public readonly config: DoTDamageConfig
    ) {
        super(definition, [
            new DoTDamageEffect(
                definition.id,
                config
            )
        ]);
    }
}

// const poison = new DoTDamageSpell(
//     {
//         id: "poison",
//         name: "Poison",
//         description: "Inflicts periodic poison damage.",
//         manaCost: 15,
//         cooldown: 4
//     },
//     {
//         power: 10,
//         element: "poison",
//         duration: 10,
//         interval: 2,
//         magicScaling: 0.5,
//         stacking: "stack",
//         maxStacks: 3
//     }
// );

// mage.learnSpell(poison);

// mage.castSpell("poison", [goblin]);