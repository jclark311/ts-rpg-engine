import {
    type CombatAction
} from "../Actions/CombatAction";
import { BaseCombatAction } from "../Actions/BaseCombatAction";
import type { CombatContext } from "../CombatContext";
import type { CombatResult } from "../CombatResult";

export type CombatPredicate =
    (context: CombatContext) => boolean;

export class ConditionalAction extends BaseCombatAction {

    constructor(
        id: string,
        name: string,
        private readonly predicate: CombatPredicate,
        private readonly whenTrue: CombatAction,
        private readonly whenFalse?: CombatAction
    ) {
        super(id, name);
    }

    protected perform(
        context: CombatContext
    ): CombatResult {

        const action = this.predicate(context)
            ? this.whenTrue
            : this.whenFalse;

        if (!action) {
            return {
                actionId: this.id,
                status: "skipped"
            };
        }

        const result = action.execute(context);

        return {
            ...result,
            actionId: this.id,
            children: [result]
        };
    }
}

// const desperateAttack = new ConditionalAction(
//     "desperate-attack",
//     "Desperate Attack",

//     context =>
//         context.actor.hp / context.actor.maxHp < 0.25,

//     new CastSpellAction("meteor"),

//     new AttackAction(new PhysicalDamageStrategy())
// );