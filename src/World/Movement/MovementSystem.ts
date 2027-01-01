import type { SpatialEntity } from "../Spatial/SpatialEntity";
import type { Tilemap } from "../Tilemap/Tilemap";
import type { SpatialIndex } from "../Spatial/SpatialIndex";
import type { GameEventBus } from "../../Core/GameEventBus";
import type { MovementRule } from "./MovementRule";
import { GridMath } from "../Spatial/GridMath";
import type { Vector2 } from "../../Graphics/SpriteTypes";


export class MovementSystem<T extends SpatialEntity> {
    constructor(
        private readonly map: Tilemap,
        private readonly spatial: SpatialIndex<T>,
        private readonly events: GameEventBus,
        private readonly rule: MovementRule<T>
    ) {}


    // ==================================================
    // Movement validation
    // ==================================================
    public canMoveTo(
        entity: T,
        destination: Vector2
    ): boolean {
        return this.map.contains(destination)
            && this.rule.validate({
                entity,
                destination,
                map: this.map,
                spatial: this.spatial
            });
    }


    // ==================================================
    // Adjacent movement
    // ==================================================
    public move(
        entity: T,
        destination: Vector2
    ): boolean {
        if (
            GridMath.manhattan(
                entity.position,
                destination
            ) !== 1
        ) {
            return this.block(
                entity,
                destination,
                "Destination is not adjacent"
            );
        }

        return this.relocate(
            entity,
            destination
        );
    }


    // ==================================================
    // Teleportation
    // ==================================================

    public teleport(
        entity: T,
        destination: Vector2
    ): boolean {
        return this.relocate(
            entity,
            destination
        );
    }


    // ==================================================
    // Entity relocation
    // ==================================================

    private relocate(
        entity: T,
        destination: Vector2
    ): boolean {
        if (!this.canMoveTo(entity, destination)) {
            return this.block(
                entity,
                destination,
                "Destination is blocked"
            );
        }

        if (
            GridMath.equals(
                entity.position,
                destination
            )
        ) {
            return true;
        }

        const from = { ...entity.position };
        const to = { ...destination };

        this.spatial.move(entity, to);

        this.events.publish("tile:exit", {
            mapId: this.map.id,
            entityId: entity.id,
            position: from
        });

        this.events.publish("entity:move", {
            entityId: entity.id,
            from,
            to,
            movementCost: this.map.getMovementCost(to.x, to.y)
        });

        this.events.publish("tile:enter", {
            mapId: this.map.id,
            entityId: entity.id,
            position: to
        });

        return true;
    }


    // ==================================================
    // Blocked movement
    // ==================================================
    private block(
        entity: T,
        destination: Vector2,
        reason: string
    ): false {

        this.events.publish("entity:move-blocked", {
            entityId: entity.id,
            from: { ...entity.position },
            to: { ...destination },
            reason
        });

        return false;
    }
}
