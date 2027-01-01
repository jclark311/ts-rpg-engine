import { Tile } from "./Tile";

export class TileRegistry {

    private readonly tiles = new Map<number, Tile>();

    public register(tile: Tile): void {

        if (this.tiles.has(tile.id)) {
            throw new Error(
                `Duplicate tile GID: ${tile.id}`
            );
        }

        this.tiles.set(tile.id, tile);
    }

    public get(gid: number): Tile {

        const tile = this.tiles.get(gid);

        if (!tile) {
            throw new Error(
                `Unknown tile GID: ${gid}. ` +
                `Registry contains ${this.size} tiles.`
            );
        }

        return tile;
    }

    public has(gid: number): boolean {
        return this.tiles.has(gid);
    }

    public getAll(): Tile[] {
        return Array.from(this.tiles.values());
    }

    public get size(): number {
        return this.tiles.size;
    }

    public clear(): void {
        this.tiles.clear();
    }
}


// import { Tile } from "./Tile";

// export class TileRegistry {

//     private readonly tiles = new Map<number, Tile>();

//     public register(tile: Tile): void {

//         if (this.tiles.has(tile.gid)) {
//             throw new Error(
//                 `Duplicate tile GID: ${tile.gid}`
//             );
//         }

//         this.tiles.set(tile.gid, tile);
//     }

//     public get(gid: number): Tile {

//         const tile = this.tiles.get(gid);

//         if (!tile) {
//             throw new Error(
//                 `Unknown tile GID: ${gid}. ` +
//                 `Registry contains ${this.size} tiles.`
//             );
//         }

//         return tile;
//     }

//     public has(gid: number): boolean {
//         return this.tiles.has(gid);
//     }

//     public getAll(): Tile[] {
//         return Array.from(this.tiles.values());
//     }

//     public get size(): number {
//         return this.tiles.size;
//     }

//     public clear(): void {
//         this.tiles.clear();
//     }
// }

// import type { TileDefinition } from "./TileDefinition";
// import type { ResolvedTiledTileset } from "./Tiled/TiledTypes";

// export class TileRegistry {

//     private readonly tiles =
//         new Map<number, TileDefinition>();

//     public register(tile: TileDefinition): void {
//         if (this.tiles.has(tile.gid)) {
//             throw new Error(
//                 `Duplicate tile GID: ${tile.gid}`
//             );
//         }

//         this.tiles.set(tile.gid, tile);
//     }

//     public get(gid: number): TileDefinition {
//         const tile = this.tiles.get(gid);

//         if (!tile) {
//             throw new Error(
//                 `Unknown tile GID: ${gid}`
//             );
//         }

//         return tile;
//     }

//     public has(gid: number): boolean {
//         return this.tiles.has(gid);
//     }

//     public getAll(): TileDefinition[] {
//         return Array.from(this.tiles.values());
//     }

//     public get size(): number {
//         return this.tiles.size;
//     }

//     public clear(): void {
//         this.tiles.clear();
//     }

//     public registerTileset(
//         tileset: ResolvedTiledTileset
//     ): void {

//         if (tileset.columns <= 0) {
//             throw new Error(
//                 `Unsupported tileset: ${tileset.name}`
//             );
//         }

//         const margin = tileset.margin ?? 0;
//         const spacing = tileset.spacing ?? 0;

//         const metadata = new Map(
//             (tileset.tiles ?? []).map(tile => [
//                 tile.id,
//                 tile
//             ])
//         );

//         for (
//             let localId = 0;
//             localId < tileset.tilecount;
//             localId++
//         ) {
//             const gid = tileset.firstgid + localId;

//             const column = localId % tileset.columns;

//             const row = Math.floor(
//                 localId / tileset.columns
//             );

//             const sourceX =
//                 margin +
//                 column * (tileset.tilewidth + spacing);

//             const sourceY =
//                 margin +
//                 row * (tileset.tileheight + spacing);

//             const tileMetadata = metadata.get(localId);

//             const properties = Object.fromEntries(
//                 (tileMetadata?.properties ?? [])
//                     .map(property => [
//                         property.name,
//                         property.value
//                     ])
//             );

//             this.register({
//                 gid,
//                 localId,

//                 tilesetName: tileset.name,
//                 image: tileset.image,

//                 sourceX,
//                 sourceY,

//                 sourceWidth: tileset.tilewidth,
//                 sourceHeight: tileset.tileheight,

//                 walkable:
//                     properties.walkable !== false &&
//                     properties.collision !== true,

//                 properties
//             });
//         }
//     }

//     public registerTilesets(
//         tilesets: readonly ResolvedTiledTileset[]
//     ): void {
//         for (const tileset of tilesets) {
//             this.registerTileset(tileset);
//         }
//     }
// }


// import { Tile } from "./Tile";

// export class TileRegistry {

//     private readonly tiles = new Map<number, Tile>();

//     public register(tile: Tile): void {
//         if (this.tiles.has(tile.id)) {
//             throw new Error(
//                 `Duplicate global tile ID: ${tile.id}`
//             );
//         }

//         this.tiles.set(tile.id, tile);
//     }

//     public get(gid: number): Tile {
//         const tile = this.tiles.get(gid);

//         if (!tile) {
//             throw new Error(`Unknown tile GID: ${gid}`);
//         }

//         return tile;
//     }

//     public has(gid: number): boolean {
//         return this.tiles.has(gid);
//     }

//     public get size(): number {
//         return this.tiles.size;
//     }

//     public values(): IterableIterator<Tile> {
//         return this.tiles.values();
//     }

//     public clear(): void {
//         this.tiles.clear();
//     }
// }

// import type { TileDefinition } from "./TileDefinition";

// export class TileRegistry {
//     private readonly definitions =
//         new Map<number, TileDefinition>();

//     register(definition: TileDefinition): void {
//         if (this.definitions.has(definition.id)) {
//             throw new Error(
//                 `Duplicate tile: ${definition.id}`
//             );
//         }

//         if (
//             !Number.isFinite(definition.movementCost) ||
//             definition.movementCost < 1
//         ) {
//             throw new Error("Invalid movement cost");
//         }

//         this.definitions.set(
//             definition.id,
//             Object.freeze({
//                 ...definition,
//                 tags: Object.freeze([
//                     ...(definition.tags ?? [])
//                 ]),
//                 sprite: definition.sprite
//                     ? Object.freeze({ ...definition.sprite })
//                     : undefined
//             })
//         );
//     }

//     get(id: number): TileDefinition {
//         const definition = this.definitions.get(id);

//         if (!definition) {
//             throw new Error(`Unknown tile: ${id}`);
//         }

//         return definition;
//     }

//     registerAll(
//         definitions: readonly TileDefinition[]
//     ): void {
//         definitions.forEach(definition =>
//             this.register(definition)
//         );
//     }
// }