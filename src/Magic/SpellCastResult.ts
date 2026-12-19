import { Spell } from "./Spell";

export type SpellCastResult =
    | {
        success: true;
        spell: Spell;
    }
    | {
        success: false;
        reason: string;
    };