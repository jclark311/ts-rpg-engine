import type { Vector2 } from "../../../Graphics/SpriteTypes";
import type { Action } from "../../../utils/Types";
import type { TileInteractionContext } from "../TileInteractionContext";
import type { Combatant } from "../../../Combat/Combatant";

export class TeleportAction<T extends Combatant> implements Action<TileInteractionContext<T>> {
    constructor(
        private readonly destination: Vector2
    ) {}

    execute(context: TileInteractionContext<T>): void {
        context.movement.teleport(
            context.entity,
            this.destination
        );
    }
}