import type { Vector2 } from "../Graphics/SpriteTypes";

export interface TilemapEvents {
    "tile:enter": {
        mapId: string;
        entityId: string;
        position: Vector2;
    };

    "tile:exit": {
        mapId: string;
        entityId: string;
        position: Vector2;
    };

    "tile:interact": {
        mapId: string;
        entityId: string;
        interactionId: string;
        position: Vector2;
    };

    "entity:move": {
        entityId: string;
        from: Vector2;
        to: Vector2;
        movementCost: number;
    };

    "entity:move-blocked": {
        entityId: string;
        from: Vector2;
        to: Vector2;
        reason: string;
    };

    "map:loaded": {
        mapId: string;
    };
}

// Subscribing to events:
// game.eventBus.subscribe("entity:move", event => {
//     console.log(
//         `${event.entityId} moved`,
//         event.from,
//         event.to
//     );
// });

// game.eventBus.subscribe("tile:enter", event => {
//     console.log("Entered tile:", event.position);
// });

// game.eventBus.subscribe("spell:cast", event => {
//     console.log("Spell cast:", event);
// });