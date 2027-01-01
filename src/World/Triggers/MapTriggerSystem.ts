// import type { Tilemap } from "../Tilemap";
// import type { MapObject } from "./MapObject";
// import type { Vector2 } from "../../../Graphics/SpriteTypes";

// import { TriggerProperties } from "./TriggerProperties";
// import { TriggerStateStore } from "./TriggerStateStore";
import { Tilemap } from "../Tilemap/Tilemap";
import type { MapObject } from "../Tilemap/Objects/MapObject";
import type { Vector2 } from "../../Graphics/SpriteTypes";
import { TriggerProperties } from "../Tilemap/Objects/TriggerProperties";
import { TriggerStateStore } from "../Tilemap/Objects/TriggerStateStore";

export type TriggerActivation =
    | "enter"
    | "interact";

export type TriggerResult =
    | void
    | boolean;

export interface MapTriggerHandler {

    readonly defaultActivation?: TriggerActivation;

    execute(
        object: MapObject
    ): TriggerResult | Promise<TriggerResult>;
}

export class MapTriggerSystem {

    private readonly handlers =
        new Map<string, MapTriggerHandler>();

    private readonly enabledOverrides =
        new Map<string, boolean>();

    private occupied = new Set<number>();

    private activeMap?: Tilemap;

    private executing = false;

    constructor(
        public readonly state =
            new TriggerStateStore()
    ) {}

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
    // Runtime configuration
    // --------------------------------------------------

    public setEnabled(
        mapId: string,
        objectId: number,
        enabled: boolean
    ): void {

        this.enabledOverrides.set(
            this.createKey(mapId, objectId),
            enabled
        );
    }

    public isEnabled(
        mapId: string,
        object: MapObject
    ): boolean {

        const override = this.enabledOverrides.get(
            this.createKey(mapId, object.id)
        );

        if (override !== undefined) {
            return override;
        }

        return new TriggerProperties(object)
            .boolean("enabled", true);
    }

    // --------------------------------------------------
    // Lifecycle
    // --------------------------------------------------

    public reset(): void {

        this.activeMap = undefined;
        this.occupied.clear();
    }

    public clearState(): void {

        this.reset();
        this.state.clear();
        this.enabledOverrides.clear();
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
        interactPressed = false,
        now = 0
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

        const trigger = current.find(object =>
            this.canActivate(
                map,
                object,
                previous,
                interactPressed,
                now
            )
        );

        if (!trigger) {
            return false;
        }

        const handler = this.handlers.get(
            trigger.type
        );

        if (!handler) {
            return false;
        }

        this.executing = true;

        try {

            const result = await handler.execute(
                trigger
            );

            // A handler may return false if the action
            // was cancelled or its requirements failed.

            if (result === false) {
                return false;
            }

            this.state.recordActivation(
                map.id,
                trigger.id,
                now
            );

            return true;

        } finally {

            this.executing = false;
        }
    }

    // --------------------------------------------------
    // Activation
    // --------------------------------------------------

    private canActivate(
        map: Tilemap,
        object: MapObject,
        previous: ReadonlySet<number>,
        interactPressed: boolean,
        now: number
    ): boolean {

        if (!this.isEnabled(map.id, object)) {
            return false;
        }

        const handler = this.handlers.get(
            object.type
        );

        if (!handler) {
            return false;
        }

        const properties =
            new TriggerProperties(object);

        const once = properties.boolean(
            "once",
            false
        );

        const cooldown = properties.number(
            "cooldown",
            0
        );

        if (cooldown < 0) {
            throw new Error(
                `Trigger "${object.name}": ` +
                `cooldown cannot be negative.`
            );
        }

        if (!this.state.canActivate(
            map.id,
            object.id,
            once,
            cooldown,
            now
        )) {
            return false;
        }

        const activation = properties.string(
            "activation",
            handler.defaultActivation ?? "enter"
        );

        switch (activation) {

            case "enter":
                return !previous.has(object.id);

            case "interact":
                return interactPressed;

            default:
                throw new Error(
                    `Trigger "${object.name}": ` +
                    `unknown activation "${activation}".`
                );
        }
    }

    // --------------------------------------------------
    // Detection
    // --------------------------------------------------

    private getOccupiedTriggers(
        map: Tilemap,
        position: Vector2
    ): MapObject[] {

        return map.objects.filter(object => {

            const validLayer =
                object.layer === "Triggers" ||
                object.layer === "EntryPoints";

            return (
                validLayer &&
                this.handlers.has(object.type) &&
                this.contains(map, object, position)
            );
        });
    }

    private contains(
        map: Tilemap,
        object: MapObject,
        position: Vector2
    ): boolean {

        if (
            object.width === 0 &&
            object.height === 0
        ) {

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

    private createKey(
        mapId: string,
        objectId: number
    ): string {

        return JSON.stringify([mapId, objectId]);
    }
}

// import type { Tilemap } from "../Tilemap/Tilemap";
// import type { MapObject } from "../Tilemap/Objects/MapObject";
// import type { Vector2 } from "../../Graphics/SpriteTypes";

// export interface MapTriggerHandler {
//     execute(object: MapObject): void | Promise<void>;
// }

// export class MapTriggerSystem {
//     private readonly handlers =
//         new Map<string, MapTriggerHandler>();

//     private occupied = new Set<number>();

//     private activeMap?: Tilemap;

//     private executing = false;

//     public get isExecuting(): boolean {
//         return this.executing;
//     }

//     // --------------------------------------------------
//     // Handler registration
//     // --------------------------------------------------

//     public register(
//         type: string,
//         handler: MapTriggerHandler
//     ): void {
//         this.handlers.set(type, handler);
//     }

//     public unregister(type: string): void {
//         this.handlers.delete(type);
//     }

//     public hasHandler(type: string): boolean {
//         return this.handlers.has(type);
//     }

//     // --------------------------------------------------
//     // Lifecycle
//     // --------------------------------------------------

//     public reset(): void {
//         this.activeMap = undefined;
//         this.occupied.clear();
//     }

//     public synchronize(
//         map: Tilemap,
//         position: Vector2
//     ): void {
//         this.activeMap = map;

//         this.occupied = new Set(
//             this.getOccupiedTriggers(map, position)
//                 .map(object => object.id)
//         );
//     }

//     // --------------------------------------------------
//     // Update
//     // --------------------------------------------------

//     public async update(
//         map: Tilemap,
//         position: Vector2,
//         interactPressed = false
//     ): Promise<boolean> {

//         if (this.executing) {
//             return false;
//         }

//         if (this.activeMap !== map) {
//             this.synchronize(map, position);

//             return false;
//         }

//         const previous = this.occupied;

//         const current = this.getOccupiedTriggers(
//             map,
//             position
//         );

//         this.occupied = new Set(
//             current.map(object => object.id)
//         );

//         const trigger = current.find(object => {

//             if (object.properties.enabled === false) {
//                 return false;
//             }

//             const activation =
//                 object.properties.activation ?? "enter";

//             switch (activation) {
//                 case "enter":
//                     return !previous.has(object.id);

//                 case "interact":
//                     return interactPressed;

//                 default:
//                     return false;
//             }
//         });

//         if (!trigger) {
//             return false;
//         }

//         const handler = this.handlers.get(trigger.type);

//         if (!handler) {
//             return false;
//         }

//         this.executing = true;

//         try {
//             await handler.execute(trigger);

//             return true;

//         } finally {
//             this.executing = false;
//         }
//     }

//     // --------------------------------------------------
//     // Trigger detection
//     // --------------------------------------------------
//     private getOccupiedTriggers(
//         map: Tilemap,
//         position: Vector2
//     ): MapObject[] {

//         return map.objects.filter(object => {

//             const isTriggerLayer =
//                 object.layer === "Triggers" ||
//                 object.layer === "EntryPoints";

//             if (!isTriggerLayer) {
//                 return false;
//             }

//             if (!this.handlers.has(object.type)) {
//                 return false;
//             }

//             return this.contains(
//                 map,
//                 object,
//                 position
//             );
//         });
//     }

//     // private getOccupiedTriggers(
//     //     map: Tilemap,
//     //     position: Vector2
//     // ): MapObject[] {

//     //     return map.objects.filter(object => {

//     //         if (object.layer !== "Triggers") {
//     //             return false;
//     //         }

//     //         if (!this.handlers.has(object.type)) {
//     //             return false;
//     //         }

//     //         return this.contains(
//     //             map,
//     //             object,
//     //             position
//     //         );
//     //     });
//     // }

//     private contains(
//         map: Tilemap,
//         object: MapObject,
//         position: Vector2
//     ): boolean {

//         // Both MapObject and position use world pixels.

//         if (object.width === 0 && object.height === 0) {

//             const objectTile = map.worldToTile(
//                 object.x,
//                 object.y
//             );

//             const playerTile = map.worldToTile(
//                 position.x,
//                 position.y
//             );

//             return (
//                 objectTile.x === playerTile.x &&
//                 objectTile.y === playerTile.y
//             );
//         }

//         return (
//             position.x >= object.x &&
//             position.y >= object.y &&
//             position.x < object.x + object.width &&
//             position.y < object.y + object.height
//         );
//     }
// }



// // import { MapTrigger } from "./MapTrigger";

// // import type {
// //     TriggerActor,
// //     TriggerContext
// // } from "./MapTriggerTypes";

// // export class MapTriggerSystem {
// //     private triggers: readonly MapTrigger[] = [];
// //     private readonly occupied = new Map<string, Set<string>>();
// //     private executing = false;

// //     constructor(
// //         private readonly context: TriggerContext
// //     ) {}

// //     public get isExecuting(): boolean {
// //         return this.executing;
// //     }

// //     public setTriggers(
// //         triggers: readonly MapTrigger[]
// //     ): void {
// //         this.triggers = triggers;
// //         this.occupied.clear();
// //     }

// //     public getTrigger(id: string): MapTrigger | undefined {
// //         return this.triggers.find(trigger =>
// //             trigger.id === id
// //         );
// //     }

// //     public synchronize(actor: TriggerActor): void {
// //         this.occupied.set(
// //             actor.id,
// //             new Set(
// //                 this.triggers
// //                     .filter(trigger =>
// //                         trigger.contains(actor.position)
// //                     )
// //                     .map(trigger => trigger.id)
// //             )
// //         );
// //     }

// //     public removeActor(actorId: string): void {
// //         this.occupied.delete(actorId);
// //     }

// //     public async update(
// //         actor: TriggerActor,
// //         interactPressed = false
// //     ): Promise<boolean> {
// //         if (this.executing) {
// //             return false;
// //         }

// //         const previous =
// //             this.occupied.get(actor.id) ??
// //             new Set<string>();

// //         const current = this.triggers.filter(
// //             trigger => trigger.contains(actor.position)
// //         );

// //         this.occupied.set(
// //             actor.id,
// //             new Set(current.map(trigger => trigger.id))
// //         );

// //         const trigger = current.find(candidate => {
// //             if (!candidate.canActivate(actor)) {
// //                 return false;
// //             }

// //             switch (candidate.activation) {
// //                 case "enter":
// //                     return !previous.has(candidate.id);

// //                 case "interact":
// //                     return interactPressed;
// //             }
// //         });

// //         if (!trigger) {
// //             return false;
// //         }

// //         this.executing = true;

// //         try {
// //             await trigger.execute(actor, this.context);

// //             return true;
// //         } finally {
// //             this.executing = false;
// //         }
// //     }
// // }