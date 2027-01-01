export interface DecodedTiledGid {
    gid: number;

    flipHorizontal: boolean;
    flipVertical: boolean;
    flipDiagonal: boolean;
}

export class TiledGid {
    private static readonly FLIP_HORIZONTAL =
        0x80000000;

    private static readonly FLIP_VERTICAL =
        0x40000000;

    private static readonly FLIP_DIAGONAL =
        0x20000000;

    private static readonly GID_MASK =
        0x0fffffff;

    public static decode(
        rawGid: number
    ): DecodedTiledGid {

        const value = rawGid >>> 0;

        return {
            gid: value & this.GID_MASK,

            flipHorizontal:
                (value & this.FLIP_HORIZONTAL) !== 0,

            flipVertical:
                (value & this.FLIP_VERTICAL) !== 0,

            flipDiagonal:
                (value & this.FLIP_DIAGONAL) !== 0
        };
    }
}


// export interface DecodedGid {
//     gid: number;
//     flipHorizontal: boolean;
//     flipVertical: boolean;
//     flipDiagonal: boolean;
// }

// export class TiledGid {

//     private static readonly HORIZONTAL = 0x80000000;
//     private static readonly VERTICAL = 0x40000000;
//     private static readonly DIAGONAL = 0x20000000;
//     private static readonly HEX_ROTATION = 0x10000000;

//     public static decode(value: number): DecodedGid {
//         const raw = value >>> 0;

//         return {
//             gid: (
//                 raw & ~(
//                     this.HORIZONTAL |
//                     this.VERTICAL |
//                     this.DIAGONAL |
//                     this.HEX_ROTATION
//                 )
//             ) >>> 0,

//             flipHorizontal:
//                 (raw & this.HORIZONTAL) !== 0,

//             flipVertical:
//                 (raw & this.VERTICAL) !== 0,

//             flipDiagonal:
//                 (raw & this.DIAGONAL) !== 0
//         };
//     }
// }