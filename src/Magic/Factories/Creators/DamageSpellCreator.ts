import { Spell } from "../../Spell";
import type { SpellCreator } from "./SpellCreator";
import type { DamageSpellConfig } from "../../SpellConfig";
import { DamageSpell } from "../../Spells/DamageSpell";

export class DamageSpellCreator
    implements SpellCreator<DamageSpellConfig> {

    create(config: DamageSpellConfig): Spell {
        return new DamageSpell(
            config,
            config.power,
            config.element
        );
    }
}