import type { Vector2 } from "../../Graphics/SpriteTypes";

export interface MapTransition {
    readonly id: string;
    readonly position: Vector2;
    readonly targetMapId: string;
    readonly targetSpawnPoint: string;
    readonly trigger: "enter" | "interact";
    readonly requiredFlag?: string;
}