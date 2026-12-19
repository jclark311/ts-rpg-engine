import { Character } from "../Character/Character";
import { Spell } from "../Magic/Spell";

export interface SpellEvents {
    "spell:cast": {
        spell: Spell;
        caster: Character;
        targets: readonly Character[];
    };
}