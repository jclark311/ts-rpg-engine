import type {
    TiledMapData,
    TiledTileset,
    TiledTilesetReference,
    ResolvedTiledTileset,
    LoadedTiledMap
} from "./TiledTypes";

import type {
    TilemapResourceLoader
} from "../TilemapFactory";


export class TiledMapLoader implements TilemapResourceLoader<LoadedTiledMap> {

    private readonly imageCache =
        new Map<string, Promise<HTMLImageElement>>();

    // public async load(
    //     path: string
    // ): Promise<LoadedTiledMap> {

    //     const mapUrl = new URL(
    //         path,
    //         document.baseURI
    //     );

    //     const map = await this.loadJson<TiledMapData>(
    //         mapUrl.href
    //     );

    //     this.validate(map);

    //     const tilesets = await Promise.all(
    //         map.tilesets.map(reference =>
    //             this.resolveTileset(
    //                 reference,
    //                 mapUrl
    //             )
    //         )
    //     );

    //     return {
    //         map,
    //         tilesets
    //     };
    // }

    public async load(
        path: string
    ): Promise<LoadedTiledMap> {

        if (
            typeof path !== "string" ||
            path.trim().length === 0
        ) {
            throw new TypeError(
                "TiledMapLoader.load() expects a valid " +
                `string path. Received: ${typeof path}`
            );
        }

        const mapUrl = new URL(
            path,
            document.baseURI
        );

        const map = await this.loadJson<TiledMapData>(
            mapUrl.href
        );

        this.validate(map);

        const tilesets = await Promise.all(
            map.tilesets.map(reference =>
                this.resolveTileset(
                    reference,
                    mapUrl
                )
            )
        );

        return {
            map,
            tilesets
        };
    }

    private async resolveTileset(
        reference: TiledTilesetReference,
        mapUrl: URL
    ): Promise<ResolvedTiledTileset> {

        let definition: TiledTileset;
        let baseUrl: URL;

        if ("source" in reference) {

            const tilesetUrl = new URL(
                reference.source,
                mapUrl
            );

            definition =
                await this.loadJson<TiledTileset>(
                    tilesetUrl.href
                );

            baseUrl = tilesetUrl;

        } else {

            definition = reference;
            baseUrl = mapUrl;
        }

        this.validateTileset(definition);

        const imageUrl = new URL(
            definition.image,
            baseUrl
        );

        const image = await this.loadImage(
            imageUrl.href
        );

        console.log("Loaded tileset", {
            name: definition.name,
            firstgid: reference.firstgid,

            declaredWidth: definition.imagewidth,
            declaredHeight: definition.imageheight,

            actualWidth: image.naturalWidth,
            actualHeight: image.naturalHeight,

            tileWidth: definition.tilewidth,
            tileHeight: definition.tileheight,

            tilecount: definition.tilecount,
            columns: definition.columns,

            imageUrl: image.src
        });

        this.validateTilesetImage(
            definition,
            image
        );

        return {
            firstgid: reference.firstgid,
            definition,
            image
        };
    }

    private async loadJson<T>(
        url: string
    ): Promise<T> {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(
                `Unable to load ${url}: ` +
                `${response.status} ` +
                `${response.statusText}`
            );
        }

        return await response.json() as T;
    }

    private loadImage(
        url: string
    ): Promise<HTMLImageElement> {

        const cached = this.imageCache.get(url);

        if (cached) {
            return cached;
        }

        const promise = new Promise<HTMLImageElement>(
            (resolve, reject) => {

                const image = new Image();

                image.onload = () => {
                    resolve(image);
                };

                image.onerror = () => {
                    reject(
                        new Error(
                            `Unable to load tileset image: ${url}`
                        )
                    );
                };

                image.src = url;
            }
        ).catch(error => {

            this.imageCache.delete(url);

            throw error;
        });

        this.imageCache.set(url, promise);

        return promise;
    }

    private validate(map: TiledMapData): void {

        if (map.orientation !== "orthogonal") {
            throw new Error(
                "Only orthogonal maps are supported."
            );
        }

        if (!Array.isArray(map.layers)) {
            throw new Error(
                "Map does not contain valid layers."
            );
        }

        if (
            !Array.isArray(map.tilesets) ||
            map.tilesets.length === 0
        ) {
            throw new Error(
                "Map does not contain valid tilesets."
            );
        }

        for (const tileset of map.tilesets) {

            if (
                !Number.isInteger(tileset.firstgid) ||
                tileset.firstgid < 1
            ) {
                throw new Error(
                    `Invalid tileset firstgid: ${tileset.firstgid}`
                );
            }
        }
    }

    private validateTilesetImage(
        definition: TiledTileset,
        image: HTMLImageElement
    ): void {

        const margin = definition.margin ?? 0;
        const spacing = definition.spacing ?? 0;

        const imageWidth = image.naturalWidth;
        const imageHeight = image.naturalHeight;

        const expectedColumns = Math.floor(
            (imageWidth - 2 * margin + spacing) /
            (definition.tilewidth + spacing)
        );

        const expectedRows = Math.floor(
            (imageHeight - 2 * margin + spacing) /
            (definition.tileheight + spacing)
        );

        const capacity =
            expectedColumns * expectedRows;

        const errors: string[] = [];

        if (definition.imagewidth !== imageWidth) {

            errors.push(
                `imagewidth is ${definition.imagewidth}, ` +
                `but actual image width is ${imageWidth}`
            );
        }

        if (definition.imageheight !== imageHeight) {

            errors.push(
                `imageheight is ${definition.imageheight}, ` +
                `but actual image height is ${imageHeight}`
            );
        }

        if (definition.columns !== expectedColumns) {

            errors.push(
                `columns is ${definition.columns}, ` +
                `but expected ${expectedColumns}`
            );
        }

        if (definition.tilecount > capacity) {

            errors.push(
                `tilecount is ${definition.tilecount}, ` +
                `but image capacity is ${capacity}`
            );
        }

        if (errors.length > 0) {

            throw new Error(
                `Invalid tileset "${definition.name}":\n` +
                errors.map(error => ` - ${error}`).join("\n")
            );
        }
    }

    private validateTileset(
        definition: TiledTileset
    ): void {

        const name = definition.name ?? "unknown";

        if (
            !Number.isInteger(definition.tilecount) ||
            definition.tilecount <= 0
        ) {
            throw new Error(
                `Invalid tilecount in tileset "${name}": ` +
                definition.tilecount
            );
        }

        if (
            !Number.isInteger(definition.columns) ||
            definition.columns <= 0
        ) {
            throw new Error(
                `Invalid columns in tileset "${name}": ` +
                definition.columns
            );
        }

        if (
            definition.tilewidth <= 0 ||
            definition.tileheight <= 0
        ) {
            throw new Error(
                `Invalid tile dimensions in "${name}".`
            );
        }

        if (!definition.image) {
            throw new Error(
                `Missing image in tileset "${name}".`
            );
        }
    }
}



// import type {
//     TiledMapData,
//     TiledTileset,
//     TiledTilesetReference,
//     ResolvedTiledTileset,
//     ResolvedTiledMap
// } from "./TiledTypes";

// export class TiledMapLoader {

//     public async load<
//         T extends TiledMapData = TiledMapData
//     >(
//         path: string
//     ): Promise<ResolvedTiledMap<T>> {

//         const mapUrl = new URL(
//             path,
//             document.baseURI
//         );

//         const map = await this.loadJson<T>(
//             mapUrl.href
//         );

//         this.validate(map);

//         const tilesets = await Promise.all(
//             map.tilesets.map(tileset =>
//                 this.resolveTileset(
//                     tileset,
//                     mapUrl
//                 )
//             )
//         );

//         return {
//             ...map,
//             tilesets
//         };
//     }

//     private async resolveTileset(
//         reference: TiledTilesetReference,
//         mapUrl: URL
//     ): Promise<ResolvedTiledTileset> {

//         if ("source" in reference) {

//             const tilesetUrl = new URL(
//                 reference.source,
//                 mapUrl
//             );

//             const tileset =
//                 await this.loadJson<TiledTileset>(
//                     tilesetUrl.href
//                 );

//             return {
//                 ...tileset,
//                 firstgid: reference.firstgid,

//                 image: new URL(
//                     tileset.image,
//                     tilesetUrl
//                 ).href
//             };
//         }

//         return {
//             ...reference,

//             image: new URL(
//                 reference.image,
//                 mapUrl
//             ).href
//         };
//     }

//     private async loadJson<T>(
//         url: string
//     ): Promise<T> {

//         const response = await fetch(url);

//         if (!response.ok) {
//             throw new Error(
//                 `Unable to load ${url}: ` +
//                 `${response.status} ` +
//                 `${response.statusText}`
//             );
//         }

//         return await response.json() as T;
//     }

//     private validate(map: TiledMapData): void {

//         if (map.orientation !== "orthogonal") {
//             throw new Error(
//                 "Only orthogonal maps are supported."
//             );
//         }

//         if (!Array.isArray(map.tilesets)) {
//             throw new Error(
//                 "Map does not contain valid tilesets."
//             );
//         }

//         if (map.tilesets.length === 0) {
//             throw new Error(
//                 "Map does not contain any tilesets."
//             );
//         }
//     }
// }

// import type { TilemapLoader } from "../TilemapLoader";

// import type {
//     LoadedTiledMap,
//     ResolvedTiledTileset,
//     TiledMap,
//     TiledTileset,
//     TiledTilesetReference
// } from "./TiledTypes";

// export class TiledMapLoader
//     implements TilemapLoader<LoadedTiledMap> {

//     private readonly images =
//         new Map<string, Promise<HTMLImageElement>>();

//     public async load(url: string): Promise<LoadedTiledMap> {

//         const mapUrl = new URL(
//             url,
//             document.baseURI
//         ).href;

//         const map = await this.loadJson<TiledMap>(mapUrl);

//         this.validate(map);

//         const tilesets = await Promise.all(
//             map.tilesets.map(reference =>
//                 this.loadTileset(reference, mapUrl)
//             )
//         );

//         return {
//             map,
//             tilesets: tilesets.sort(
//                 (a, b) => a.firstgid - b.firstgid
//             )
//         };
//     }

//     private async loadTileset(
//         reference: TiledTilesetReference,
//         mapUrl: string
//     ): Promise<ResolvedTiledTileset> {

//         let definition: TiledTileset;
//         let baseUrl = mapUrl;

//         if ("source" in reference) {

//             baseUrl = new URL(
//                 reference.source,
//                 mapUrl
//             ).href;

//             definition =
//                 await this.loadJson<TiledTileset>(baseUrl);

//         } else {
//             definition = reference;
//         }

//         if (!definition.image || definition.columns <= 0) {
//             throw new Error(
//                 `Unsupported tileset: ${definition.name}`
//             );
//         }

//         const imageUrl = new URL(
//             definition.image,
//             baseUrl
//         ).href;

//         const image = await this.loadImage(imageUrl);

//         return {
//             firstgid: reference.firstgid,
//             definition,
//             image
//         };
//     }

//     private async loadJson<T>(url: string): Promise<T> {

//         const response = await fetch(url);

//         if (!response.ok) {
//             throw new Error(
//                 `Failed to load ${url}: ${response.status}`
//             );
//         }

//         return await response.json() as T;
//     }

//     private loadImage(
//         url: string
//     ): Promise<HTMLImageElement> {

//         const cached = this.images.get(url);

//         if (cached) {
//             return cached;
//         }

//         const promise = new Promise<HTMLImageElement>(
//             (resolve, reject) => {

//                 const image = new Image();

//                 image.onload = () => resolve(image);

//                 image.onerror = () => reject(
//                     new Error(`Failed to load image: ${url}`)
//                 );

//                 image.src = url;
//             }
//         );

//         this.images.set(url, promise);

//         void promise.catch(() => {
//             this.images.delete(url);
//         });

//         return promise;
//     }

//     private validate(map: TiledMap): void {

//         if (map.orientation !== "orthogonal") {

//             throw new Error(
//                 `Unsupported Tiled map orientation: ` +
//                 `"${String(map.orientation)}". ` +
//                 `Expected "orthogonal".`
//             );
//         }

//         // if (map.orientation !== "orthogonal") {
//         //     throw new Error(
//         //         "Only orthogonal maps are supported."
//         //     );
//         // }

//         if (map.infinite) {
//             throw new Error(
//                 "Infinite maps are not currently supported."
//             );
//         }

//         if (map.renderorder !== "right-down") {
//             throw new Error(
//                 "Only right-down render order is supported."
//             );
//         }
//     }
// }