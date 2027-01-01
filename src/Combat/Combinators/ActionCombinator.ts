import { type CombatAction } from "../Actions/CombatAction";
import { BaseCombatAction } from "../Actions/BaseCombatAction";
import type { CombatContext } from "../CombatContext";
import type { Combatant } from "../Combatant";

export abstract class ActionCombinator<
    T extends Combatant = Combatant
> extends BaseCombatAction<T> {

    protected readonly actions: readonly CombatAction<T>[];

    constructor(
        id: string,
        name: string,
        actions: readonly CombatAction<T>[]
    ) {
        super(id, name);

        this.actions = [...actions];
    }

    public override canExecute(
        context: CombatContext<T>
    ): boolean {

        return super.canExecute(context)
            && this.actions.length > 0;
    }
}


// export abstract class ActionCombinator extends BaseCombatAction {
//     protected readonly actions: readonly CombatAction[];

//     constructor(
//         id: string,
//         name: string,
//         actions: readonly CombatAction[]
//     ) {
//         super(id, name);

//         this.actions = [...actions];
//     }

//     public override canExecute(
//         context: CombatContext
//     ): boolean {

//         return super.canExecute(context)
//             && this.actions.length > 0;
//     }
// }