import type { CombatAction } from "./CombatAction";
import type { Combatant } from "../Combatant";
import type { CombatContext } from "../CombatContext";
import type { CombatResult } from "../CombatResult";


export abstract class BaseCombatAction<
    T extends Combatant = Combatant
> implements CombatAction<T> {

    constructor(
        public readonly id: string,
        public readonly name: string
    ) {}

    public canExecute(
        context: CombatContext<T>
    ): boolean {

        return context.actor.isAlive;
    }

    public execute(
        context: CombatContext<T>
    ): CombatResult {

        if (!this.canExecute(context)) {

            return {
                actionId: this.id,
                status: "failure",
                message: `${this.name} cannot be executed.`
            };
        }

        return this.perform(context);
    }

    protected abstract perform(
        context: CombatContext<T>
    ): CombatResult;
}