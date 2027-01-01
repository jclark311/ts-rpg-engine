import { ActionCombinator } from "./ActionCombinator";
import type { CombatContext } from "../CombatContext";
import type { Combatant } from "../Combatant";

import {
    type CombatResult,
    combineResults
} from "../CombatResult";

export class ParallelAction<
    T extends Combatant = Combatant
> extends ActionCombinator<T> {

    protected perform(
        context: CombatContext<T>
    ): CombatResult {

        const results = this.actions.map(
            action => action.execute(context)
        );

        return combineResults(this.id, results);
    }
}

// export class ParallelAction extends ActionCombinator {
//     protected perform(
//         context: CombatContext
//     ): CombatResult {

//         const results = this.actions.map(action =>
//             action.execute(context)
//         );

//         return combineResults(this.id, results);
//     }
// }

// const elementalBurst = new ParallelAction(
//     "elemental-burst",
//     "Elemental Burst",
//     [
//         new CastSpellAction("fireball"),
//         new CastSpellAction("ice-nova"),
//         new CastSpellAction("lightning")
//     ]
// );