import type { SpatialEntity } from "../Spatial/SpatialEntity";
import { Tilemap } from "../Tilemap/Tilemap";
import { SpatialIndex } from "../Spatial/SpatialIndex";
import { Camera } from "./Camera";
import { TileLayer } from "../Tilemap/TileLayer";
import type { TileCell } from "../Tilemap/TileCell";
import { Tile } from "../Tilemap/Tile";
import {
    TileRegistry
} from "../Tilemap/TileRegistry";

export interface EntityRenderer<T extends SpatialEntity> {
    render(
        context: CanvasRenderingContext2D,
        entity: T,
        x: number,
        y: number,
        tileSize: number
    ): void;
}

export interface CameraViewport {
    readonly x: number;
    readonly y: number;

    // Visible dimensions in world pixels.
    readonly width: number;
    readonly height: number;

    readonly zoom: number;
}

export interface TilemapRendererOptions {
    debug?: boolean;
    culling?: boolean;
    drawGrid?: boolean;
    drawTileBounds?: boolean;
    showMissingTiles?: boolean;
}

export interface TilemapRenderStats {
    layersRendered: number;
    tilesVisited: number;
    tilesRendered: number;
    tilesMissing: number;
}

// export interface CameraViewport {
//     x: number;
//     y: number;
//     width: number;
//     height: number;
// }


export class TilemapRenderer {
    private readonly options:
        Required<TilemapRendererOptions>;

    private readonly reportedErrors =
        new Set<string>();

    private readonly stats: TilemapRenderStats = {
        layersRendered: 0,
        tilesVisited: 0,
        tilesRendered: 0,
        tilesMissing: 0
    };

    constructor(
        private readonly context:
            CanvasRenderingContext2D,

        options: TilemapRendererOptions = {}

    ) {

        this.options = {

            debug: false,

            culling: true,

            drawGrid: false,

            drawTileBounds: false,

            showMissingTiles: true,

            ...options
        };

        this.context.imageSmoothingEnabled = false;
    }

    // ==================================================
    // Background rendering
    // ==================================================

    public renderBackground(

        map: Tilemap,

        camera: CameraViewport,

        elapsedMs: number = 0

    ): void {

        this.resetStats();

        this.validateCamera(camera);

        for (const layer of map.layers) {

            if (
                !layer.visible ||
                layer.collision ||
                layer.foreground
            ) {

                continue;
            }

            this.renderLayer(
                map,
                layer,
                camera,
                elapsedMs
            );
        }
    }

    // ==================================================
    // Foreground rendering
    // ==================================================

    public renderForeground(

        map: Tilemap,

        camera: CameraViewport,

        elapsedMs: number = 0

    ): void {

        this.validateCamera(camera);

        for (const layer of map.layers) {

            if (
                !layer.visible ||
                layer.collision ||
                !layer.foreground
            ) {

                continue;
            }

            this.renderLayer(
                map,
                layer,
                camera,
                elapsedMs
            );
        }

        if (this.options.drawGrid) {

            this.renderGrid(map, camera);
        }
    }

    // ==================================================
    // Layer rendering
    // ==================================================

    private renderLayer(

        map: Tilemap,

        layer: TileLayer,

        camera: CameraViewport,

        elapsedMs: number

    ): void {

        const context = this.context;

        const tileWidth = map.tileWidth;

        const tileHeight = map.tileHeight;

        const offsetX = layer.options.offsetX ?? 0;

        const offsetY = layer.options.offsetY ?? 0;

        const opacity = layer.options.opacity ?? 1;

        if (
            !Number.isFinite(tileWidth) ||
            !Number.isFinite(tileHeight) ||
            tileWidth <= 0 ||
            tileHeight <= 0
        ) {

            throw new Error(
                `Invalid tile dimensions on map "${map.id}".`
            );
        }

        if (
            !Number.isFinite(offsetX) ||
            !Number.isFinite(offsetY)
        ) {

            throw new Error(
                `Invalid offset on layer "${layer.name}".`
            );
        }

        if (!Number.isFinite(opacity)) {

            throw new Error(
                `Invalid opacity on layer "${layer.name}".`
            );
        }

        if (opacity <= 0) {

            return;
        }

        // Default to rendering the entire layer.

        let startX = 0;

        let startY = 0;

        let endX = layer.width;

        let endY = layer.height;

        // Restrict rendering to the visible area.

        if (this.options.culling) {

            startX = Math.max(
                0,
                Math.floor(
                    (camera.x - offsetX) / tileWidth
                )
            );

            startY = Math.max(
                0,
                Math.floor(
                    (camera.y - offsetY) / tileHeight
                )
            );

            endX = Math.min(
                layer.width,
                Math.ceil(
                    (
                        camera.x +
                        camera.width -
                        offsetX
                    ) / tileWidth
                )
            );

            endY = Math.min(
                layer.height,
                Math.ceil(
                    (
                        camera.y +
                        camera.height -
                        offsetY
                    ) / tileHeight
                )
            );
        }

        if (
            startX >= endX ||
            startY >= endY
        ) {

            return;
        }

        this.stats.layersRendered++;

        context.save();

        try {

            context.globalAlpha *= Math.min(
                1,
                Math.max(0, opacity)
            );

            context.imageSmoothingEnabled = false;

            for (let y = startY; y < endY; y++) {

                for (let x = startX; x < endX; x++) {

                    this.stats.tilesVisited++;

                    const cell = layer.getCell(x, y);

                    if (!cell) {

                        continue;
                    }

                    const screenX =
                        x * tileWidth +
                        offsetX -
                        camera.x;

                    const screenY =
                        y * tileHeight +
                        offsetY -
                        camera.y;

                    this.renderCell(

                        map,

                        cell,

                        screenX,

                        screenY,

                        tileWidth,

                        tileHeight,

                        elapsedMs
                    );
                }
            }

        } finally {

            context.restore();
        }
    }

    // ==================================================
    // Individual tile rendering
    // ==================================================

    private renderCell(

        map: Tilemap,

        cell: TileCell,

        x: number,

        y: number,

        width: number,

        height: number,

        elapsedMs: number

    ): void {

        const context = this.context;

        const animationGid =
            cell.tile.getAnimationGid(elapsedMs);

        const tile = animationGid === cell.tile.id

            ? cell.tile

            : map.registry.get(animationGid);

        const source = tile.source;

        const image = source.image;

        // Validate the image.

        if (
            !image ||
            !image.complete ||
            image.naturalWidth === 0 ||
            image.naturalHeight === 0
        ) {

            this.reportError(
                `Tile ${tile.id}: image unavailable.`
            );

            this.renderMissingTile(
                x, y, width, height
            );

            return;
        }

        // Validate the source rectangle.

        if (

            !Number.isFinite(source.x) ||

            !Number.isFinite(source.y) ||

            !Number.isFinite(source.width) ||

            !Number.isFinite(source.height) ||

            source.x < 0 ||

            source.y < 0 ||

            source.width <= 0 ||

            source.height <= 0 ||

            source.x + source.width >
                image.naturalWidth ||

            source.y + source.height >
                image.naturalHeight

        ) {

            this.reportError(
                `Tile ${tile.id}: invalid source rectangle.`
            );

            this.renderMissingTile(
                x, y, width, height
            );

            return;
        }

        context.save();

        try {

            if (

                cell.flipHorizontal ||

                cell.flipVertical ||

                cell.flipDiagonal

            ) {

                this.renderTransformedTile(

                    cell,

                    image,

                    source.x,

                    source.y,

                    source.width,

                    source.height,

                    x,

                    y,

                    width,

                    height
                );

            } else {

                context.drawImage(

                    image,

                    source.x,

                    source.y,

                    source.width,

                    source.height,

                    x,

                    y,

                    width,

                    height
                );
            }

            this.stats.tilesRendered++;

            if (this.options.drawTileBounds) {

                context.strokeStyle =
                    "rgba(255,255,255,0.4)";

                context.lineWidth = 1;

                context.strokeRect(
                    x, y, width, height
                );
            }

        } finally {

            context.restore();
        }
    }

    // ==================================================
    // Tiled flip transformations
    // ==================================================

    private renderTransformedTile(

        cell: TileCell,

        image: HTMLImageElement,

        sourceX: number,

        sourceY: number,

        sourceWidth: number,

        sourceHeight: number,

        x: number,

        y: number,

        width: number,

        height: number

    ): void {

        const context = this.context;

        context.translate(
            x + width / 2,
            y + height / 2
        );

        context.scale(width, height);

        context.scale(

            cell.flipHorizontal ? -1 : 1,

            cell.flipVertical ? -1 : 1
        );

        if (cell.flipDiagonal) {

            context.transform(
                0, 1,
                1, 0,
                0, 0
            );
        }

        

        context.drawImage(

            image,

            sourceX,

            sourceY,

            sourceWidth,

            sourceHeight,

            -0.5,

            -0.5,

            1,

            1
        );
    }

    // ==================================================
    // Missing tile indicator
    // ==================================================

    private renderMissingTile(

        x: number,

        y: number,

        width: number,

        height: number

    ): void {

        this.stats.tilesMissing++;

        if (!this.options.showMissingTiles) {

            return;
        }

        const context = this.context;

        context.save();

        context.fillStyle = "#ff00ff";

        context.fillRect(
            x, y, width, height
        );

        context.fillStyle = "#000000";

        context.fillRect(
            x,
            y,
            width / 2,
            height / 2
        );

        context.fillRect(
            x + width / 2,
            y + height / 2,
            width / 2,
            height / 2
        );

        context.restore();
    }

    // ==================================================
    // Debug grid
    // ==================================================

    private renderGrid(

        map: Tilemap,

        camera: CameraViewport

    ): void {

        const context = this.context;

        const startX = Math.max(
            0,
            Math.floor(camera.x / map.tileWidth)
        );

        const startY = Math.max(
            0,
            Math.floor(camera.y / map.tileHeight)
        );

        const endX = Math.min(
            map.width,
            Math.ceil(
                (camera.x + camera.width) /
                map.tileWidth
            )
        );

        const endY = Math.min(
            map.height,
            Math.ceil(
                (camera.y + camera.height) /
                map.tileHeight
            )
        );

        context.save();

        context.strokeStyle =
            "rgba(255,255,255,0.2)";

        context.lineWidth = 1;

        for (let y = startY; y < endY; y++) {

            for (let x = startX; x < endX; x++) {

                context.strokeRect(

                    x * map.tileWidth - camera.x,

                    y * map.tileHeight - camera.y,

                    map.tileWidth,

                    map.tileHeight
                );
            }
        }

        context.restore();
    }

    // ==================================================
    // Validation
    // ==================================================

    private validateCamera(
        camera: CameraViewport
    ): void {

        if (

            !Number.isFinite(camera.x) ||

            !Number.isFinite(camera.y) ||

            !Number.isFinite(camera.width) ||

            !Number.isFinite(camera.height) ||

            camera.width <= 0 ||

            camera.height <= 0

        ) {

            throw new Error(
                `Invalid camera viewport: ` +
                JSON.stringify(camera)
            );
        }
    }

    // ==================================================
    // Statistics
    // ==================================================

    public getStats(): Readonly<TilemapRenderStats> {

        return { ...this.stats };
    }

    private resetStats(): void {

        this.stats.layersRendered = 0;

        this.stats.tilesVisited = 0;

        this.stats.tilesRendered = 0;

        this.stats.tilesMissing = 0;
    }

    private reportError(message: string): void {

        if (!this.options.debug) {

            return;
        }

        if (this.reportedErrors.has(message)) {

            return;
        }

        this.reportedErrors.add(message);

        console.warn(
            `[TilemapRenderer] ${message}`
        );
    }

    private resolveAnimatedTile(
        cell: TileCell,
        registry: TileRegistry,
        elapsedMs: number
    ): Tile {

        const tile = cell.tile;

        const animationGid =
            tile.getAnimationGid(elapsedMs);

        if (animationGid === tile.id) {
            return tile;
        }

        return registry.get(animationGid);
    }
}

// export class TilemapRenderer {
//     private readonly options:
//         Required<TilemapRendererOptions>;

//     private readonly reportedErrors =
//         new Set<string>();

//     private readonly stats: TilemapRenderStats = {
//         layersRendered: 0,
//         tilesVisited: 0,
//         tilesRendered: 0,
//         tilesMissing: 0
//     };

//     constructor(
//         private readonly context: CanvasRenderingContext2D,
//         options: TilemapRendererOptions = {}
//     ) {
//         this.options = {
//             debug: false,
//             culling: true,
//             drawGrid: false,
//             drawTileBounds: false,
//             showMissingTiles: true,
//             ...options
//         };

//         this.context.imageSmoothingEnabled = false;
//     }

//     // get map() {
//     //     return this.world.map;
//     // }

//     public renderBackground(
//         map: Tilemap,
//         camera: CameraViewport,
//         elapsedMs: number
//     ): void {

//         for (const layer of map.layers) {

//             if (layer.visible && !layer.foreground) {
//                 this.renderLayer(
//                     map, layer, camera, elapsedMs
//                 );
//             }
//         }
//     }

//     public renderForeground(
//         map: Tilemap,
//         camera: CameraViewport,
//         elapsedMs: number
//     ): void {

//         for (const layer of map.layers) {

//             if (layer.visible && layer.foreground) {
//                 this.renderLayer(
//                     map, layer, camera, elapsedMs
//                 );
//             }
//         }
//     }

//     private renderLayer(
//         map: Tilemap,
//         layer: TileLayer,
//         camera: CameraViewport,
//         elapsedMs: number
//     ): void {

//         const tw = map.tileWidth;
//         const th = map.tileHeight;

//         const ox = layer.options.offsetX;
//         const oy = layer.options.offsetY;

//         const startX = Math.max(
//             0,
//             Math.floor((camera.x - ox) / tw)
//         );

//         const startY = Math.max(
//             0,
//             Math.floor((camera.y - oy) / th)
//         );

//         const endX = Math.min(
//             layer.width,
//             Math.ceil(
//                 (camera.x + camera.width - ox) / tw
//             )
//         );

//         const endY = Math.min(
//             layer.height,
//             Math.ceil(
//                 (camera.y + camera.height - oy) / th
//             )
//         );

//         this.context.save();

//         this.context.globalAlpha *= layer.options.opacity;
//         this.context.imageSmoothingEnabled = false;

//         for (let y = startY; y < endY; y++) {
//             for (let x = startX; x < endX; x++) {

//                 const cell = layer.getCell(x, y);

//                 if (!cell) {
//                     continue;
//                 }

//                 this.drawCell(
//                     map,
//                     cell,
//                     x * tw + ox - camera.x,
//                     y * th + oy - camera.y,
//                     elapsedMs
//                 );
//             }
//         }

//         this.context.restore();
//     }

//     private drawCell(
//         map: Tilemap,
//         cell: TileCell,
//         x: number,
//         y: number,
//         elapsedMs: number
//     ): void {

//         const gid = cell.tile.getAnimationGid(elapsedMs);

//         const tile = map.registry.get(gid);

//         const source = tile.source;

//         const width = map.tileWidth;
//         const height = map.tileHeight;

//         const ctx = this.context;

//         if (
//             !cell.flipHorizontal &&
//             !cell.flipVertical &&
//             !cell.flipDiagonal
//         ) {

//             ctx.drawImage(
//                 source.image,
//                 source.x,
//                 source.y,
//                 source.width,
//                 source.height,
//                 x,
//                 y,
//                 width,
//                 height
//             );

//             return;
//         }

//         ctx.save();

//         ctx.translate(
//             x + width / 2,
//             y + height / 2
//         );

//         // Work in normalized tile coordinates.
//         ctx.scale(width, height);

//         ctx.scale(
//             cell.flipHorizontal ? -1 : 1,
//             cell.flipVertical ? -1 : 1
//         );

//         if (cell.flipDiagonal) {
//             ctx.transform(0, 1, 1, 0, 0, 0);
//         }

//         ctx.drawImage(
//             source.image,
//             source.x,
//             source.y,
//             source.width,
//             source.height,
//             -0.5,
//             -0.5,
//             1,
//             1
//         );

//         ctx.restore();
//     }
// }

// Integration with GameEngine rendering
// Your engine's render method would follow this pattern:
// public render(): void {

//     const map = this.mapManager.currentMap;

//     const elapsedMs = this.elapsedTime * 1000;

//     this.tilemapRenderer.renderBackground(
//         map,
//         this.camera,
//         elapsedMs
//     );

//     this.characterRenderer.render(
//         this.mapManager.characters,
//         this.camera
//     );

//     this.tilemapRenderer.renderForeground(
//         map,
//         this.camera,
//         elapsedMs
//     );

//     this.uiManager.render();
// }


// export class TilemapRenderer<T extends SpatialEntity> {

//     constructor(
//         private readonly map: Tilemap,
//         private readonly spatial: SpatialIndex<T>,
//         private readonly entityRenderer: EntityRenderer<T>,
//         private readonly tileset?: CanvasImageSource
//     ) {}

//     render(
//         context: CanvasRenderingContext2D,
//         camera: Camera
//     ): void {
//         context.clearRect(
//             0, 0, camera.width, camera.height
//         );

//         const layers = this.map.getLayers();

//         for (const layer of layers) {
//             if (layer.type !== "overhead") {
//                 this.renderLayer(context, camera, layer);
//             }
//         }

//         const entities = this.spatial.getAll()
//             .sort((a, b) =>
//                 a.position.y - b.position.y
//             );

//         for (const entity of entities) {
//             this.entityRenderer.render(
//                 context,
//                 entity,
//                 entity.position.x * this.map.tileSize
//                     - camera.x,
//                 entity.position.y * this.map.tileSize
//                     - camera.y,
//                 this.map.tileSize
//             );
//         }

//         for (const layer of layers) {
//             if (layer.type === "overhead") {
//                 this.renderLayer(context, camera, layer);
//             }
//         }
//     }

//     private renderLayer(
//         context: CanvasRenderingContext2D,
//         camera: Camera,
//         layer: TileLayer
//     ): void {
//         if (!layer.visible) {
//             return;
//         }

//         const size = this.map.tileSize;

//         const startX = Math.max(
//             0,
//             Math.floor(camera.x / size)
//         );

//         const startY = Math.max(
//             0,
//             Math.floor(camera.y / size)
//         );

//         const endX = Math.min(
//             this.map.width,
//             Math.ceil((camera.x + camera.width) / size)
//         );

//         const endY = Math.min(
//             this.map.height,
//             Math.ceil((camera.y + camera.height) / size)
//         );

//         for (let y = startY; y < endY; y++) {
//             for (let x = startX; x < endX; x++) {
//                 const id = layer.get(x, y);

//                 if (id === 0) {
//                     continue;
//                 }

//                 const tile = this.map.registry.get(id);

//                 const dx = x * size - camera.x;
//                 const dy = y * size - camera.y;

//                 if (this.tileset && tile.sprite) {
//                     context.drawImage(
//                         this.tileset,
//                         tile.sprite.x * size,
//                         tile.sprite.y * size,
//                         size,
//                         size,
//                         dx,
//                         dy,
//                         size,
//                         size
//                     );
//                 } else {
//                     context.fillStyle = tile.color;

//                     context.fillRect(
//                         dx, dy, size, size
//                     );
//                 }
//             }
//         }
//     }
// }