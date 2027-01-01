import type { SpellCastingPort } from "./SpellCastingPort";
import type { Combatant } from "./Combatant";
import type { SpellCastRequest } from "../Magic/SpellCastRequest";
import type { SpellCastResult } from "../Magic/SpellCastResult";

export class SpellCastingAdapter<
    T extends Combatant = Combatant
> implements SpellCastingPort<T> {

    constructor(
        private readonly castSpell: (
            request: SpellCastRequest<T>
        ) => SpellCastResult
    ) {}

    public cast(
        request: SpellCastRequest<T>
    ): SpellCastResult {

        return this.castSpell(request);
    }
}

// export class SpellCastingAdapter implements SpellCastingPort {
//     constructor(
//         private readonly castSpell: (
//             request: SpellCastRequest
//         ) => SpellCastOutcome
//     ) {}

//     public cast(
//         request: SpellCastRequest
//     ): SpellCastOutcome {

//         return this.castSpell(request);
//     }
// }