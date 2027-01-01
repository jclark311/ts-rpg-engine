import { Tile } from "./Tile";

import type {
    TileDefinition,
    TileSource
} from "./TileDefinition";

export class TileCell {

    public constructor(
        public readonly tile: Tile,

        public readonly flipHorizontal: boolean = false,

        public readonly flipVertical: boolean = false,

        public readonly flipDiagonal: boolean = false
    ) {}

    public get id(): number {
        return this.tile.id;
    }

    public get gid(): number {
        return this.tile.id;
    }

    public get definition(): TileDefinition {
        return this.tile.definition;
    }

    public get source(): TileSource {
        return this.tile.source;
    }

    public get walkable(): boolean {
        return this.tile.walkable;
    }

    public get movementCost(): number {
        return this.tile.movementCost;
    }

    public get terrain(): string {
        return this.tile.terrain;
    }

    public get damage(): number {
        return this.tile.damage;
    }

    public get blocksSight(): boolean {
        return this.tile.blocksSight;
    }

    public get isAnimated(): boolean {
        return this.tile.isAnimated;
    }

    public getAnimationGid(
        elapsedMs: number
    ): number {

        return this.tile.getAnimationGid(
            elapsedMs
        );
    }
}

// import type { TileDefinition } from "./TileDefinition";

// export interface TileCell {
//     tile: TileDefinition;

//     flipHorizontal: boolean;
//     flipVertical: boolean;
//     flipDiagonal: boolean;
// }

// import { Tile } from "./Tile";

// export class TileCell {

//     constructor(
//         public readonly tile: Tile,
//         public readonly flipHorizontal = false,
//         public readonly flipVertical = false,
//         public readonly flipDiagonal = false
//     ) {}

//     public get walkable(): boolean {
//         return this.tile.walkable;
//     }
// }