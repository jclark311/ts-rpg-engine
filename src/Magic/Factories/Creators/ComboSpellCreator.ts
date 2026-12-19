import type { SpellCreator } from "./SpellCreator";
import type { ComboSpellConfig } from "../../SpellConfig";
import { Spell } from "../../Spell";
import { ComboDamageSpell } from "../../Spells/ComboDamageSpell";
import { SpellEffectFactory } from "../SpellEffectFactory";
import type { SpellCombo } from "../../Effects/ComboDamageEffect";

export class ComboSpellCreator
    implements SpellCreator<ComboSpellConfig> {

    constructor(
        private readonly effectFactory:
            SpellEffectFactory
    ) {}

    create(config: ComboSpellConfig): Spell {
        const combos: SpellCombo[] =
            config.combos.map(combo => ({
                sequence: combo.sequence,
                window: combo.window,
                multiplier: combo.multiplier,

                bonusEffects:
                    combo.bonusEffects?.map(
                        effect =>
                            this.effectFactory.create(effect)
                    )
            }));

        return new ComboDamageSpell(
            config,
            {
                power: config.power,
                element: config.element,
                combos
            }
        );
    }
}