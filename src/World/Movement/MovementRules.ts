import type { MovementRule, MovementContext } from "./MovementRule";
import type { SpatialEntity } from "../Spatial/SpatialEntity";

export class TerrainMovementRule<T extends SpatialEntity>
    implements MovementRule<T> {

    validate(context: MovementContext<T>): boolean {
        return context.map.isWalkable(
            context.destination.x,
            context.destination.y
        );
    }
}

export class OccupancyMovementRule<T extends SpatialEntity>
    implements MovementRule<T> {

    constructor(
        private readonly blocksMovement:
            (entity: T) => boolean = () => true
    ) {}

    validate(context: MovementContext<T>): boolean {
        return !context.spatial
            .getAt(context.destination)
            .some(entity =>
                entity.id !== context.entity.id &&
                this.blocksMovement(entity)
            );
    }
}

export class FlyingMovementRule<T extends SpatialEntity>
    implements MovementRule<T> {

    validate(context: MovementContext<T>): boolean {
        return context.map.contains(context.destination)
            // && !context.map.hasTag(
            //     context.destination,
            //     "solid"
            // );
    }
}

export class AllMovementRules<T extends SpatialEntity>
    implements MovementRule<T> {

    constructor(
        private readonly rules:
            readonly MovementRule<T>[]
    ) {}

    validate(context: MovementContext<T>): boolean {
        return this.rules.every(rule =>
            rule.validate(context)
        );
    }
}

export class AnyMovementRule<T extends SpatialEntity>
    implements MovementRule<T> {

    constructor(
        private readonly rules:
            readonly MovementRule<T>[]
    ) {}

    validate(context: MovementContext<T>): boolean {
        return this.rules.some(rule =>
            rule.validate(context)
        );
    }
}