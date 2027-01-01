import type { Action } from "./Action";
import type { Weight } from "../Weights/Weight";
import { WeightedSelector } from "../Selection/WeightedSelector";

export interface DynamicWeightedEntry<T> {
    readonly action: Action<T>;
    readonly weight: Weight<T>;
}

export class DynamicWeighted<T> implements Action<T> {
    constructor(
        private readonly entries:
            readonly DynamicWeightedEntry<T>[],

        private readonly fallback?: Action<T>,

        private readonly selector:
            WeightedSelector<Action<T>> =
                new WeightedSelector<Action<T>>()
    ) {}

    async execute(context: T): Promise<void> {
        const entries = this.entries.map(entry => {
            const weight = entry.weight.evaluate(context);

            if (!Number.isFinite(weight) || weight < 0) {
                throw new Error("Invalid dynamic weight");
            }

            return {
                value: entry.action,
                weight
            };
        });

        if (!entries.some(entry => entry.weight > 0)) {
            await this.fallback?.execute(context);
            return;
        }

        const action = this.selector.select(entries);

        await action.execute(context);
    }
}

// Dynamic Weighted example: adaptive enemy AI
// An enemy should become more likely to heal as its health decreases and should never cast a spell if it has insufficient mana.

// Assume the Character class has health, maxHealth, and mana properties.
// const healthRatio = (character: Character): number =>
//     character.health / character.maxHealth;


// const adaptiveEnemyAI = new DynamicWeighted<CombatContext>([
//     {
//         action: new AttackAction(),

//         weight: new DynamicWeight(context =>
//             healthRatio(context.attacker) * 50
//         )
//     },
//     {
//         action: new HealAction(30),

//         weight: new DynamicWeight(context =>
//             (1 - healthRatio(context.attacker)) * 80
//         )
//     },
//     {
//         action: new FireAction(40),

//         weight: new ConditionalWeight(
//             new Condition(context =>
//                 context.attacker.mana >= 20
//             ),
//             new ConstantWeight(30)
//         )
//     },
//     {
//         action: new DefendAction(),

//         weight: new DynamicWeight(context =>
//             (1 - healthRatio(context.attacker)) * 40
//         )
//     }
// ], new DefendAction());