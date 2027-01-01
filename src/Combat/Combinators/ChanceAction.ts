import { type CombatAction } from "../Actions/CombatAction";
import { BaseCombatAction } from "../Actions/BaseCombatAction";

import type { CombatContext } from "../CombatContext";
import type { CombatResult } from "../CombatResult";

export class ChanceAction extends BaseCombatAction {
    constructor(
        id: string,
        name: string,
        private readonly probability: number,
        private readonly action: CombatAction
    ) {
        super(id, name);

        if (
            !Number.isFinite(probability)
            || probability < 0
            || probability > 1
        ) {
            throw new RangeError(
                "Probability must be between 0 and 1."
            );
        }
    }

    protected perform(
        context: CombatContext
    ): CombatResult {

        if (context.random.next() >= this.probability) {
            return {
                actionId: this.id,
                status: "skipped"
            };
        }

        const result = this.action.execute(context);

        return {
            ...result,
            actionId: this.id,
            children: [result]
        };
    }
}

// Example: A weapon has a 30% chance to cast lightning after attacking.
// const thunderBlade = new SequenceAction(
//     "thunder-blade",
//     "Thunder Blade",
//     [
//         new AttackAction(new PhysicalDamageStrategy()),

//         new ChanceAction(
//             "lightning-proc",
//             "Lightning Proc",
//             0.30,
//             new CastSpellAction("lightning")
//         )
//     ]
// );