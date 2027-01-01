import type { Behavior } from "../Behavior";
import type { WeightedEntry } from "../../../Combinators/Selection/WeightedEntry";
import { WeightedSelector } from "../../../Combinators/Selection/WeightedSelector";
import { BehaviorStatus } from "../BehaviorStatus";

export class WeightedBehavior<T> implements Behavior<T> {
    private active?: Behavior<T>;

    constructor(
        private readonly children:
            readonly WeightedEntry<Behavior<T>>[],

        private readonly selector:
            WeightedSelector<Behavior<T>> =
                new WeightedSelector<Behavior<T>>()
    ) {}

    tick(context: T): BehaviorStatus {
        if (!this.active) {
            this.active = this.selector.select(this.children);
        }

        const status = this.active.tick(context);

        if (status !== BehaviorStatus.Running) {
            this.reset();
        }

        return status;
    }

    reset(): void {
        this.active?.reset();
        this.active = undefined;
    }
}

// Enemy behavior tree example
// const combatBehavior = new WeightedBehavior<AIContext>([
//     {
//         value: new MeleeAttackBehavior(),
//         weight: 40
//     },
//     {
//         value: new RangedAttackBehavior(),
//         weight: 30
//     },
//     {
//         value: new FlankTargetBehavior(),
//         weight: 20
//     },
//     {
//         value: new RetreatBehavior(),
//         weight: 10
//     }
// ]);