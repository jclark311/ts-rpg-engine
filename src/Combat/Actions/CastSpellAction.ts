import { BaseCombatAction } from "./BaseCombatAction";
import type { CombatContext } from "../CombatContext";
import type { CombatResult } from "../CombatResult";
import type { Combatant } from "../Combatant";

export class CastSpellAction<
    T extends Combatant = Combatant
> extends BaseCombatAction<T> {

    constructor(
        public readonly spellId: string,
        name: string = spellId
    ) {
        super(`cast:${spellId}`, name);
    }

    protected perform(
        context: CombatContext<T>
    ): CombatResult {

        const result = context.spells.cast({
            spellId: this.spellId,
            caster: context.actor,
            targets: context.targets,
            position: context.position
        });

        return {
            actionId: this.id,

            status: result.success
                ? "success"
                : "failure",

            message: result.success
                ? `${context.actor.name} casts ${this.name}.`
                : "Spell casting failed."
        };
    }
}

// export class CastSpellAction extends BaseCombatAction {
//     constructor(
//         public readonly spellId: string,
//         name: string = spellId
//     ) {
//         super(`cast:${spellId}`, name);
//     }

//     protected perform(
//         context: CombatContext
//     ): CombatResult {

//         const result = context.spells.cast({
//             spellId: this.spellId,
//             caster: context.actor,
//             targets: context.targets,
//             position: context.position
//         });

//         return {
//             actionId: this.id,
//             status: result.success
//                 ? "success"
//                 : "failure",

//             message: result.success
//                 ? `${context.actor.name} casts ${this.name}.`
//                 : "Spell casting failed."
//         };
//     }
// }

// export class CastSpellAction extends BaseCombatAction {

//     constructor(
//         public readonly spellId: string,
//         name: string = spellId
//     ) {
//         super(`cast:${spellId}`, name);
//     }

//     protected perform(
//         context: CombatContext
//     ): CombatResult {

//         const result = context.spells.cast({
//             spellId: this.spellId,
//             caster: context.actor,
//             targets: context.targets,
//             position: context.position
//         });

//         return {
//             actionId: this.id,
//             status: result.success ? "success" : "failure",
//             message: result.success
//                 ? `${context.actor.name} casts ${this.name}.`
//                 : result.reason ?? "Spell casting failed."
//         };
//     }
// }

// You can now add new spell types without modifying the combat system.
// const fireball = new CastSpellAction(
//     "fireball",
//     "Fireball"
// );

// const poison = new CastSpellAction(
//     "poison",
//     "Poison"
// );

// const apocalypse = new CastSpellAction(
//     "apocalypse",
//     "Apocalypse"
// );