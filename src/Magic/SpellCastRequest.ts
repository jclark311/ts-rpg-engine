import type { Vector2 } from "../Graphics/SpriteTypes";
import type { Combatant } from "../Combat/Combatant";

export interface SpellCastRequest<
    T extends Combatant = Combatant
> {
    readonly spellId: string;
    readonly caster: T;
    readonly targets: readonly T[];
    readonly position?: Vector2;
}