import type {
    Vector2
} from "../../Graphics/SpriteTypes";

import type {
    GameCamera
} from "../../Data/GameDependencies";

import type {
    CameraOptions
} from "./CameraOptions";

import {
    CameraZoomMode
} from "./CameraZoomMode";


export class Camera implements GameCamera {

    public x = 0;
    public y = 0;

    private viewportWidth: number;
    private viewportHeight: number;

    private worldWidth = 0;
    private worldHeight = 0;

    private target: Vector2 = {
        x: 0,
        y: 0
    };

    private baseZoom: number;
    private currentZoom: number;

    private zoomMode: CameraZoomMode;

    private smoothing: number;

    private pixelPerfect: boolean;

    private clampToMap: boolean;


    constructor(
        width: number,
        height: number,
        options: CameraOptions = {}
    ) {

        this.validateDimensions(width, height);

        this.viewportWidth = width;
        this.viewportHeight = height;

        this.baseZoom = options.zoom ?? 3;

        this.validateZoom(this.baseZoom);

        this.currentZoom = this.baseZoom;

        this.zoomMode =
            options.zoomMode ?? CameraZoomMode.Auto;

        this.smoothing = options.smoothing ?? 12;

        this.pixelPerfect =
            options.pixelPerfect ?? true;

        this.clampToMap =
            options.clampToMap ?? true;

        this.recalculateZoom();
    }


    // ==================================================
    // Viewport properties
    // ==================================================

    public get width(): number {
        return this.viewportWidth / this.zoom;
    }

    public get height(): number {
        return this.viewportHeight / this.zoom;
    }

    public get screenWidth(): number {
        return this.viewportWidth;
    }

    public get screenHeight(): number {
        return this.viewportHeight;
    }

    public get zoom(): number {
        return this.currentZoom;
    }

    public get mode(): CameraZoomMode {
        return this.zoomMode;
    }

    public get center(): Vector2 {

        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }

    public get isClamped(): boolean {
        return this.clampToMap;
    }


    // ==================================================
    // World boundaries
    // ==================================================

    public setBounds(
        width: number,
        height: number
    ): void {

        this.validateDimensions(width, height);

        this.worldWidth = width;
        this.worldHeight = height;

        this.recalculateZoom();

        this.update(0);
    }

    public setClampToMap(enabled: boolean): void {

        this.clampToMap = enabled;

        this.update(0);
    }


    // ==================================================
    // Viewport resizing
    // ==================================================

    public resize(
        width: number,
        height: number
    ): void {

        this.validateDimensions(width, height);

        this.viewportWidth = width;
        this.viewportHeight = height;

        this.recalculateZoom();

        this.update(0);
    }


    // ==================================================
    // Zoom configuration
    // ==================================================

    public setZoom(zoom: number): void {

        this.validateZoom(zoom);

        this.baseZoom = zoom;

        this.recalculateZoom();

        this.update(0);
    }

    public setZoomMode(
        mode: CameraZoomMode
    ): void {

        this.zoomMode = mode;

        this.recalculateZoom();

        this.update(0);
    }

    public setPixelPerfect(
        enabled: boolean
    ): void {

        this.pixelPerfect = enabled;

        this.recalculateZoom();

        this.update(0);
    }

    private recalculateZoom(): void {

        let zoom = this.baseZoom;

        if (
            this.worldWidth > 0 &&
            this.worldHeight > 0
        ) {

            const scaleX =
                this.viewportWidth / this.worldWidth;

            const scaleY =
                this.viewportHeight / this.worldHeight;

            switch (this.zoomMode) {

                case CameraZoomMode.Contain:

                    zoom = Math.min(
                        scaleX,
                        scaleY
                    );

                    break;

                case CameraZoomMode.Cover:
                    zoom = Math.max(
                        scaleX,
                        scaleY
                    );

                    break;

                case CameraZoomMode.Auto:
                    zoom = Math.max(
                        this.baseZoom,
                        scaleX,
                        scaleY
                    );

                    break;

                case CameraZoomMode.Fixed:
                    zoom = this.baseZoom;

                    break;
            }
        }

        if (this.pixelPerfect && zoom >= 1) {
            switch (this.zoomMode) {
                case CameraZoomMode.Contain:
                    zoom = Math.floor(zoom);

                    break;

                case CameraZoomMode.Cover:
                case CameraZoomMode.Auto:
                    zoom = Math.ceil(zoom);

                    break;
                case CameraZoomMode.Fixed:
                    zoom = Math.max(
                        1,
                        Math.round(zoom)
                    );
                    break;
            }
        }

        this.currentZoom = zoom;
    }

    // ==================================================
    // Camera tracking
    // ==================================================
    public follow(position: Vector2): void {
        this.target = {
            x: position.x,
            y: position.y
        };
    }

    public snapTo(position: Vector2): void {
        this.follow(position);
        this.update(0);
    }

    public update(deltaTime: number): void {
        const targetX = this.target.x - this.width / 2;

        const targetY = this.target.y - this.height / 2;

        const desiredX = this.clampAxis(
            targetX,
            this.width,
            this.worldWidth
        );

        const desiredY = this.clampAxis(
            targetY,
            this.height,
            this.worldHeight
        );

        const alpha = deltaTime <= 0 || this.smoothing <= 0
                ? 1
                : 1 - Math.exp(
                    -this.smoothing * deltaTime
                );

        this.x += (desiredX - this.x) * alpha;
        this.y += (desiredY - this.y) * alpha;

        this.x = this.clampAxis(
            this.x,
            this.width,
            this.worldWidth
        );

        this.y = this.clampAxis(
            this.y,
            this.height,
            this.worldHeight
        );
    }


    // ==================================================
    // Camera boundary handling
    // ==================================================
    private clampAxis(
        position: number,
        viewportSize: number,
        worldSize: number
    ): number {
        // Allow the camera to extend beyond the map
        // when strict player centering is enabled.
        if (!this.clampToMap) {
            return position;
        }

        if (worldSize <= 0) {
            return 0;
        }

        // Center a map that is smaller than
        // the visible world area.

        if (worldSize <= viewportSize) {
            return (
                worldSize - viewportSize
            ) / 2;
        }

        return Math.max(
            0,
            Math.min(
                position,
                worldSize - viewportSize
            )
        );
    }


    // ==================================================
    // Coordinate conversion
    // ==================================================
    public worldToScreen(
        position: Vector2
    ): Vector2 {
        return {
            x: (position.x - this.x) * this.zoom,
            y: (position.y - this.y) * this.zoom
        };
    }

    public screenToWorld(
        position: Vector2
    ): Vector2 {
        return {
            x: position.x / this.zoom + this.x,
            y: position.y / this.zoom + this.y
        };
    }


    // ==================================================
    // Visibility testing
    // ==================================================
    public isVisible(
        x: number,
        y: number,
        width: number,
        height: number
    ): boolean {
        return (
            x + width > this.x &&
            y + height > this.y &&
            x < this.x + this.width &&
            y < this.y + this.height
        );
    }


    // ==================================================
    // Visible tile bounds
    // ==================================================
    public getVisibleTileBounds(
        tileWidth: number,
        tileHeight: number,
        mapWidth: number,
        mapHeight: number
    ) {
        return {
            startX: Math.max(
                0,
                Math.floor(this.x / tileWidth) - 1
            ),

            startY: Math.max(
                0,
                Math.floor(this.y / tileHeight) - 1
            ),

            endX: Math.min(
                mapWidth,
                Math.ceil(
                    (this.x + this.width) /
                    tileWidth
                ) + 1
            ),

            endY: Math.min(
                mapHeight,
                Math.ceil(
                    (this.y + this.height) /
                    tileHeight
                ) + 1
            )
        };
    }

    // ==================================================
    // Canvas transformation
    // ==================================================
    public apply(
        context: CanvasRenderingContext2D
    ): void {
        context.scale(
            this.zoom,
            this.zoom
        );

        context.translate(
            -this.x,
            -this.y
        );
    }

    // ==================================================
    // Camera smoothing
    // ==================================================
    public setSmoothing(value: number): void {
        if (!Number.isFinite(value) || value < 0) {
            throw new Error(
                "Invalid camera smoothing value."
            );
        }

        this.smoothing = value;
    }

    // ==================================================
    // Validation
    // ==================================================
    private validateZoom(zoom: number): void {
        if (!Number.isFinite(zoom) || zoom <= 0) {
            throw new Error(
                `Invalid camera zoom: ${zoom}`
            );
        }
    }

    private validateDimensions(
        width: number,
        height: number
    ): void {
        if (
            !Number.isFinite(width) ||
            !Number.isFinite(height) ||
            width <= 0 ||
            height <= 0
        ) {
            throw new Error(
                `Invalid dimensions: ${width} x ${height}`
            );
        }
    }
}

// import type { Vector2 } from "../../Graphics/SpriteTypes";
// import type { GameCamera } from "../../Data/GameDependencies";
// import type { CameraOptions } from "./CameraOptions";
// import { CameraZoomMode } from "./CameraZoomMode";

// export class Camera implements GameCamera {
//     public x = 0;
//     public y = 0;

//     private viewportWidth: number;
//     private viewportHeight: number;

//     private worldWidth = 0;
//     private worldHeight = 0;

//     private target: Vector2 = {
//         x: 0,
//         y: 0
//     };

//     private baseZoom: number;
//     private currentZoom: number;

//     private zoomMode: CameraZoomMode;

//     private smoothing: number;

//     private pixelPerfect: boolean;

//     constructor(
//         width: number,
//         height: number,
//         options: CameraOptions = {}
//     ) {
//         this.validateDimensions(width, height);

//         this.viewportWidth = width;
//         this.viewportHeight = height;

//         this.baseZoom = options.zoom ?? 3;

//         this.validateZoom(this.baseZoom);

//         this.currentZoom = this.baseZoom;

//         this.zoomMode =
//             options.zoomMode ?? CameraZoomMode.Auto;

//         this.smoothing = options.smoothing ?? 12;

//         this.pixelPerfect =
//             options.pixelPerfect ?? true;

//         this.recalculateZoom();
//     }

//     // ==================================================
//     // Viewport properties
//     // ==================================================

//     public get width(): number {
//         return this.viewportWidth / this.zoom;
//     }

//     public get height(): number {
//         return this.viewportHeight / this.zoom;
//     }

//     public get screenWidth(): number {
//         return this.viewportWidth;
//     }

//     public get screenHeight(): number {
//         return this.viewportHeight;
//     }

//     public get zoom(): number {
//         return this.currentZoom;
//     }

//     public get mode(): CameraZoomMode {
//         return this.zoomMode;
//     }

//     // ==================================================
//     // World boundaries
//     // ==================================================

//     public setBounds(
//         width: number,
//         height: number
//     ): void {
//         this.validateDimensions(width, height);

//         this.worldWidth = width;
//         this.worldHeight = height;

//         this.recalculateZoom();

//         this.update(0);
//     }

//     // ==================================================
//     // Viewport resizing
//     // ==================================================

//     public resize(
//         width: number,
//         height: number
//     ): void {
//         this.validateDimensions(width, height);

//         this.viewportWidth = width;
//         this.viewportHeight = height;

//         this.recalculateZoom();

//         this.update(0);
//     }

//     // ==================================================
//     // Zoom configuration
//     // ==================================================

//     public setZoom(zoom: number): void {
//         this.validateZoom(zoom);

//         this.baseZoom = zoom;

//         this.recalculateZoom();

//         this.update(0);
//     }

//     public setZoomMode(
//         mode: CameraZoomMode
//     ): void {
//         this.zoomMode = mode;

//         this.recalculateZoom();

//         this.update(0);
//     }

//     public setPixelPerfect(
//         enabled: boolean
//     ): void {
//         this.pixelPerfect = enabled;

//         this.recalculateZoom();

//         this.update(0);
//     }

//     private recalculateZoom(): void {

//         let zoom = this.baseZoom;

//         if (
//             this.worldWidth > 0 &&
//             this.worldHeight > 0
//         ) {
//             const scaleX =
//                 this.viewportWidth / this.worldWidth;

//             const scaleY =
//                 this.viewportHeight / this.worldHeight;

//             switch (this.zoomMode) {

//                 case CameraZoomMode.Contain:
//                     zoom = Math.min(scaleX, scaleY);
//                     break;

//                 case CameraZoomMode.Cover:
//                     zoom = Math.max(scaleX, scaleY);
//                     break;

//                 case CameraZoomMode.Auto:
//                     zoom = Math.max(
//                         this.baseZoom,
//                         scaleX,
//                         scaleY
//                     );
//                     break;

//                 case CameraZoomMode.Fixed:
//                     zoom = this.baseZoom;
//                     break;
//             }
//         }

//         if (this.pixelPerfect && zoom >= 1) {

//             switch (this.zoomMode) {

//                 case CameraZoomMode.Contain:
//                     zoom = Math.floor(zoom);
//                     break;

//                 case CameraZoomMode.Cover:
//                 case CameraZoomMode.Auto:
//                     zoom = Math.ceil(zoom);
//                     break;

//                 case CameraZoomMode.Fixed:
//                     zoom = Math.max(
//                         1,
//                         Math.round(zoom)
//                     );
//                     break;
//             }
//         }

//         this.currentZoom = zoom;
//     }

//     // ==================================================
//     // Camera tracking
//     // ==================================================

//     public follow(position: Vector2): void {
//         this.target = {
//             x: position.x,
//             y: position.y
//         };
//     }

//     public update(deltaTime: number): void {

//         const targetX =
//             this.target.x - this.width / 2;

//         const targetY =
//             this.target.y - this.height / 2;

//         const desiredX = this.clampAxis(
//             targetX,
//             this.width,
//             this.worldWidth
//         );

//         const desiredY = this.clampAxis(
//             targetY,
//             this.height,
//             this.worldHeight
//         );

//         const alpha =
//             deltaTime <= 0 || this.smoothing <= 0

//                 ? 1

//                 : 1 - Math.exp(
//                     -this.smoothing * deltaTime
//                 );

//         this.x += (desiredX - this.x) * alpha;
//         this.y += (desiredY - this.y) * alpha;

//         this.x = this.clampAxis(
//             this.x,
//             this.width,
//             this.worldWidth
//         );

//         this.y = this.clampAxis(
//             this.y,
//             this.height,
//             this.worldHeight
//         );
//     }

//     // ==================================================
//     // Camera boundary handling
//     // ==================================================

//     private clampAxis(
//         position: number,
//         viewportSize: number,
//         worldSize: number
//     ): number {

//         if (worldSize <= 0) {
//             return 0;
//         }

//         // Center a map that is smaller than
//         // the visible world area.

//         if (worldSize <= viewportSize) {

//             return (
//                 worldSize - viewportSize
//             ) / 2;
//         }

//         // Prevent scrolling beyond map boundaries.

//         return Math.max(
//             0,
//             Math.min(
//                 position,
//                 worldSize - viewportSize
//             )
//         );
//     }

//     // ==================================================
//     // Coordinate conversion
//     // ==================================================

//     public worldToScreen(
//         position: Vector2
//     ): Vector2 {

//         return {
//             x: (position.x - this.x) * this.zoom,
//             y: (position.y - this.y) * this.zoom
//         };
//     }

//     public screenToWorld(
//         position: Vector2
//     ): Vector2 {

//         return {
//             x: position.x / this.zoom + this.x,
//             y: position.y / this.zoom + this.y
//         };
//     }

//     // ==================================================
//     // Visibility testing
//     // ==================================================

//     public isVisible(
//         x: number,
//         y: number,
//         width: number,
//         height: number
//     ): boolean {

//         return (
//             x + width > this.x &&
//             y + height > this.y &&
//             x < this.x + this.width &&
//             y < this.y + this.height
//         );
//     }

//     public setSmoothing(value: number): void {

//         if (!Number.isFinite(value) || value < 0) {
//             throw new Error(
//                 "Invalid camera smoothing value."
//             );
//         }

//         this.smoothing = value;
//     }

//     // ==================================================
//     // Validation
//     // ==================================================

//     private validateZoom(zoom: number): void {

//         if (!Number.isFinite(zoom) || zoom <= 0) {
//             throw new Error(
//                 `Invalid camera zoom: ${zoom}`
//             );
//         }
//     }

//     private validateDimensions(
//         width: number,
//         height: number
//     ): void {

//         if (
//             !Number.isFinite(width) ||
//             !Number.isFinite(height) ||
//             width <= 0 ||
//             height <= 0
//         ) {
//             throw new Error(
//                 `Invalid dimensions: ${width} x ${height}`
//             );
//         }
//     }
// }
