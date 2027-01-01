// import type { TilemapConfig } from "../../Config/TilemapConfig";

// export class TilemapRegistry {

//     private readonly maps =
//         new Map<string, TilemapConfig>();

//     register(config: TilemapConfig): void {

//         if (!config.id.trim()) {
//             throw new Error("Map ID is required");
//         }

//         if (this.maps.has(config.id)) {
//             throw new Error(
//                 `Map '${config.id}' already registered`
//             );
//         }

//         this.maps.set(config.id, config);
//     }

//     registerAll(
//         configs: readonly TilemapConfig[]
//     ): void {

//         for (const config of configs) {
//             this.register(config);
//         }
//     }

//     get(id: string): TilemapConfig {

//         const config = this.maps.get(id);

//         if (!config) {
//             throw new Error(
//                 `Unknown map '${id}'`
//             );
//         }

//         return config;
//     }

//     has(id: string): boolean {
//         return this.maps.has(id);
//     }

//     getAll(): TilemapConfig[] {
//         return Array.from(this.maps.values());
//     }

//     validateTransitions(): void {

//         for (const map of this.maps.values()) {

//             for (
//                 const transition of map.transitions ?? []
//             ) {

//                 const target = this.get(
//                     transition.targetMapId
//                 );

//                 if (
//                     !target.spawnPoints[
//                         transition.targetSpawnPoint
//                     ]
//                 ) {
//                     throw new Error(
//                         `Invalid transition '${transition.id}' ` +
//                         `from '${map.id}' to '${target.id}': ` +
//                         `spawn point '${transition.targetSpawnPoint}' ` +
//                         `does not exist`
//                     );
//                 }
//             }
//         }
//     }
// }