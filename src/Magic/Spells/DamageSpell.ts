import { Spell } from "../Spell";
import type { SpellDefinition } from "../SpellDefinition";
import { DamageEffect } from "../Effects/DamageEffect";

export class DamageSpell extends Spell {
    constructor(
        definition: SpellDefinition,
        power: number,
        element: string
    ) {
        super(definition, [
            new DamageEffect(power, element)
        ]);
    }
}