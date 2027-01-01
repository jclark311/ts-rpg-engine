import { Tilemap } from "./Tilemap";
import type { TilemapConfig } from "../../Config/TilemapConfig";

export interface TilemapResourceLoader<TResource> {
    load(path: string): Promise<TResource>;
}

export interface TilemapAdapter<TResource> {
    adapt(
        id: string,
        resource: TResource
    ): Tilemap;
}

export class TilemapFactory<TResource> {
    public constructor(
        private readonly loader: TilemapResourceLoader<TResource>,
        private readonly adapter: TilemapAdapter<TResource>
    ) {}

    public async create(
        config: TilemapConfig
    ): Promise<Tilemap> {
        if (
            typeof config.id !== "string" ||
            config.id.trim().length === 0
        ) {
            throw new Error(
                "Invalid tilemap configuration ID."
            );
        }

        if (
            typeof config.mapUrl !== "string" ||
            config.mapUrl.trim().length === 0
        ) {
            throw new Error(
                `Invalid map URL for "${config.id}".`
            );
        }

        const resource = await this.loader.load(
            config.mapUrl
        );

        return this.adapter.adapt(
            config.id,
            resource
        );
    }
}




// import { Tilemap } from "./Tilemap";

// export interface TilemapResourceLoader<TResource> {

//     load(path: string): Promise<TResource>;
// }

// export interface TilemapAdapter<TResource> {

//     adapt(
//         id: string,
//         resource: TResource
//     ): Tilemap;
// }

// export interface TilemapSource {

//     readonly id: string;

//     readonly path: string;
// }

// export class TilemapFactory<TResource> {

//     public constructor(
//         private readonly loader:
//             TilemapResourceLoader<TResource>,

//         private readonly adapter:
//             TilemapAdapter<TResource>
//     ) {}

//     public async create(
//         source: TilemapSource
//     ): Promise<Tilemap> {

//         if (
//             typeof source.id !== "string" ||
//             source.id.trim().length === 0
//         ) {
//             throw new Error(
//                 "Invalid tilemap source ID."
//             );
//         }

//         if (
//             typeof source.path !== "string" ||
//             source.path.trim().length === 0
//         ) {
//             throw new Error(
//                 `Invalid tilemap path for "${source.id}".`
//             );
//         }

//         const resource = await this.loader.load(
//             source.path
//         );

//         return this.adapter.adapt(
//             source.id,
//             resource
//         );
//     }
// }



// import { Tilemap } from "./Tilemap";

// import {
//     TiledMapLoader
// } from "./Tiled/TiledMapLoader";

// import {
//     TiledMapAdapter
// } from "./Tiled/TiledMapAdapter";

// export class TilemapFactory {

//     public constructor(
//         private readonly loader: TiledMapLoader,
//         private readonly adapter: TiledMapAdapter =
//             new TiledMapAdapter()
//     ) {}

//     public async create(
//         id: string,
//         path: string
//     ): Promise<Tilemap> {

//         const resource = await this.loader.load(path);

//         return this.adapter.adapt(
//             id,
//             resource
//         );
//     }
// }




// import { Tilemap } from "./Tilemap";
// import { TileRegistry } from "./TileRegistry";
// import { TiledMapLoader } from "./Tiled/TiledMapLoader";
// import { TiledMapAdapter } from "./Tiled/TiledMapAdapter";

// export class TilemapFactory {

//     public constructor(
//         private readonly loader: TiledMapLoader
//     ) {}

//     public async create(
//         path: string
//     ): Promise<Tilemap> {

//         const mapData = await this.loader.load(path);

//         const tileRegistry = new TileRegistry();

//         tileRegistry.registerTilesets(
//             mapData.tilesets
//         );

//         const adapter = new TiledMapAdapter(
//             tileRegistry
//         );

//         return adapter.adapt(mapData);
//     }
// }



// import { Tilemap } from "./Tilemap";
// import type { TilemapConfig } from "../../Config/TilemapConfig";
// import type { TilemapLoader } from "./TilemapLoader";

// export interface TilemapAdapter<T> {
//     adapt(id: string, resource: T): Tilemap;
// }

// export class TilemapFactory<T> {

//     constructor(
//         private readonly loader: TilemapLoader<T>,
//         private readonly adapter: TilemapAdapter<T>
//     ) {}

//     public async create(
//         config: TilemapConfig
//     ): Promise<Tilemap> {

//         const resource = await this.loader.load(
//             config.mapUrl
//         );

//         return this.adapter.adapt(
//             config.id,
//             resource
//         );
//     }
// }

// const tilemapFactory = new TilemapFactory(
//     new TiledMapLoader(),
//     new TiledMapAdapter()
// );

// const tilemap = await tilemapFactory.create({
//     id: "dungeon",
//     mapUrl: "/assets/maps/dungeon.tmj"
// });




// export class TilemapFactory {

//     constructor(
//         private readonly registry: TilemapRegistry,
//         private readonly loader: TilemapLoader
//     ) {}

//     create(mapId: string): Tilemap {

//         const config = this.registry.get(mapId);

//         return this.createFromConfig(config);
//     }

//     createFromConfig(
//         config: TilemapConfig
//     ): Tilemap {

//         // Avoid modifying the original map definition.
//         const data = structuredClone(config);

//         return this.loader.load(data);
//     }

//     getConfig(mapId: string): TilemapConfig {

//         return this.registry.get(mapId);
//     }
// }