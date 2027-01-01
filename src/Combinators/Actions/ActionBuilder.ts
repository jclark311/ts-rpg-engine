import type { Action } from "./Action";
import { Sequence } from "./Sequence";
import { Repeat } from "./Repeat";
import type { Predicate } from "../Predicates/Predicate";
import { Conditional } from "./Conditional";

export class ActionBuilder<T> {
    private constructor(
        private readonly action: Action<T>
    ) {}

    static from<T>(action: Action<T>): ActionBuilder<T> {
        return new ActionBuilder(action);
    }

    then(action: Action<T>): ActionBuilder<T> {
        return new ActionBuilder(
            new Sequence([this.action, action])
        );
    }

    repeat(count: number): ActionBuilder<T> {
        return new ActionBuilder(
            new Repeat(this.action, count)
        );
    }

    when(condition: Predicate<T>): ActionBuilder<T> {
        return new ActionBuilder(
            new Conditional(condition, this.action)
        );
    }

    otherwise(action: Action<T>): ActionBuilder<T> {
        const current = this.action;

        if (!(current instanceof Conditional)) {
            throw new Error(
                "otherwise() requires a preceding when()"
            );
        }

        // A specialized conditional builder would
        // be preferable for supporting this operation.
        throw new Error("otherwise() is not implemented");
    }

    build(): Action<T> {
        return this.action;
    }
}

// Fluent Version:
// export class ActionBuilder<T> {
//     private constructor(
//         private readonly action: Action<T>
//     ) {}

//     static from<T>(action: Action<T>): ActionBuilder<T> {
//         return new ActionBuilder(action);
//     }

//     static weighted<T>(
//         ...entries: WeightedEntry<Action<T>>[]
//     ): ActionBuilder<T> {
//         return new ActionBuilder(
//             new Weighted(entries)
//         );
//     }

//     static parallel<T>(
//         ...actions: Action<T>[]
//     ): ActionBuilder<T> {
//         return new ActionBuilder(
//             new Parallel(actions)
//         );
//     }

//     then(...actions: Action<T>[]): ActionBuilder<T> {
//         return new ActionBuilder(
//             new Sequence([
//                 this.action,
//                 ...actions
//             ])
//         );
//     }

//     alongside(...actions: Action<T>[]): ActionBuilder<T> {
//         return new ActionBuilder(
//             new Parallel([
//                 this.action,
//                 ...actions
//             ])
//         );
//     }

//     build(): Action<T> {
//         return this.action;
//     }
// }

// Fluent spell construction
// const lightningSpell = ActionBuilder
//     .parallel<CombatContext>(
//         new PlayAnimation("cast-lightning"),
//         new PlaySound("thunder")
//     )
//     .then(
//         new DamageAction(60),
//         new SpawnParticles("lightning-impact")
//     )
//     .build();


// Fluent enemy AI construction
// const bossAI = ActionBuilder
//     .weighted<CombatContext>(
//         {
//             value: dragonFireAttack,
//             weight: 50
//         },
//         {
//             value: dragonTailAttack,
//             weight: 30
//         },
//         {
//             value: lightningSpell,
//             weight: 15
//         },
//         {
//             value: dragonHeal,
//             weight: 5
//         }
//     )
//     .build();