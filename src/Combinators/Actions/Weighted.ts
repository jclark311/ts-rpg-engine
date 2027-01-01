import type { Action } from "./Action";
import type { WeightedEntry } from "../Selection/WeightedEntry";
import { WeightedSelector } from "../Selection/WeightedSelector";

export class Weighted<T> implements Action<T> {
    constructor(
        private readonly entries:
            readonly WeightedEntry<Action<T>>[],

        private readonly selector:
            WeightedSelector<Action<T>> =
                new WeightedSelector<Action<T>>()
    ) {}

    async execute(context: T): Promise<void> {
        const action = this.selector.select(this.entries);

        await action.execute(context);
    }
}

// Weighted example: enemy combat AI
// const enemyAttack = new Weighted<CombatContext>([
//     {
//         value: new AttackAction(),
//         weight: 50
//     },
//     {
//         value: new FireAction(30),
//         weight: 25
//     },
//     {
//         value: new HealAction(20),
//         weight: 15
//     },
//     {
//         value: new DefendAction(),
//         weight: 10
//     }
// ]);

// await enemyAttack.execute(combatContext);