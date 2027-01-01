// import { BaseCombatAction } from "./CombatAction";
import type { CombatContext } from "../CombatContext";
import type { CombatResult } from "../CombatResult";
import type { DamageStrategy } from "../Strategies/DamageStrategy";
import { BaseCombatAction } from "./BaseCombatAction";

// import { BaseCombatAction } from "./CombatAction";
import type { Combatant } from "../Combatant";
// import { CombatContext } from "../CombatContext";
// import { CombatResult } from "../CombatResult";
// import { DamageStrategy } from "../strategies/DamageStrategy";

export class AttackAction<
    T extends Combatant = Combatant
> extends BaseCombatAction<T> {

    constructor(
        private readonly damageStrategy: DamageStrategy
    ) {
        super("attack", "Attack");
    }

    public override canExecute(
        context: CombatContext<T>
    ): boolean {

        return super.canExecute(context)
            && context.targets.some(target =>
                target.isAlive
                && target.teamId !== context.actor.teamId
            );
    }

    protected override perform(
        context: CombatContext<T>
    ): CombatResult {

        const target = context.targets.find(target =>
            target.isAlive
            && target.teamId !== context.actor.teamId
        );

        if (!target) {
            return {
                actionId: this.id,
                status: "failure",
                message: "No valid attack target."
            };
        }

        const result = this.damageStrategy.calculate(
            context.actor,
            target,
            context.random
        );

        if (!result.hit) {
            return {
                actionId: this.id,
                status: "success",
                damage: 0,
                message: `${context.actor.name} missed.`
            };
        }

        const previousHp = target.hp;

        target.takeDamage(result.damage);

        const actualDamage = previousHp - target.hp;

        context.events.publish("combat:damage", {
            source: context.actor,
            target,
            amount: actualDamage,
            critical: result.critical
        });

        return {
            actionId: this.id,
            status: "success",
            damage: actualDamage,
            critical: result.critical,
            message:
                `${context.actor.name} attacks ${target.name}`
                + ` for ${actualDamage} damage.`
        };
    }
}

// export class AttackAction extends BaseCombatAction {

//     constructor(
//         private readonly damageStrategy: DamageStrategy
//     ) {
//         super("attack", "Attack");
//     }

//     public override canExecute(
//         context: CombatContext
//     ): boolean {

//         return super.canExecute(context)
//             && context.targets.some(target =>
//                 target.isAlive
//                 && target.teamId !== context.actor.teamId
//             );
//     }

//     protected perform(
//         context: CombatContext
//     ): CombatResult {

//         const target = context.targets.find(target =>
//             target.isAlive
//             && target.teamId !== context.actor.teamId
//         )!;

//         const result = this.damageStrategy.calculate(
//             context.actor,
//             target,
//             context.random
//         );

//         if (!result.hit) {
//             return {
//                 actionId: this.id,
//                 status: "success",
//                 damage: 0,
//                 message: `${context.actor.name} missed.`
//             };
//         }

//         const previousHp = target.hp;

//         target.takeDamage(result.damage);

//         const actualDamage = previousHp - target.hp;

//         context.events.publish("combat:damage", {
//             source: context.actor,
//             target,
//             amount: actualDamage,
//             critical: result.critical
//         });

//         return {
//             actionId: this.id,
//             status: "success",
//             damage: actualDamage,
//             critical: result.critical,
//             message:
//                 `${context.actor.name} attacks ${target.name}`
//                 + ` for ${actualDamage} damage.`
//         };
//     }
// }