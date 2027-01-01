import type { Action } from "./Action";
import type { Predicate } from "../Predicates/Predicate";

export class Conditional<T> implements Action<T> {
    constructor(
        private readonly condition: Predicate<T>,
        private readonly onTrue: Action<T>,
        private readonly onFalse?: Action<T>
    ) {}

    execute(context: T): void {
        if (this.condition.test(context)) {
            this.onTrue.execute(context);
        } else {
            this.onFalse?.execute(context);
        }
    }
}

// const isLowHealth = new Condition<CombatContext>(
//     context => context.attacker.health < 30
// );

// const smartAttack = new Conditional<CombatContext>(
//     isLowHealth,
//     new HealAction(25),
//     new AttackAction()
// );

// smartAttack.execute({
//     attacker: hero,
//     target: enemy
// });