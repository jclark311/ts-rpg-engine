import type { SpellCreator } from "./SpellCreator";
import type { AoESpellConfig } from "../../SpellConfig";
import { Spell } from "../../Spell";
import { AoEDamageSpell } from "../../Spells/AoEDamageSpell";

export class AoESpellCreator
    implements SpellCreator<AoESpellConfig> {

    create(config: AoESpellConfig): Spell {
        return new AoEDamageSpell(
            config,
            config
        );
    }
}