import type { SpellCreator } from "./SpellCreator";
import type { CompositeSpellConfig } from "../../SpellConfig";
import { Spell } from "../../Spell";
import { SpellEffectFactory } from "../SpellEffectFactory";

export class CompositeSpellCreator
    implements SpellCreator<CompositeSpellConfig> {

    constructor(
        private readonly effectFactory:
            SpellEffectFactory
    ) {}

    create(config: CompositeSpellConfig): Spell {
        return new Spell(
            config,
            config.effects.map(
                effect => this.effectFactory.create(effect)
            )
        );
    }
}