import type { Tilemap } from "../Tilemap/Tilemap";
import type { MapObject } from "../Tilemap/Objects/MapObject";
import type { Vector2 } from "../../Graphics/SpriteTypes";

export interface MapTriggerHandler {
    execute(object: MapObject): void | Promise<void>;
}

export class MapTriggerSystem {
    private readonly handlers =
        new Map<string, MapTriggerHandler>();

    private occupied = new Set<number>();

    private activeMap?: Tilemap;

    private executing = false;

    public get isExecuting(): boolean {
        return this.executing;
    }

    // --------------------------------------------------
    // Handler registration
    // --------------------------------------------------

    public register(
        type: string,
        handler: MapTriggerHandler
    ): void {
        this.handlers.set(type, handler);
    }

    public unregister(type: string): void {
        this.handlers.delete(type);
    }

    public hasHandler(type: string): boolean {
        return this.handlers.has(type);
    }

    // --------------------------------------------------
    // Lifecycle
    // --------------------------------------------------

    public reset(): void {
        this.activeMap = undefined;
        this.occupied.clear();
    }

    public synchronize(
        map: Tilemap,
        position: Vector2
    ): void {
        this.activeMap = map;

        this.occupied = new Set(
            this.getOccupiedTriggers(map, position)
                .map(object => object.id)
        );
    }

    // --------------------------------------------------
    // Update
    // --------------------------------------------------

    public async update(
        map: Tilemap,
        position: Vector2,
        interactPressed = false
    ): Promise<boolean> {

        if (this.executing) {
            return false;
        }

        if (this.activeMap !== map) {
            this.synchronize(map, position);

            return false;
        }

        const previous = this.occupied;

        const current = this.getOccupiedTriggers(
            map,
            position
        );

        this.occupied = new Set(
            current.map(object => object.id)
        );

        const trigger = current.find(object => {

            if (object.properties.enabled === false) {
                return false;
            }

            const activation =
                object.properties.activation ?? "enter";

            switch (activation) {
                case "enter":
                    return !previous.has(object.id);

                case "interact":
                    return interactPressed;

                default:
                    return false;
            }
        });

        if (!trigger) {
            return false;
        }

        const handler = this.handlers.get(trigger.type);

        if (!handler) {
            return false;
        }

        this.executing = true;

        try {
            await handler.execute(trigger);

            return true;

        } finally {
            this.executing = false;
        }
    }

    // --------------------------------------------------
    // Trigger detection
    // --------------------------------------------------
    private getOccupiedTriggers(
        map: Tilemap,
        position: Vector2
    ): MapObject[] {

        return map.objects.filter(object => {

            const isTriggerLayer =
                object.layer === "Triggers" ||
                object.layer === "EntryPoints";

            if (!isTriggerLayer) {
                return false;
            }

            if (!this.handlers.has(object.type)) {
                return false;
            }

            return this.contains(
                map,
                object,
                position
            );
        });
    }

    // private getOccupiedTriggers(
    //     map: Tilemap,
    //     position: Vector2
    // ): MapObject[] {

    //     return map.objects.filter(object => {

    //         if (object.layer !== "Triggers") {
    //             return false;
    //         }

    //         if (!this.handlers.has(object.type)) {
    //             return false;
    //         }

    //         return this.contains(
    //             map,
    //             object,
    //             position
    //         );
    //     });
    // }

    private contains(
        map: Tilemap,
        object: MapObject,
        position: Vector2
    ): boolean {

        // Both MapObject and position use world pixels.

        if (object.width === 0 && object.height === 0) {

            const objectTile = map.worldToTile(
                object.x,
                object.y
            );

            const playerTile = map.worldToTile(
                position.x,
                position.y
            );

            return (
                objectTile.x === playerTile.x &&
                objectTile.y === playerTile.y
            );
        }

        return (
            position.x >= object.x &&
            position.y >= object.y &&
            position.x < object.x + object.width &&
            position.y < object.y + object.height
        );
    }
}



// import { MapTrigger } from "./MapTrigger";

// import type {
//     TriggerActor,
//     TriggerContext
// } from "./MapTriggerTypes";

// export class MapTriggerSystem {
//     private triggers: readonly MapTrigger[] = [];
//     private readonly occupied = new Map<string, Set<string>>();
//     private executing = false;

//     constructor(
//         private readonly context: TriggerContext
//     ) {}

//     public get isExecuting(): boolean {
//         return this.executing;
//     }

//     public setTriggers(
//         triggers: readonly MapTrigger[]
//     ): void {
//         this.triggers = triggers;
//         this.occupied.clear();
//     }

//     public getTrigger(id: string): MapTrigger | undefined {
//         return this.triggers.find(trigger =>
//             trigger.id === id
//         );
//     }

//     public synchronize(actor: TriggerActor): void {
//         this.occupied.set(
//             actor.id,
//             new Set(
//                 this.triggers
//                     .filter(trigger =>
//                         trigger.contains(actor.position)
//                     )
//                     .map(trigger => trigger.id)
//             )
//         );
//     }

//     public removeActor(actorId: string): void {
//         this.occupied.delete(actorId);
//     }

//     public async update(
//         actor: TriggerActor,
//         interactPressed = false
//     ): Promise<boolean> {
//         if (this.executing) {
//             return false;
//         }

//         const previous =
//             this.occupied.get(actor.id) ??
//             new Set<string>();

//         const current = this.triggers.filter(
//             trigger => trigger.contains(actor.position)
//         );

//         this.occupied.set(
//             actor.id,
//             new Set(current.map(trigger => trigger.id))
//         );

//         const trigger = current.find(candidate => {
//             if (!candidate.canActivate(actor)) {
//                 return false;
//             }

//             switch (candidate.activation) {
//                 case "enter":
//                     return !previous.has(candidate.id);

//                 case "interact":
//                     return interactPressed;
//             }
//         });

//         if (!trigger) {
//             return false;
//         }

//         this.executing = true;

//         try {
//             await trigger.execute(actor, this.context);

//             return true;
//         } finally {
//             this.executing = false;
//         }
//     }
// }