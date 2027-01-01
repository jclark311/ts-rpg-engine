export type TileLayerType =
    | "ground"
    | "decoration"
    | "collision"
    | "overhead";

export interface TileLayerConfig {
    id: string;
    type: TileLayerType;
    data: number[];
    visible?: boolean;
}

import type { TileCell } from "./TileCell";

export interface TileLayerOptions {
    name: string;
    width: number;
    height: number;
    visible: boolean;
    opacity: number;
    offsetX: number;
    offsetY: number;
    collision: boolean;
    foreground: boolean;
}

export class TileLayer {

    constructor(
        public readonly options: TileLayerOptions,
        private readonly cells: readonly (TileCell | null)[]
    ) {
        if (cells.length !== options.width * options.height) {
            throw new Error(
                `Invalid layer size: ${options.name}`
            );
        }
    }

    public get name(): string {
        return this.options.name;
    }

    public get width(): number {
        return this.options.width;
    }

    public get height(): number {
        return this.options.height;
    }

    public get visible(): boolean {
        return this.options.visible;
    }

    public get collision(): boolean {
        return this.options.collision;
    }

    public get foreground(): boolean {
        return this.options.foreground;
    }

    public contains(x: number, y: number): boolean {
        return Number.isInteger(x)
            && Number.isInteger(y)
            && x >= 0
            && y >= 0
            && x < this.width
            && y < this.height;
    }

    public getCell(x: number, y: number): TileCell | null {
        if (!this.contains(x, y)) {
            return null;
        }

        return this.cells[y * this.width + x];
    }

    public getTile(x: number, y: number) {
        return this.getCell(x, y)?.tile ?? null;
    }

    public forEach(
        callback: (
            cell: TileCell,
            x: number,
            y: number
        ) => void
    ): void {

        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {

                const cell = this.getCell(x, y);

                if (cell) {
                    callback(cell, x, y);
                }
            }
        }
    }
}

// export class TileLayer {
//     readonly id: string;
//     readonly type: TileLayerType;

//     private readonly data: number[];

//     visible: boolean;

//     constructor(
//         readonly width: number,
//         readonly height: number,
//         config: TileLayerConfig
//     ) {
//         if (config.data.length !== width * height) {
//             throw new Error("Invalid layer dimensions");
//         }

//         this.id = config.id;
//         this.type = config.type;
//         this.data = [...config.data];
//         this.visible = config.visible ?? true;
//     }

//     contains(x: number, y: number): boolean {
//         return Number.isInteger(x)
//             && Number.isInteger(y)
//             && x >= 0
//             && y >= 0
//             && x < this.width
//             && y < this.height;
//     }

//     get(x: number, y: number): number {
//         if (!this.contains(x, y)) {
//             return 0;
//         }

//         return this.data[y * this.width + x];
//     }

//     set(x: number, y: number, id: number): void {
//         if (!this.contains(x, y)) {
//             throw new Error("Tile out of bounds");
//         }

//         this.data[y * this.width + x] = id;
//     }
// }