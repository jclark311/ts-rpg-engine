export interface TileSource {

    readonly image: HTMLImageElement;

    readonly x: number;
    readonly y: number;

    readonly width: number;
    readonly height: number;
}

export interface TileAnimationFrame {

    readonly gid: number;

    /**
     * Duration in milliseconds.
     */
    readonly duration: number;
}

export interface TileDefinition {

    readonly gid: number;

    readonly localId: number;

    readonly tileset: string;

    readonly source: TileSource;

    readonly walkable: boolean;

    readonly movementCost: number;

    readonly terrain: string;

    readonly damage: number;

    readonly blocksSight: boolean;

    readonly animation: readonly TileAnimationFrame[];

    readonly properties: Readonly<Record<string, unknown>>;
}



// export interface TileSprite {
//     readonly column: number;
//     readonly row: number;
//     readonly tilesetId?: string;
// }

// export interface TileDefinition {
//     gid: number;
//     localId: number;

//     tilesetName: string;
//     image: string;

//     sourceX: number;
//     sourceY: number;
//     sourceWidth: number;
//     sourceHeight: number;

//     walkable: boolean;

//     properties: Readonly<Record<string, unknown>>;
// }

// export interface TileDefinition {
//     readonly id: number;
//     readonly name: string;
//     readonly walkable: boolean;
//     readonly blocksSight: boolean;
//     readonly movementCost: number;
//     readonly color: string;

//     readonly sprite?: TileSprite;

//     readonly tags?: readonly string[];
// }