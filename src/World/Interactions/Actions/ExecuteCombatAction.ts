import type { Vector2 } from "../../../Graphics/SpriteTypes";
import type { Action } from "../../../utils/Types";
import type { TileInteractionContext } from "../TileInteractionContext";
import type { Combatant } from "../../../Combat/Combatant";

export class ExecuteCombatAction<T extends Combatant>
    implements Action<TileInteractionContext<T>> {

    constructor(
        private readonly executeCombat:
            (targets: T[], position: Vector2) => void,

        private readonly selectTargets:
            (context: TileInteractionContext<T>) => T[]
    ) {}

    execute(context: TileInteractionContext<T>): void {
        this.executeCombat(
            this.selectTargets(context),
            context.position
        );
    }
}

// type WorldContext = TileInteractionContext<Character>;

// const fireTrap = new Sequence<WorldContext>([
//     new CallbackAction(() => {
//         console.log("Fire trap activated");
//     }),

//     new CastSpellAction<Character>(
//         "fireball",
//         trapCaster,
//         (caster, spellId, targets, position) => {
//             game.spellCastingSystem.cast(
//                 caster,
//                 spellId,
//                 targets,
//                 position
//             );
//         },
//         2
//     ),

//     new CallbackAction(context => {
//         console.log("Spawn fire animation", context.position);
//     })
// ]);

// game.tilemapSystem.interactions.register({
//     id: "dungeon-fire-trap-01",
//     position: { x: 5, y: 7 },
//     trigger: "enter",
//     action: fireTrap,
//     once: true
// });