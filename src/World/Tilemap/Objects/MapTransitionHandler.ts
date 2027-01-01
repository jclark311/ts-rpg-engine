import type { MapObject } from "./MapObject";
// import type { MapTriggerHandler } from "./MapTriggerSystem";
// import type { MapTriggerHandler } from "./MapTriggerHandler";
import type { MapTriggerHandler } from "../../Triggers/MapTriggerSystem";

export interface MapTransitionService {
    transition(
        mapId: string,
        spawnId: string
    ): Promise<void>;
}

export class MapTransitionHandler implements MapTriggerHandler {
    constructor(
        private readonly service: MapTransitionService
    ) {}

    public async execute(
        object: MapObject
    ): Promise<void> {

        const targetMap =
            object.properties.targetMap;

        const targetSpawn =
            object.properties.targetSpawn;

        if (
            typeof targetMap !== "string" ||
            !targetMap.trim() ||
            typeof targetSpawn !== "string" ||
            !targetSpawn.trim()
        ) {
            throw new Error(
                `Invalid transition: ${object.name}`
            );
        }

        await this.service.transition(
            targetMap.trim(),
            targetSpawn.trim()
        );
    }
}

// import type { MapObject } from "./MapObject";
// import type { MapTriggerHandler } from "./MapTriggerSystem";

// export interface MapTransitionService {
//     transition(
//         mapId: string,
//         spawnId: string
//     ): Promise<void>;
// }

// export class MapTransitionHandler
//     implements MapTriggerHandler {

//     constructor(
//         private readonly service: MapTransitionService
//     ) {}

//     public async execute(
//         object: MapObject
//     ): Promise<void> {

//         const targetMap = object.properties.targetMap;

//         const targetSpawn =
//             object.properties.targetSpawn;

//         if (
//             typeof targetMap !== "string" ||
//             typeof targetSpawn !== "string"
//         ) {
//             throw new Error(
//                 `Invalid transition: ${object.name}`
//             );
//         }

//         await this.service.transition(
//             targetMap,
//             targetSpawn
//         );
//     }
// }