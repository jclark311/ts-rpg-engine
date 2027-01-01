import type { CombatContext } from "../CombatContext";
import type { CombatResult } from "../CombatResult";
import type { Combatant } from "../Combatant";

export interface CombatAction<
    T extends Combatant = Combatant
> {
    readonly id: string;
    readonly name: string;

    canExecute(context: CombatContext<T>): boolean;
    execute(context: CombatContext<T>): CombatResult;
}

// export interface CombatAction {
//     readonly id: string;
//     readonly name: string;

//     canExecute(context: CombatContext): boolean;

//     execute(context: CombatContext): CombatResult;
// }

// export abstract class BaseCombatAction
//     implements CombatAction {

//     constructor(
//         public readonly id: string,
//         public readonly name: string
//     ) {}

//     public canExecute(context: CombatContext): boolean {
//         return context.actor.isAlive;
//     }

//     public execute(context: CombatContext): CombatResult {

//         if (!this.canExecute(context)) {
//             return {
//                 actionId: this.id,
//                 status: "failure",
//                 message: `${this.name} cannot be executed.`
//             };
//         }

//         return this.perform(context);
//     }

//     protected abstract perform(
//         context: CombatContext
//     ): CombatResult;
// }