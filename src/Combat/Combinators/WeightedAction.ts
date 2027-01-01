import {
    type CombatAction
} from "../Actions/CombatAction";
import { BaseCombatAction } from "../Actions/BaseCombatAction";
import type { CombatContext } from "../CombatContext";
import type { CombatResult } from "../CombatResult";
import type { Combatant } from "../Combatant";

export interface WeightedActionEntry<
    T extends Combatant = Combatant
> {

    readonly action: CombatAction<T>;

    readonly weight:
        | number
        | ((context: CombatContext<T>) => number);
}
// export interface WeightedActionEntry {

//     readonly action: CombatAction;

//     readonly weight:
//         | number
//         | ((context: CombatContext) => number);
// }

export class WeightedAction extends BaseCombatAction {

    constructor(
        id: string,
        name: string,
        private readonly entries:
            readonly WeightedActionEntry[]
    ) {
        super(id, name);
    }

    protected perform(
        context: CombatContext
    ): CombatResult {

        const candidates = this.entries
            .filter(entry =>
                entry.action.canExecute(context)
            )
            .map(entry => ({
                action: entry.action,
                weight: typeof entry.weight === "function"
                    ? entry.weight(context)
                    : entry.weight
            }));

        for (const candidate of candidates) {
            if (
                !Number.isFinite(candidate.weight)
                || candidate.weight < 0
            ) {
                throw new RangeError("Invalid action weight.");
            }
        }

        const eligible = candidates.filter(
            candidate => candidate.weight > 0
        );

        const totalWeight = eligible.reduce(
            (total, candidate) =>
                total + candidate.weight,
            0
        );

        if (totalWeight === 0) {
            return {
                actionId: this.id,
                status: "failure",
                message: "No eligible actions."
            };
        }

        let roll = context.random.next() * totalWeight;

        for (const candidate of eligible) {

            roll -= candidate.weight;

            if (roll < 0) {

                const result =
                    candidate.action.execute(context);

                return {
                    ...result,
                    actionId: this.id,
                    children: [result]
                };
            }
        }

        return {
            actionId: this.id,
            status: "failure"
        };
    }
}

// Dynamic Enemy AI Example:
// const enemyAI = new WeightedAction(
//     "enemy-ai",
//     "Enemy AI",
//     [
//         {
//             action: new AttackAction(
//                 new PhysicalDamageStrategy()
//             ),
//             weight: 50
//         },
//         {
//             action: new CastSpellAction("fireball"),
//             weight: 30
//         },
//         {
//             action: new CastSpellAction("poison"),
//             weight: 15
//         },
//         {
//             action: new CastSpellAction("meteor"),

//             weight: context =>
//                 context.actor.hp / context.actor.maxHp < 0.25
//                     ? 50
//                     : 5
//         }
//     ]
// );