import type { SpellCreator } from "./SpellCreator";
import type { DoTSpellConfig } from "../../SpellConfig";
import { Spell } from "../../Spell";
import { DoTDamageSpell } from "../../Spells/DoTDamageSpell";

export class DoTSpellCreator
    implements SpellCreator<DoTSpellConfig> {

    create(config: DoTSpellConfig): Spell {
        return new DoTDamageSpell(
            config,
            config
        );
    }
}