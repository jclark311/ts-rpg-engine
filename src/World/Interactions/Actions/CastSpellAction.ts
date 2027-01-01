import type { Vector2 } from "../../../Graphics/SpriteTypes";
import type { Action } from "../../../utils/Types";
import type { TileInteractionContext } from "../TileInteractionContext";
import type { Combatant } from "../../../Combat/Combatant";
import type { CombatContext } from "../../../Combat/CombatContext";
import type { CombatResult } from "../../../Combat/CombatResult";
import { BaseCombatAction } from "../../../Combat/Actions/BaseCombatAction";

export type SpellExecutor<T> = (
    caster: T,
    spellId: string,
    targets: T[],
    position: Vector2
) => void;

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

// export class CastSpellAction<T extends Combatant>
//     implements Action<TileInteractionContext<T>> {

//     constructor(
//         private readonly spellId: string,
//         private readonly caster: T,
//         private readonly cast: SpellExecutor<T>,
//         private readonly radius: number
//     ) {}

//     execute(context: TileInteractionContext<T>): void {
//         const targets =
//             context.targeting.getEnemiesInRadius(
//                 this.caster,
//                 context.position,
//                 this.radius
//             );

//         this.cast(
//             this.caster,
//             this.spellId,
//             targets,
//             context.position
//         );
//     }
// }