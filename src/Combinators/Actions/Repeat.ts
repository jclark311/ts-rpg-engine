import type { Action } from "./Action";
import type { Predicate } from "../Predicates/Predicate";

export class Repeat<T> implements Action<T> {
    constructor(
        private readonly action: Action<T>,
        private readonly count: number,
        private readonly condition?: Predicate<T>
    ) {
        if (!Number.isInteger(count) || count < 0) {
            throw new Error("Invalid repeat count");
        }
    }

    execute(context: T): void {
        for (let i = 0; i < this.count; i++) {
            if (
                this.condition &&
                !this.condition.test(context)
            ) {
                break;
            }

            this.action.execute(context);
        }
    }
}

// Multi-hit attack:
// const targetIsAlive = new Condition<CombatContext>(
//     context => context.target.isAlive
// );

// const tripleStrike = new Repeat<CombatContext>(
//     new AttackAction(),
//     3,
//     targetIsAlive
// );


// Combinators can also wrap other combinators.
// const elementalFury = new Repeat<CombatContext>(
//     new Sequence<CombatContext>([
//         new AttackAction(),
//         new FireAction(10)
//     ]),
//     3,
//     targetIsAlive
// );