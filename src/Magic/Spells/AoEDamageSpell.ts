import { Spell } from "../Spell";
import type { SpellDefinition } from "../SpellDefinition";
import { AoEDamageEffect, type AoEDamageConfig } from "../Effects/AoEDamageEffect";
import type { SpellContext } from "../SpellContext";

export class AoEDamageSpell extends Spell {
    constructor(
        definition: SpellDefinition,
        public readonly config: AoEDamageConfig
    ) {
        super(definition, [
            new AoEDamageEffect(config)
        ]);
    }

    validate(
        context: SpellContext
    ): string | undefined {
        if (
            this.config.center === "target" &&
            !context.targets[0]?.isAlive
        ) {
            return "A living target is required";
        }

        if (
            this.config.center === "position" &&
            !context.position
        ) {
            return "A ground position is required";
        }

        return undefined;
    }
}