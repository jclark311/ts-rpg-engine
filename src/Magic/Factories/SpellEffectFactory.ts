import type { SpellEffectConfig } from "../SpellConfig";
import type { SpellEffect } from "../Effects/SpellEffect";
import { DamageEffect } from "../Effects/DamageEffect";
import { HealEffect } from "../Effects/HealEffect";
import { ApplyStatusEffect } from "../Effects/ApplyStatusEffect";

export class SpellEffectFactory {
    create(config: SpellEffectConfig): SpellEffect {
        switch (config.type) {
            case "damage":
                return new DamageEffect(
                    config.power,
                    config.element
                );

            case "heal":
                return new HealEffect(config.power);

            case "status":
                return new ApplyStatusEffect(
                    config.statusId,
                    config.duration
                );
        }
    }
}