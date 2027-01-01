import type { Vector2 } from "../../Graphics/SpriteTypes";
import { Tilemap } from "../Tilemap/Tilemap";
import { SpatialIndex } from "../Spatial/SpatialIndex";
import { MovementSystem } from "../Movement/MovementSystem";
import { TilemapTargetingSystem } from "../Targeting/TilemapTargetingSystem";
import { GameEventBus } from "../../Core/GameEventBus";
import { GameClock } from "../../Core/GameClock";
import type { Combatant } from "../../Combat/Combatant";

export interface TileInteractionContext<T extends Combatant> {
    entity: T;
    position: Vector2;
    map: Tilemap;
    spatial: SpatialIndex<T>;
    movement: MovementSystem<T>;
    targeting: TilemapTargetingSystem<T>;
    events: GameEventBus;
    clock: GameClock;
}