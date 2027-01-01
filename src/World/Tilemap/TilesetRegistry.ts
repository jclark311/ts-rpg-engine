// import { Tileset } from "./Tileset";

// export class TilesetRegistry {

//     private readonly tilesets =
//         new Map<string, Tileset>();

//     register(
//         id: string,
//         tileset: Tileset
//     ): void {

//         if (this.tilesets.has(id)) {
//             throw new Error(
//                 `Tileset '${id}' already registered`
//             );
//         }

//         this.tilesets.set(id, tileset);
//     }

//     get(id: string): Tileset {

//         const tileset = this.tilesets.get(id);

//         if (!tileset) {
//             throw new Error(
//                 `Unknown tileset '${id}'`
//             );
//         }

//         return tileset;
//     }

//     has(id: string): boolean {

//         return this.tilesets.has(id);
//     }
// }