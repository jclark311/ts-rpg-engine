import type { CombatContext } from "../../Combat/CombatContext";

export interface Action<TContext> {
    execute(context: TContext): void;
}

// class AttackAction implements Action<CombatContext> {
//     execute(context: CombatContext): void {
//         const { attacker, target } = context;

//         const damage = Math.max(
//             0,
//             attacker.attack - target.defense
//         );

//         target.takeDamage(damage);
//     }
// }

// class HealAction implements Action<CombatContext> {
//     constructor(private readonly amount: number) {}

//     execute(context: CombatContext): void {
//         context.attacker.heal(this.amount);
//     }
// }

// class FireAction implements Action<CombatContext> {
//     constructor(private readonly damage: number) {}

//     execute(context: CombatContext): void {
//         context.target.takeDamage(this.damage);
//     }
// }