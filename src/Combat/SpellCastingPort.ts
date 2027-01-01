import type { Combatant } from "./Combatant";
import type { Vector2 } from "../Graphics/SpriteTypes";
import type { SpellCastRequest } from "../Magic/SpellCastRequest";
import type { SpellCastResult } from "../Magic/SpellCastResult";

export interface SpellCastingPort<
    T extends Combatant = Combatant
> {

    cast(
        request: SpellCastRequest<T>
    ): SpellCastResult;
}

// export interface SpellCastRequest {
//     readonly spellId: string;
//     readonly caster: Combatant;
//     readonly targets: readonly Combatant[];
//     readonly position?: Vector2;
// }

// export interface SpellCastOutcome {
//     readonly success: boolean;
//     readonly reason?: string;
// }

// export interface SpellCastingPort {
//     cast(request: SpellCastRequest): SpellCastOutcome;
// }