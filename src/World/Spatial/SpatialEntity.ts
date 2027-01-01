import type { Vector2 } from "../../Graphics/SpriteTypes";

export interface SpatialEntity {
    readonly id: string;
    position: Vector2;
}