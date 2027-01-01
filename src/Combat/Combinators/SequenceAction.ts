import { ActionCombinator } from "./ActionCombinator";
import type { CombatAction } from "../Actions/CombatAction";
import type { CombatContext } from "../CombatContext";
import type { Combatant } from "../Combatant";

import {
    type CombatResult,
    combineResults
} from "../CombatResult";

export class SequenceAction<
    T extends Combatant = Combatant
> extends ActionCombinator<T> {

    constructor(
        id: string,
        name: string,
        actions: readonly CombatAction<T>[],
        private readonly stopOnFailure = true
    ) {
        super(id, name, actions);
    }

    protected perform(
        context: CombatContext<T>
    ): CombatResult {
        const results: CombatResult[] = [];

        for (const action of this.actions) {
            if (!context.actor.isAlive) {
                break;
            }

            const result = action.execute(context);

            results.push(result);

            if (
                this.stopOnFailure
                && (
                    result.status === "failure"
                    || result.status === "partial"
                )
            ) {
                break;
            }
        }

        return combineResults(this.id, results);
    }
}


// export class SequenceAction extends ActionCombinator {

//     constructor(
//         id: string,
//         name: string,
//         actions: readonly CombatAction[],
//         private readonly stopOnFailure = true
//     ) {
//         super(id, name, actions);
//     }

//     protected perform(
//         context: CombatContext
//     ): CombatResult {

//         const results: CombatResult[] = [];

//         for (const action of this.actions) {

//             if (!context.actor.isAlive) {
//                 break;
//             }

//             const result = action.execute(context);

//             results.push(result);

//             if (
//                 this.stopOnFailure
//                 && (
//                     result.status === "failure"
//                     || result.status === "partial"
//                 )
//             ) {
//                 break;
//             }
//         }

//         return combineResults(this.id, results);
//     }
// }

// const flamingSword = new SequenceAction(
//     "flaming-sword",
//     "Flaming Sword",
//     [
//         new AttackAction(new PhysicalDamageStrategy()),
//         new CastSpellAction("fireball")
//     ]
// );