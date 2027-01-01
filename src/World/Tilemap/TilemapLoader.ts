import { TileRegistry } from "./TileRegistry";
import type { TilemapConfig } from "../../Config/TilemapConfig";
import { Tilemap } from "./Tilemap";
import { TileLayer } from "./TileLayer";

export interface TilemapLoader<T> {
    load(url: string): Promise<T>;
}

// export class TilemapLoader {
//     constructor(
//         private readonly registry: TileRegistry
//     ) {}

//     load(config: TilemapConfig): Tilemap {
//         if (
//             !Number.isInteger(config.width) ||
//             !Number.isInteger(config.height) ||
//             config.width <= 0 ||
//             config.height <= 0 ||
//             config.tileSize <= 0
//         ) {
//             throw new Error("Invalid map dimensions");
//         }

//         const map = new Tilemap(
//             config.id,
//             config.width,
//             config.height,
//             config.tileSize,
//             this.registry
//         );

//         for (const layer of config.layers) {
//             for (const id of layer.data) {
//                 if (id !== 0) {
//                     this.registry.get(id);
//                 }
//             }

//             map.addLayer(
//                 new TileLayer(
//                     config.width,
//                     config.height,
//                     layer
//                 )
//             );
//         }

//         for (const position of Object.values(config.spawnPoints)) {
//             if (!map.isWalkable(position)) {
//                 throw new Error("Invalid spawn point");
//             }
//         }

//         return map;
//     }
// }