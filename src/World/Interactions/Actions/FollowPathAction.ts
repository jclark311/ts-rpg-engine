import type { Combatant } from "../../../Combat/Combatant";
import type { Action } from "../../../utils/Types";
import type { TileInteractionContext } from "../TileInteractionContext";
import type { PathfindingStrategy } from "../../Movement/PathfindingSystem";
import type { Vector2 } from "../../../Graphics/SpriteTypes";

export class FollowPathAction<T extends Combatant>
    implements Action<TileInteractionContext<T>> {

    constructor(
        private readonly pathfinding:
            PathfindingStrategy<T>,

        private readonly destination: Vector2,

        private readonly waitForMovement:
            () => Promise<void>
    ) {}

    async execute(
        context: TileInteractionContext<T>
    ): Promise<void> {
        const path = this.pathfinding.findPath(
            context.entity,
            this.destination
        );

        for (const position of path) {
            if (!context.entity.isAlive) {
                break;
            }

            const moved = context.movement.move(
                context.entity,
                position
            );

            if (!moved) {
                break;
            }

            await this.waitForMovement();
        }
    }
}