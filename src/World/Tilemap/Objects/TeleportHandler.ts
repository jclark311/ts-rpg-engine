import type { MapObject } from "./MapObject";
// import type { MapTriggerHandler } from "./MapTriggerSystem";
import type { MapTriggerHandler } from "../../Triggers/MapTriggerSystem";

export interface TeleportService {
    teleport(spawnId: string): void;
}

export class TeleportHandler
    implements MapTriggerHandler {

    constructor(
        private readonly service: TeleportService
    ) {}

    public execute(object: MapObject): void {
        const targetEntry = object.properties.targetEntry;

        if (
            typeof targetEntry !== "string" ||
            !targetEntry.trim()
        ) {
            throw new Error(
                `Teleport "${object.name}" ` +
                `is missing targetEntry.`
            );
        }

        this.service.teleport(
            targetEntry.trim()
        );
    }
}


// import type { GameContext } from "../../../Core/GameContext";
// import type { MapObject } from "./MapObject";

// export class TeleportHandler {

//     constructor(
//         private readonly game: GameContext
//     ) {}

//     public async execute(object: MapObject): Promise<void> {

//         const targetEntry = this.getProperty(
//             object,
//             "targetEntry"
//         );

//         if (
//             typeof targetEntry !== "string" ||
//             !targetEntry.trim()
//         ) {
//             throw new Error(
//                 `Teleport "${object.name}" is missing targetEntry.`
//             );
//         }

//         this.game.teleport(targetEntry.trim());
//     }

//     private getProperty(
//         object: MapObject,
//         name: string
//     ): unknown {

//         const properties: unknown =
//             "properties" in object
//                 ? object.properties
//                 : undefined;

//         if (properties instanceof Map) {
//             return properties.get(name);
//         }

//         if (Array.isArray(properties)) {

//             const property = properties.find(
//                 property =>
//                     typeof property === "object" &&
//                     property !== null &&
//                     property.name === name
//             );

//             return property?.value;
//         }

//         if (
//             typeof properties === "object" &&
//             properties !== null &&
//             Object.prototype.hasOwnProperty.call(
//                 properties,
//                 name
//             )
//         ) {
//             return (
//                 properties as Record<string, unknown>
//             )[name];
//         }

//         return undefined;
//     }
// }