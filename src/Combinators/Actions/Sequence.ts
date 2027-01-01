import type { Action } from "./Action";

export class Sequence<T> implements Action<T> {
    constructor(
        private readonly actions: readonly Action<T>[]
    ) {}

    execute(context: T): void {
        for (const action of this.actions) {
            action.execute(context);
        }
    }
}

// const fireSword = new Sequence<CombatContext>([
//     new AttackAction(),
//     new FireAction(15)
// ]);

// const lifeStealingSword = new Sequence<CombatContext>([
//     new AttackAction(),
//     new HealAction(10)
// ]);

// const enchantedSword = new Sequence<CombatContext>([
//     fireSword,
//     lifeStealingSword
// ]);

// const hero = new Character("Hero", 100, 25, 10);
// const enemy = new Character("Goblin", 80, 15, 5);

// enchantedSword.execute({
//     attacker: hero,
//     target: enemy
// });