import type { SpellConfig } from "../../SpellConfig";
import { Spell } from "../../Spell";

export interface SpellCreator<T extends SpellConfig> {
    create(config: T): Spell;
}