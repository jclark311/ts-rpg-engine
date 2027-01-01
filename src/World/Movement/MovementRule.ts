import { Tilemap } from "../Tilemap/Tilemap";
import { SpatialIndex } from "../Spatial/SpatialIndex";
import type { Vector2 } from "../../Graphics/SpriteTypes";
import type { SpatialEntity } from "../Spatial/SpatialEntity";

export interface MovementContext<T extends SpatialEntity> {
    entity: T;
    destination: Vector2;
    map: Tilemap;
    spatial: SpatialIndex<T>;
}

export interface MovementRule<T extends SpatialEntity> {
    validate(context: MovementContext<T>): boolean;
}